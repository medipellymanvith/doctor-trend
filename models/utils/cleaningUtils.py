import pandas as pd

def remove_col(df: pd.DataFrame, removal_columns: list[str]) -> pd.DataFrame:
    for col in removal_columns:
        if col not in df.columns:
            raise ValueError(f"Column '{col}' does not exist")
    return df.drop(columns=removal_columns)

def name_changer(df: pd.DataFrame, old_names: list[str], new_names: list[str]):
    if len(old_names) != len(new_names):
        raise ValueError("old_names and new_names must have the same length")
    
    rename_map = dict(zip(old_names, new_names))
    print(rename_map)
    return df.rename(columns=rename_map)

def fill_val(df: pd.DataFrame, column_names: list[str], methods: list[str]):
    if len(column_names) != len(methods):
        raise ValueError("column_names and methods must have the same length")

    df = df.copy()

    for name, method in zip(column_names, methods):
        if name not in df.columns:
            raise ValueError(f"Column '{name}' does not exist")

        if method == "mean":
            df[name] = df[name].fillna(df[name].mean())

        elif method == "median":
            df[name] = df[name].fillna(df[name].median())

        elif method == "mode":
            mode_values = df[name].mode()
            if not mode_values.empty:
                df[name] = df[name].fillna(mode_values.iloc[0])

        else:
            raise ValueError(f"Unsupported method: {method}")

    return df
    
def clean_outliers(df: pd.DataFrame,column_name: str,min_val: float,max_val: float):
    return df[(df[column_name] >= min_val) & (df[column_name] <= max_val)]

def add_age_group(
    df: pd.DataFrame,
    age_column: str,
    age_groups: dict[tuple[float, float], str]
):
    df = df.copy()

    def find_age_group(age):
        if pd.isna(age):
            return pd.NA

        for (min_age, max_age), label in age_groups.items():
            if min_age <= age <= max_age:
                return label

    df["AgeGroup"] = df[age_column].apply(find_age_group)
    return df

def convert_to_int(df: pd.DataFrame, column_names: list[str] | str) -> pd.DataFrame:
    """
    Rounds float numbers (e.g. 50.144 -> 50, 2024.0 -> 2024) and converts to clean integer type.
    """
    df = df.copy()
    col_list = [column_names] if isinstance(column_names, str) else column_names
    for col in col_list:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce").round().astype("Int64")
    return df

MONTH_NAME_TO_NUM = {
    # Jan
    "jan": 1, "january": 1, "januvary": 1, "janv": 1, "01": 1, "1": 1, "1.0": 1,
    # Feb
    "feb": 2, "february": 2, "febuary": 2, "02": 2, "2": 2, "2.0": 2,
    # Mar
    "mar": 3, "march": 3, "03": 3, "3": 3, "3.0": 3,
    # Apr
    "apr": 4, "april": 4, "04": 4, "4": 4, "4.0": 4,
    # May
    "may": 5, "05": 5, "5": 5, "5.0": 5,
    # Jun
    "jun": 6, "june": 6, "06": 6, "6": 6, "6.0": 6,
    # Jul
    "jul": 7, "july": 7, "07": 7, "7": 7, "7.0": 7,
    # Aug
    "aug": 8, "august": 8, "08": 8, "8": 8, "8.0": 8,
    # Sep
    "sep": 9, "sept": 9, "september": 9, "09": 9, "9": 9, "9.0": 9,
    # Oct
    "oct": 10, "october": 10, "10": 10, "10.0": 10,
    # Nov
    "nov": 11, "november": 11, "11": 11, "11.0": 11,
    # Dec
    "dec": 12, "december": 12, "12": 12, "12.0": 12,
}

def convert_month_to_num(df: pd.DataFrame, column_names: list[str] | str = "Month") -> pd.DataFrame:
    """
    Converts month strings (e.g. 'Jan', 'januvary', 'February', '03') to integer numbers 1-12.
    """
    df = df.copy()
    col_list = [column_names] if isinstance(column_names, str) else column_names

    def parse_single_month(val):
        if pd.isna(val):
            return pd.NA
        if isinstance(val, (int, float)):
            try:
                num = int(round(val))
                if 1 <= num <= 12:
                    return num
            except Exception:
                pass

        cleaned_str = str(val).strip().lower()
        if not cleaned_str:
            return pd.NA

        if cleaned_str in MONTH_NAME_TO_NUM:
            return MONTH_NAME_TO_NUM[cleaned_str]

        # Check prefix of 3 characters
        if len(cleaned_str) >= 3 and cleaned_str[:3] in MONTH_NAME_TO_NUM:
            return MONTH_NAME_TO_NUM[cleaned_str[:3]]

        try:
            num = int(float(cleaned_str))
            if 1 <= num <= 12:
                return num
        except Exception:
            pass

        return pd.NA

    for col in col_list:
        if col in df.columns:
            df[col] = df[col].apply(parse_single_month).astype("Int64")

    return df