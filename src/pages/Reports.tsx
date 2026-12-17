import { HeartPulse, Stethoscope, Users, UserRound } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardHeader, PageHeader, Stat, StatusBadge, TableScroll, Tabs, td, th } from '../components/ui';
import { monthly } from '../data/mock';
import {
  ageGroups,
  conditionPrevalence,
  encountersByClass,
  immunizationCoverage,
  populationSummary,
  qualityMeasures,
} from '../data/reports';
import { cn } from '../lib/cn';
import { formatDuration, number } from '../lib/format';

type TabId = 'population' | 'quality' | 'immunizations';

const TABS: { id: TabId; label: string }[] = [
  { id: 'population', label: 'Population' },
  { id: 'quality', label: 'Quality' },
  { id: 'immunizations', label: 'Immunizations' },
];

const BRAND = '#4d39ca';
const visitsByMonth = monthly.map((m) => ({ month: m.month, visits: m.office + m.urgent }));
const axisTick = { fill: '#64748b', fontSize: 12 };
const pct = (n: number) => `${Math.round(n * 100)}%`;
const rate = (num: number, den: number) => (den ? num / den : 0);

function ShareBar({ value, target }: { value: number; target?: number }) {
  return (
    <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full bg-linear-to-r from-brand-500 to-brand-300" style={{ width: pct(value) }} />
      {target !== undefined && (
        <span className="absolute inset-y-0 w-0.5 bg-ink/60" style={{ left: pct(target) }} aria-hidden />
      )}
    </div>
  );
}

function PopulationTab() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="Active patients" value={number(populationSummary.activePatients)} icon={Users} />
        <Stat label="Average age" value={populationSummary.averageAge} icon={UserRound} />
        <Stat
          label="With a chronic condition"
          value={pct(rate(populationSummary.withChronic, populationSummary.activePatients))}
          icon={HeartPulse}
          hint={`${populationSummary.withChronic} patients`}
        />
        <Stat label="Visits" value={number(populationSummary.visits12)} icon={Stethoscope} hint="Last 12 months" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col lg:col-span-2">
          <CardHeader title="Visits" subtitle="Per month, last 12 months" />
          <div className="h-56 min-h-56 flex-1 px-3 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={visitsByMonth} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="visitsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={BRAND} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={axisTick} />
                <YAxis tickLine={false} axisLine={false} width={32} tick={axisTick} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }} />
                <Area type="monotone" dataKey="visits" name="Visits" stroke={BRAND} strokeWidth={2} fill="url(#visitsFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-px border-t border-slate-100 bg-slate-100 sm:grid-cols-4">
            {ageGroups.map((g) => (
              <div key={g.label} className="bg-white px-5 py-4">
                <p className="text-xs text-slate-500">Ages {g.label}</p>
                <p className="mt-1 text-lg font-semibold text-ink">{g.patients}</p>
                <p className="text-xs text-slate-500">{pct(rate(g.patients, populationSummary.activePatients))} of patients</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Chronic conditions" subtitle="Five most common, share of active patients" />
          <ul className="space-y-4 px-5 py-4">
            {conditionPrevalence.slice(0, 5).map((c) => (
              <li key={c.code}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium text-ink">{c.description}</span>
                  <span className="text-slate-500">{pct(c.share)}</span>
                </div>
                <ShareBar value={c.share} />
                <p className="mt-1 text-xs text-slate-500">
                  {c.count} patients · <span className="font-mono">{c.code}</span>
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader title="Visits by type" subtitle="Last 12 months" />
        <TableScroll>
          <table className="w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={th}>Type</th>
                <th className={`${th} text-right`}>Visits</th>
                <th className={`${th} text-right`}>Average length</th>
                <th className={`${th} w-48`}>Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {encountersByClass.map((r) => {
                const share = rate(r.count, populationSummary.visits12);
                return (
                  <tr key={r.cls} className="hover:bg-slate-50">
                    <td className={`${td} font-medium text-ink`}>{r.label}</td>
                    <td className={`${td} text-right`}>{number(r.count)}</td>
                    <td className={`${td} text-right`}>{r.count ? formatDuration(r.avgMinutes) : '—'}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <ShareBar value={share} />
                        <span className="w-9 text-right text-xs text-slate-500">{pct(share)}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScroll>
      </Card>
    </div>
  );
}

function QualityTab() {
  return (
    <Card>
      <CardHeader title="Quality measures" subtitle="Current rate for active patients · the dark line marks the target" />
      <ul className="divide-y divide-slate-100">
        {qualityMeasures.map((m) => {
          const r = rate(m.numerator, m.denominator);
          const met = r >= m.target;
          return (
            <li key={m.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,16rem)_auto] sm:items-center">
              <div>
                <p className="text-sm font-medium text-ink">{m.name}</p>
                <p className="text-sm text-slate-500">{m.description}</p>
              </div>
              <div>
                <ShareBar value={r} target={m.target} />
                <p className="mt-1 text-xs text-slate-500">
                  {m.numerator} of {m.denominator} patients · target {pct(m.target)}
                </p>
              </div>
              <div className="flex items-center gap-3 sm:justify-end">
                <span className={cn('text-lg font-semibold', met ? 'text-emerald-700' : 'text-amber-700')}>{pct(r)}</span>
                <StatusBadge value={met ? 'On target' : 'Below target'} />
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function ImmunizationsTab() {
  return (
    <Card>
      <CardHeader title="Immunization coverage" subtitle="Share of eligible active patients" />
      <TableScroll>
        <table className="w-full">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className={th}>Vaccine</th>
              <th className={th}>CVX</th>
              <th className={th}>Eligible</th>
              <th className={`${th} text-right`}>Covered</th>
              <th className={`${th} w-56`}>Coverage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {immunizationCoverage.map((c) => {
              const r = rate(c.covered, c.eligible);
              return (
                <tr key={c.code} className="hover:bg-slate-50">
                  <td className={`${td} font-medium text-ink`}>{c.vaccine}</td>
                  <td className={`${td} font-mono text-xs`}>{c.code}</td>
                  <td className={td}>
                    {c.eligibility} <span className="text-slate-500">({c.eligible})</span>
                  </td>
                  <td className={`${td} text-right`}>{number(c.covered)}</td>
                  <td className={td}>
                    <div className="flex items-center gap-2">
                      <ShareBar value={r} />
                      <span className="w-9 text-right text-xs text-slate-500">{pct(r)}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableScroll>
    </Card>
  );
}

export default function Reports() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: TabId = TABS.some((t) => t.id === raw) ? (raw as TabId) : 'population';
  const setTab = (id: TabId) => setParams(id === 'population' ? {} : { tab: id }, { replace: true });

  return (
    <>
      <PageHeader title="Reports" description="Population health, quality measures and immunization rates" />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'population' && <PopulationTab />}
        {tab === 'quality' && <QualityTab />}
        {tab === 'immunizations' && <ImmunizationsTab />}
      </div>
    </>
  );
}
