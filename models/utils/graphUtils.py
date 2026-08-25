import pandas as pd


def group_by_count(df:pd.DataFrame,col1:str,col2:str):
  group1 = df.groupby(col1)[col2].count()
  return group1

def value_counts(df:pd.DataFrame,colName:str):
  return df[colName].value_counts()



def value_counts_by_value(
    name: str,
    df: pd.DataFrame,
    col_name: str,
    condition_col: str | None = None,
    condition_val: str | int | None = None,
    all_values: list | None = None
):
    if condition_val is not None and condition_col is not None:
        counts = df.loc[
            df[condition_col] == condition_val,
            col_name
        ].value_counts()

        if all_values is not None:
            counts = counts.reindex(all_values, fill_value=0)
        else:
            counts = counts.sort_index()

        return counts
    
    elif condition_val is None and condition_col is not None and name == "group_by_count":
        return group_by_count(df, col_name, condition_col)
    
    elif condition_val is None and condition_col is None and name == "value_counts":
        return value_counts(df, col_name)
    

def disease_heatmap(
    df: pd.DataFrame,
    disease_name: str = "all",
    year_col: str = "Year",
    month_col: str = "Month",
    disease_col: str = "Disease"
):
    data = df.copy()

    if disease_name.strip().casefold() != "all":
        data = data[
            data[disease_col].astype("string").str.strip().str.casefold()
            == disease_name.strip().casefold()
        ]

    data[year_col] = pd.to_numeric(data[year_col], errors="coerce")
    data[month_col] = pd.to_numeric(data[month_col], errors="coerce")
    data = data.dropna(subset=[year_col, month_col])
    data = data[data[month_col].between(1, 12)]

    data[year_col] = data[year_col].astype(int)
    data[month_col] = data[month_col].astype(int)

    counts = (
        data.groupby([year_col, month_col])
        .size()
        .unstack(fill_value=0)
        .reindex(columns=range(1, 13), fill_value=0)
    )

    month_names = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ]
    counts.columns = month_names

    return counts