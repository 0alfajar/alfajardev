/**
 * Hand-drawn marks used as annotations. Paths are deliberately a little wobbly
 * so they read as pen strokes, not icons. All are decorative (aria-hidden).
 */

type DoodleProps = { className?: string; style?: React.CSSProperties };

export function ShortArrow({ className = "", style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 90 60" fill="none" aria-hidden="true">
      <path
        className="draw"
        pathLength={1}
        d="M84 8C62 12 34 22 14 48"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        className="draw draw-late"
        pathLength={1}
        d="M10 30l3 19 18-5"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Scribble({ className = "", style }: DoodleProps) {
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 300 20"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        className="draw"
        pathLength={1}
        d="M3 12c40-6 90-8 140-6s100 3 154-4M18 17c60-5 140-7 250-5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PenArrow({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 18.5 18 6M9.5 5.5c3 .4 6 .3 9-.3-.3 3-.2 6 .4 9"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
      <path
        d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.3 8.3 0 1 0 10.6 10.6Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Small hand-drawn icons for the "More projects" list. Same stroke, size and colour for all. */
const PROJECT_DOODLES = {
  plane: (
    <>
      <path d="M6 23 42 8 32 39l-9-11-17-5Z" />
      <path d="M23 28 42 8" />
      <path d="M23 28v9l4-5" />
      <path d="M4 38c3-1.5 6-1.5 9 0" strokeDasharray="2.5 3.5" />
    </>
  ),
  music: (
    <>
      <path d="M17 33V12.5l20-4.5v21" />
      <path d="M17 18.5 37 14" />
      <ellipse cx="12.5" cy="33.5" rx="4.8" ry="3.6" transform="rotate(-18 12.5 33.5)" />
      <ellipse cx="32.5" cy="29.5" rx="4.8" ry="3.6" transform="rotate(-18 32.5 29.5)" />
    </>
  ),
  caption: (
    <>
      <path d="M6 9.5h27.5v21H6Z" />
      <path d="M6.5 26.5 15 18l6.5 6.5 4-4 7.5 7.5" />
      <circle cx="26.5" cy="15.5" r="2.6" />
      <path d="M29 31.5h13v9h-6l-4.5 4v-4H29Z" />
    </>
  ),
  spine: (
    <>
      <rect x="18" y="4" width="11" height="5.5" rx="2.4" />
      <rect x="20.5" y="11.5" width="11" height="5.5" rx="2.4" />
      <rect x="20" y="19" width="11" height="5.5" rx="2.4" />
      <rect x="17" y="26.5" width="11" height="5.5" rx="2.4" />
      <rect x="16.5" y="34" width="11" height="5.5" rx="2.4" />
      <path d="M22 41.5v3M12 15c2 2 2 5 0 7M36 27c-2 2-2 5 0 7" />
    </>
  ),
  building: (
    <>
      <path d="M6 17.5 24 7l18 10.5Z" />
      <path d="M10 18v17M18.5 18v17M29.5 18v17M38 18v17" />
      <path d="M6 35.5h36M4.5 41h39" />
    </>
  ),
  book: (
    <>
      <path d="M24 14c-6-4-12.5-4.5-18.5-2.5v24.5c6-2 12.5-1.5 18.5 2.5 6-4 12.5-4.5 18.5-2.5V11.5C36.5 9.5 30 10 24 14Z" />
      <path d="M24 14v24.5" />
      <path d="M10 18c3-1 6-1 9 .5M10 24c3-1 6-1 9 .5M29 18.5c3-1.5 6-1.5 9-.5" />
    </>
  ),
} as const;

export type ProjectDoodleName = keyof typeof PROJECT_DOODLES;

export function ProjectDoodle({ name, className = "" }: { name: ProjectDoodleName; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PROJECT_DOODLES[name]}
    </svg>
  );
}
