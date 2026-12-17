import { useId } from 'react';
import { BRAND } from '../config/brand';

export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b9cf9" />
          <stop offset="1" stopColor="#5b3fd9" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="34" height="34" rx="10" fill={`url(#${gradientId})`} />
      <path
        d="M9 21 H15 L18 13 L22 28 L25 21 H31"
        fill="none"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark className="h-7 w-7" />
      {!collapsed && <span className="text-lg font-semibold tracking-tight text-ink">{BRAND.name}</span>}
    </div>
  );
}
