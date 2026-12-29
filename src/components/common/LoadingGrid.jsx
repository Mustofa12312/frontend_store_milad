export function LoadingGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bg-white rounded-2xl border border-[#123B2A]/10 overflow-hidden animate-pulse">
          <div className="aspect-square bg-[#123B2A]/10" />
          <div className="p-4 space-y-2.5">
            <div className="h-3 bg-[#123B2A]/10 rounded w-1/3" />
            <div className="h-4 bg-[#123B2A]/15 rounded w-4/5" />
            <div className="h-4 bg-[#C5A15B]/25 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
