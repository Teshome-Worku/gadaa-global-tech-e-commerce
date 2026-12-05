export default function AdminSectionLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading operations workspace"
      className="flex flex-col gap-6 animate-pulse"
    >
      <div className="flex flex-col gap-2 pb-4 border-b border-light-outline-variant">
        <div className="h-8 w-56 rounded bg-light-surface-container" />
        <div className="h-4 w-80 max-w-full rounded bg-light-surface-container-low" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between"
          >
            <div className="h-3.5 w-24 rounded bg-light-surface-container" />
            <div className="h-7 w-16 rounded bg-light-surface-container" />
          </div>
        ))}
      </div>

      <div className="h-72 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-3">
        <div className="h-5 w-44 rounded bg-light-surface-container" />
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-12 rounded bg-light-surface-container-low"
          />
        ))}
      </div>
    </div>
  );
}
