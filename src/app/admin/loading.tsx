export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-4">
      {/* Page title */}
      <div className="h-7 w-40 bg-border rounded-xl" />

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 bg-white border border-border rounded-2xl" />
        ))}
      </div>

      {/* Progress / chart card */}
      <div className="h-36 bg-white border border-border rounded-2xl" />

      {/* Bottom row */}
      <div className="grid sm:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-16 bg-white border border-border rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
