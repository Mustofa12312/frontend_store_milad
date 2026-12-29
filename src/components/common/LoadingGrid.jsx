export function LoadingGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bg-white space-y-3 animate-pulse">
          <div className="aspect-square bg-[#F6F6F6] border border-[#E5E7EB] rounded-sm" />
          <div className="space-y-2">
            <div className="h-4 bg-[#F4F5F7] rounded-sm w-4/5" />
            <div className="h-3 bg-[#F4F5F7] rounded-sm w-1/2" />
            <div className="h-4 bg-[#EFEFEF] rounded-sm w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
