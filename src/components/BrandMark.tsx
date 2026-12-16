export function BrandMark({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-xl bg-surface border border-almond p-1 flex items-center justify-center shrink-0 group-hover:border-terracotta transition-colors`}
    >
      <img
        src="/purrsync-mark.png"
        alt=""
        width={36}
        height={36}
        className="w-full h-full object-contain"
        aria-hidden="true"
      />
    </div>
  );
}
