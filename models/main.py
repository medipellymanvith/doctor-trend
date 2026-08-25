import io
import ssl
import urllib.request
import time
import pandas as pd
import sys
import os
from typing import Optional, Any
from dotenv import load_dotenv

load_dotenv()

sys.path.append(os.path.join(os.path.dirname(__file__), "..", "models"))

from utils.cleaningUtils import remove_col, name_changer, fill_val, clean_outliers, add_age_group, convert_to_int, convert_month_to_num
from utils.graphUtils import group_by_count, value_counts, value_counts_by_value,disease_heatmap
import cloudinary
import cloudinary.uploader

from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="Cortex Data API",
    description="FastAPI server for the Cortex data cleaning and analytics pipeline.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME", "dvd8yytqv"),
    api_key=os.getenv("CLOUDINARY_API_KEY", "568546867978521"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET", "4Gx5qGgmUanNdLd_IPCYcgANmxU"),
    secure=True,
)


@app.get("/")
@app.get("/health")
def health_check():
    return {"status": "ok", "message": "Cortex Data API is running"}



AGE_GROUPS = {
    (0, 14): "Kid",
    (15, 24): "Youth",
    (25, 64): "Adult",
    (65, float("inf")): "Senior",
}


_df_cache: dict = {}
CACHE_TTL = 300 

def _load_df(url: str) -> pd.DataFrame:
    now = time.time()
    cached = _df_cache.get(url)
    if cached and (now - cached["ts"]) < CACHE_TTL:
        return cached["df"] 
    ssl_context = ssl._create_unverified_context()
    with urllib.request.urlopen(url, context=ssl_context) as resp:
        csv_data = resp.read().decode("utf-8")
    df = pd.read_csv(io.StringIO(csv_data))
    _df_cache[url] = {"df": df, "ts": now}
    return df


def _run_pipeline(df: pd.DataFrame, req_tools: dict) -> pd.DataFrame:
    for tool, args in req_tools.items():
        if not args:
            continue
        if tool == "remove_col":
            df = remove_col(df, args)
        elif tool == "name_changer":
            df = name_changer(df, args[0], args[1])
        elif tool == "fill_val":
            df = fill_val(df, args[0], args[1])
        elif tool == "clean_outliers":
            df = clean_outliers(df, args[0], args[1], args[2])
        elif tool == "add_age_group":
            col = args[0] if isinstance(args, list) else args
            df = add_age_group(df, col, AGE_GROUPS)
        elif tool == "convert_month_to_num":
            col = args[0] if isinstance(args, list) else args
            df = convert_month_to_num(df, col)
        elif tool == "convert_to_int":
            col = args if isinstance(args, list) else [args]
            df = convert_to_int(df, col)

    if "Month" in df.columns:
        try:
            df = convert_month_to_num(df, "Month")
        except Exception:
            pass

    for col in ["Age", "Year", "Month", "PatientAge"]:
        if col in df.columns:
            try:
                df = convert_to_int(df, col)
            except Exception:
                pass

    return df


class CleanRequest(BaseModel):
    url:str
    req_tools: dict[str, Any]
    upload: bool = False


@app.post("/api/clean")
def api_clean(body: CleanRequest):
    df = _load_df(body.url)
    cleaned = _run_pipeline(df.copy(), body.req_tools)

    result = {
        "columns": list(cleaned.columns),
        "rows": len(cleaned),
        "null_counts": cleaned.isnull().sum().to_dict(),
    }

    if "AgeGroup" in cleaned.columns:
        result["age_group_counts"] = cleaned["AgeGroup"].value_counts().to_dict()

    if body.upload:
        buf = io.BytesIO()
        cleaned.to_csv(buf, index=False)
        buf.seek(0)

        public_id = "datasets/patients_dataset-1787294524007.csv"
        upload_result = cloudinary.uploader.upload(
            buf, public_id=public_id, resource_type="raw", overwrite=True, invalidate=True
        )
        result["uploaded"] = True
        result["new_url"] = upload_result["secure_url"]         
        result["public_id"] = upload_result["public_id"]
        result["cloudinary_version"] = upload_result.get("version")
        result["cloudinary_bytes"] = upload_result.get("bytes")
    else:
        result["uploaded"] = False

    return result


@app.get("/api/columns")
def api_columns(url: str = Query(...)):
    return {"columns": list(_load_df(url).columns)}


@app.get("/api/value-counts")
def api_value_counts(
    url: str = Query(...),
    column: str = Query(...)
):
    df = _load_df(url)
    target_col = column
    if target_col not in df.columns:
        aliases = {
            "Gender": "PatientGender",
            "PatientGender": "Gender",
            "Age": "PatientAge",
            "PatientAge": "Age",
        }
        if aliases.get(target_col) in df.columns:
            target_col = aliases[target_col]
        else:
            raise HTTPException(
                status_code=400,
                detail=f"Column '{column}' not found. Available columns: {list(df.columns)}"
            )

    result = value_counts(df, target_col)
    return result.to_dict()

@app.get("/api/group-by-count")
def api_group_by_count(
    url: str = Query(...),
    col1: str = Query(...),
    col2: str = Query(...),
    all_values: Optional[str] = Query(None)
):
    result = group_by_count(_load_df(url), col1, col2)
    if all_values:
        expected = [int(v) for v in all_values.split(",")]
        result = result.reindex(expected, fill_value=0)
    return result.to_dict()


@app.get("/api/monthly-disease")
def api_monthly_disease(
    url: str = Query(...),
    disease: Optional[str] = Query(None),
    time_range: Optional[str] = Query(None),
    range_param: Optional[str] = Query(None, alias="range")
):
    selected_range = time_range or range_param or "Month"
    condition_val = disease if disease else None
    result = value_counts_by_value(
        "group_by_count",
        _load_df(url),
        selected_range,
        condition_col="Disease",
        condition_val=condition_val,
        all_values=list(range(1, 13)) if selected_range == "Month" else None,
    )
    return result.to_dict()

@app.get("/api/cases-by-disease")
def api_cases_by_disease(
    url: str = Query(...),
    time_range: Optional[str] = Query(None),
    specific_range: Optional[int] = Query(None)
):
    df = _load_df(url)

    if time_range is None and specific_range is None:
        result = value_counts(
            df,
            "Disease",
        )
    else:
        result = value_counts_by_value(
            "group_by_count",
            df,
            "Disease",
            condition_col=time_range,
            condition_val=specific_range,
        )
    return result.to_dict()

@app.get("/api/gender-data")
def api_gender_data(
    url:str = Query(...),
    disease:Optional[str] = Query(None)
):
    df = _load_df(url)

    if disease is None:
        result = value_counts(
            df,
            "Gender",
        )
    else:
        result = value_counts_by_value(
            "group_by_count",
            df,
            "Gender",
            condition_col="Disease",
            condition_val=disease,
        )
    print(result.to_dict())
    return result.to_dict()

@app.get("/api/cases-by-location")
def api_cases_by_location(
    url:str = Query(...),
    disease:Optional[str] = Query(None),
    location:Optional[str] = Query(None)
):
    df = _load_df(url)
    if disease is None and location is None:
        result = group_by_count(df, "Location", "Disease")
    elif disease is None and location is not None:
        result = value_counts_by_value(
            "group_by_count",
            df,
            "Disease",
            condition_col="Location",
            condition_val=location,
        )
    elif disease is not None and location is None:
        result = value_counts_by_value(
            "group_by_count",
            df,
            "Location",
            condition_col="Disease",
            condition_val=disease,
        )
    else:
        filtered = df.loc[
            (df["Disease"].astype(str).str.strip().str.casefold() == disease.strip().casefold()) &
            (df["Location"].astype(str).str.strip().str.casefold() == location.strip().casefold())
        ]
        return {disease: len(filtered)}
    return result.to_dict()

@app.get("/api/case-by-ages")
def api_case_by_ages(
    url:str = Query(...),
    disease:Optional[str] = Query(None),
    location:Optional[str]=Query(None)
):
    df = _load_df(url)
    if disease is None and location is None:
        result = group_by_count(df, "AgeGroup", "Disease")
    elif disease is None and location is not None:
        result = value_counts_by_value(
            "group_by_count",
            df,
            "AgeGroup",
            condition_col="Location",
            condition_val=location,
        )
    elif disease is not None and location is None:
        result = value_counts_by_value(
            "group_by_count",
            df,
            "AgeGroup",
            condition_col="Disease",
            condition_val=disease,
        )
    else:
        filtered = df.loc[
            (df["Disease"].astype(str).str.strip().str.casefold() == disease.strip().casefold()) &
            (df["Location"].astype(str).str.strip().str.casefold() == location.strip().casefold())
        ]
        if "AgeGroup" in filtered.columns:
            return filtered["AgeGroup"].value_counts().to_dict()
        return {}
    return result.to_dict()

@app.get("/api/dataset-heatmap")
def api_dataset_heatmap(
    url:str = Query(...),
    disease:Optional[str] = Query(None),
):
    result = disease_heatmap(
        df=_load_df(url),
        disease_name=disease if disease else "all",
        year_col="Year",
        month_col="Month",
        disease_col="Disease"
    )
    return result.to_dict(orient="index")

@app.get("/api/get-unique-values")
def api_get_unique_values(
    url: str = Query(...),
    colName: Optional[str] = Query(None)
):
    df = _load_df(url)
    
    if colName:
        matched_col = next((c for c in df.columns if c.lower() == colName.lower()), None)
        if matched_col:
            unique_vals = [str(x) for x in df[matched_col].dropna().unique().tolist() if str(x).strip()]
            return unique_vals
        return []
    
    def get_unique_for_col(possible_names):
        col = next((c for c in df.columns if c.lower() in [p.lower() for p in possible_names]), None)
        if col:
            return [str(x) for x in df[col].dropna().unique().tolist() if str(x).strip()]
        return []

    locations = get_unique_for_col(["Location", "City", "District", "State", "Region"])
    diseases = get_unique_for_col(["Disease", "Condition", "Diagnosis", "Illness"])
    years = get_unique_for_col(["Year"])
    months = get_unique_for_col(["Month"])
    age_groups = get_unique_for_col(["AgeGroup", "Age_Group", "Age"])

    return {
        "locations": locations,
        "diseases": diseases,
        "years": years,
        "months": months,
        "ageGroups": age_groups,
    }