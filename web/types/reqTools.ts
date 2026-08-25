export interface ReqToolsResponse {
  req_tools: {
    remove_col: string[] | null;
    name_changer: [string[], string[]] | null;
    fill_val: [string[], string[]] | null;
    clean_outliers: [string, number, number] | null;
    add_age_group: [string] | null;
    convert_month_to_num: [string] | null;
  };
}
