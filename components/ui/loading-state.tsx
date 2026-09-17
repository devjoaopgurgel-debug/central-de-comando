type LoadingStateProps = {
  label?: string;
  rows?: number;
};

export function LoadingState({
  label = "Carregando conteúdo",
  rows = 3,
}: LoadingStateProps) {
  return (
    <div
      aria-busy="true"
      aria-label={label}
      className="grid gap-3 p-5"
      role="status"
    >
      {Array.from({ length: rows }, (_, index) => (
        <div className="flex animate-pulse gap-3" key={index}>
          <div className="rounded-control bg-surface-muted size-8" />
          <div className="flex flex-1 flex-col justify-center gap-2">
            <div className="bg-surface-muted h-2.5 w-2/5 rounded-sm" />
            <div className="bg-surface-subtle h-2 w-3/5 rounded-sm" />
          </div>
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
