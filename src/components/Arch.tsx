import type { ReactNode } from "react";

// Стрельчатая арка, как на старых порталах Ташкента.
const shape = "M0 1V.36C0 .2 .3 .13 .5 0C.7 .13 1 .2 1 .36V1Z";

export function ArchDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <clipPath id="arch" clipPathUnits="objectBoundingBox">
        <path d={shape} />
      </clipPath>
    </svg>
  );
}

/** Содержимое в форме арки с тонкой золотой линией вокруг. */
export function Arch({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative p-3 ${className}`}>
      <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="absolute inset-0 size-full text-gold" aria-hidden="true">
        <path d={shape} fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="arch relative size-full overflow-hidden">{children}</div>
    </div>
  );
}
