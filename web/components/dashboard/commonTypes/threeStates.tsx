export const renderThreeState = (
  mounted: boolean,
  loading: boolean,
  error: Error | null,
  isNull: boolean,
) => {
  if (!mounted || loading) {
    return (
      <div className="h-80 w-full rounded-2xl bg-white p-6 border border-slate-200/80 shadow-soft animate-pulse flex items-center justify-center">
        <div className="text-sm text-slate-400">
          Loading Chart please wait ...
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="h-80 w-full rounded-2xl bg-white p-6 border border-slate-200/80 shadow-soft flex items-center justify-center">
        <div className="text-sm text-rose-400">
          Error fetching data try again
        </div>
      </div>
    );
  }
  if (isNull) {
    return (
      <div className="h-80 w-full rounded-2xl bg-white p-6 border border-slate-200/80 shadow-soft flex items-center justify-center">
        <div className="text-sm text-slate-400">No Data Available</div>
      </div>
    );
  }
  return;
};
