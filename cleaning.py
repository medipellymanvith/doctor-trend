import io
import ssl
import urllib.request
import pandas as pd
import cloudinary
import cloudinary.uploader
from utils.cleaningUtils import (
    remove_col,
    name_changer,
    fill_val,
    clean_outliers,
    add_age_group,
)

# 1. Cloudinary Configuration
cloudinary.config(
    cloud_name="dvd8yytqv",
    api_key="568546867978521",
    api_secret="4Gx5qGgmUanNdLd_IPCYcgANmxU",
    secure=True,
)

age_groups = {
    (0, 14): "Kid",
    (15, 24): "Youth",
    (25, 64): "Adult",
    (65, float("inf")): "Senior",
}

req_tools = {
    "remove_col": ["PatientId", "PatientName"],
    "name_changer": (["PatientAge"], ["Age"]),
    "fill_val": (["Age", "PatientGender"], ["mean", "mode"]),
    "clean_outliers": ("Age", 0, 100),
    "add_age_group": ("Age", age_groups),
}

url = "https://res.cloudinary.com/dvd8yytqv/raw/upload/v1787294689/datasets/patients_dataset-1787294688078.csv"

# 2. Fetch CSV
ssl_context = ssl._create_unverified_context()
with urllib.request.urlopen(url, context=ssl_context) as response:
    csv_data = response.read().decode("utf-8")

df = pd.read_csv(io.StringIO(csv_data))


# 3. Clean DataFrame
def df_cleaner(req_tools: dict, df: pd.DataFrame) -> pd.DataFrame:
    cleaned_df = df.copy()
    for tool, arg in req_tools.items():
        if tool == "remove_col":
            cleaned_df = remove_col(cleaned_df, arg)
        elif tool == "name_changer":
            cleaned_df = name_changer(cleaned_df, arg[0], arg[1])
        elif tool == "fill_val":
            cleaned_df = fill_val(cleaned_df, arg[0], arg[1])
        elif tool == "clean_outliers":
            cleaned_df = clean_outliers(cleaned_df, arg[0], arg[1], arg[2])
        elif tool == "add_age_group":
            cleaned_df = add_age_group(cleaned_df, arg[0], arg[1])
    return cleaned_df


# 4. Upload & Overwrite in Cloudinary
def update_cloudinary_dataset(df: pd.DataFrame, public_id: str):
    csv_buffer = io.BytesIO()
    df.to_csv(csv_buffer, index=False)
    csv_buffer.seek(0)

    result = cloudinary.uploader.upload(
        csv_buffer,
        public_id=public_id,
        resource_type="raw",
        overwrite=True,
        invalidate=True, 
    )
    return result["secure_url"]


if __name__ == "__main__":
    print("Original Columns:", df.columns.tolist())
    cleaned = df_cleaner(req_tools, df)
    print("Cleaned Columns:", cleaned.columns.tolist())

    public_id = "datasets/patients_dataset-1787294688078.csv"
    updated_url = update_cloudinary_dataset(cleaned, public_id)
    print("Successfully updated at:", updated_url)
