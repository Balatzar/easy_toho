import type { ReactNode } from "react";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      focusable="false"
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="32" cy="32" r="28" fill="#e52229" />
      <text
        x="32"
        y="39"
        fill="#fff"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="19"
        fontWeight="800"
        letterSpacing="-1.5"
        textAnchor="middle"
      >
        JMT
      </text>
    </svg>
  );
}

export function BrandHeader({ title }: { title: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <BrandMark className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
      <div className="min-w-0">
        <p className="text-2xl font-bold uppercase leading-none tracking-[-0.04em] text-stone-950 sm:text-3xl">
          Japan Movie Times
        </p>
        <h1 className="mt-1 text-sm font-medium leading-snug text-stone-600 sm:text-base">
          {title}
        </h1>
      </div>
    </div>
  );
}
