import { Info } from 'lucide-react';

export function DemoBanner() {
  return (
    <div className="flex items-center justify-center gap-2 bg-ink px-4 py-1.5 text-center text-xs text-brand-100">
      <Info size={14} className="shrink-0" />
      <span className="sm:hidden">Demo: all patient data is synthetic.</span>
      <span className="hidden sm:inline">Demo environment. All patients, records and results are synthetic.</span>
    </div>
  );
}
