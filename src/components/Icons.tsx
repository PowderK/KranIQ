import { Car, Truck, Box, Gauge, Mountain, Waves } from 'lucide-react';

export function PkwIcon() {
  return <Car className="h-10 w-10 text-red-400" strokeWidth={1.75} />;
}

export function TransporterIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-10 w-10 text-red-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 32V16a2 2 0 0 1 2-2h22l8 8h6a2 2 0 0 1 2 2v8H4Z" />
      <circle cx="13" cy="34" r="4" className="fill-zinc-950" />
      <circle cx="35" cy="34" r="4" className="fill-zinc-950" />
      <path d="M28 14v8h8" />
    </svg>
  );
}

export function LkwKleinIcon() {
  return <Truck className="h-10 w-10 text-red-400" strokeWidth={1.75} />;
}

export function LkwGrossIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-10 w-10 text-red-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="10" width="27" height="20" rx="2" />
      <path d="M30 16h8l6 6v8H30V16Z" />
      <circle cx="10" cy="34" r="4" className="fill-zinc-950" />
      <circle cx="21" cy="34" r="4" className="fill-zinc-950" />
      <circle cx="38" cy="34" r="4" className="fill-zinc-950" />
    </svg>
  );
}

export function LoadIcon({ level }: { level: 'leer' | 'halb' | 'voll' }) {
  const fillHeight = level === 'leer' ? 0 : level === 'halb' ? 12 : 24;
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-10 w-10 text-amber-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="10" y="12" width="28" height="26" rx="3" />
      {fillHeight > 0 && (
        <rect
          x="12"
          y={36 - fillHeight}
          width="24"
          height={fillHeight}
          rx="1.5"
          className="fill-amber-400/35 stroke-none"
        />
      )}
      <Box className="hidden" />
    </svg>
  );
}

export function SurfaceIcon({ type }: { type: 'strasse' | 'kies' | 'rasen' }) {
  if (type === 'strasse') {
    return (
      <svg
        viewBox="0 0 48 48"
        className="h-10 w-10 text-sky-400"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      >
        <path d="M12 40L18 8M36 40L30 8" />
        <path d="M24 12v6M24 23v6M24 34v5" strokeDasharray="3 3" />
      </svg>
    );
  }
  if (type === 'kies') {
    return <Waves className="h-10 w-10 text-amber-300" strokeWidth={1.75} />;
  }
  return <Mountain className="h-10 w-10 text-emerald-400" strokeWidth={1.75} />;
}

export function SlopeIcon({ percent }: { percent: 0 | 15 | 30 }) {
  const angle = percent === 0 ? 0 : percent === 15 ? -15 : -28;
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-10 w-10 text-red-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
    >
      <line x1="6" y1="38" x2="42" y2="38" className="text-zinc-600" />
      <g transform={`rotate(${angle} 10 34)`}>
        <line x1="10" y1="34" x2="40" y2="34" />
      </g>
      <Gauge className="hidden" />
    </svg>
  );
}
