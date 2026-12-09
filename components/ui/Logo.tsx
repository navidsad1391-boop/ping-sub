import Link from "next/link";

export function Logo({ size = 36, withText = true }: { size?: number; withText?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span
        className="relative grid place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/25"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 24 24" width={size * 0.58} height={size * 0.58} fill="none">
          <path
            d="M6 10h10a2 2 0 0 1 2 2v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-5a2 2 0 0 1 2-2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M18 11h1a2.5 2.5 0 0 1 0 5h-1" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 7c.6-.7.6-1.3 0-2M12 7c.6-.7.6-1.3 0-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
      {withText && (
        <span className="leading-none">
          <span className="block text-lg font-extrabold text-ink-900">کافینو</span>
          <span className="block text-[11px] font-medium text-ink-500">Kafino</span>
        </span>
      )}
    </Link>
  );
}
