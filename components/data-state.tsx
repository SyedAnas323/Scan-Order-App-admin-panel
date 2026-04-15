export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="rounded-2xl bg-white p-12 text-center shadow-panel ring-1 ring-slate-200">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
      <p className="mt-4 text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl bg-white p-12 text-center shadow-panel ring-1 ring-slate-200">
      <p className="text-sm font-medium text-red-600">{message}</p>
      {onRetry ? (
        <button className="button-primary mt-4" onClick={onRetry} type="button">
          Try Again
        </button>
      ) : null}
    </div>
  );
}
