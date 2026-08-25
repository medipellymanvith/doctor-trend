import ssl
import urllib.request
import io
import pandas as pd
from utils.graphUtils import value_counts_by_value

url = "https://res.cloudinary.com/dvd8yytqv/raw/upload/v1787296274/datasets/patients_dataset-1787294688078.csv"


ssl_context = ssl._create_unverified_context()
with urllib.request.urlopen(url, context=ssl_context) as response:
    csv_data = response.read().decode("utf-8")

df = pd.read_csv(io.StringIO(csv_data))

# Disease case over time(all disease) (month,year,disease)
value_counts_by_value("group_by_count", df, "Month", "Disease",all_values=list(range(1, 13)))

#cases by disease
value_counts_by_value("value_counts",df,"Disease")

#case by gender-disease
value_counts_by_value("value_counts",df,"PatientGender")

# cases by location
print(value_counts_by_value("group_by_count",df,"Location","Disease"))

#age-disease
print(value_counts_by_value("group_by_count",df,"AgeGroup","Disease"))