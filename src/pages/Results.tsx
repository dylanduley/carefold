import { CircleAlert, ClipboardCheck, FlaskConical, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  Button,
  Card,
  CardHeader,
  EmptyState,
  LabFlagBadge,
  PageHeader,
  SearchField,
  Stat,
  StatusBadge,
  TableScroll,
  Tabs,
  td,
  th,
} from '../components/ui';
import { labResults, patientById, patientName, providerName, type LabResult } from '../data/mock';
import { cn } from '../lib/cn';
import { formatDate, number, rangeText } from '../lib/format';

type Filter = 'review' | 'abnormal' | 'all';

const DAY = 24 * 3600 * 1000;
const recent = labResults.filter((l) => l.date.getTime() >= Date.now() - 90 * DAY);
const FLAG_ORDER = { Critical: 0, High: 1, Low: 1, Normal: 2 } as const;

function Trend({ result }: { result: LabResult }) {
  const history = labResults
    .filter((l) => l.patientId === result.patientId && l.code === result.code)
    .slice(0, 4)
    .reverse();
  if (history.length < 2) return <p className="text-sm text-slate-500">No earlier results for this test.</p>;
  return (
    <ul className="space-y-1.5">
      {history.map((h) => (
        <li key={h.id} className="flex items-center justify-between gap-3 text-sm">
          <span className="text-slate-500">{formatDate(h.date)}</span>
          <span className="flex items-center gap-2">
            <span className="font-medium text-ink">
              {h.value} {h.units}
            </span>
            <LabFlagBadge flag={h.flag} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function Results() {
  const [params] = useSearchParams();
  const [filter, setFilter] = useState<Filter>('review');
  const [q, setQ] = useState(params.get('q') ?? '');
  const [reviewed, setReviewed] = useState<Set<string>>(() => new Set(recent.filter((l) => l.reviewed).map((l) => l.id)));
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const isReviewed = (l: LabResult) => reviewed.has(l.id);
  const toReview = recent.filter((l) => !isReviewed(l));

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: 'review', label: 'To review', count: toReview.length },
    { id: 'abnormal', label: 'Abnormal', count: recent.filter((l) => l.flag !== 'Normal').length },
    { id: 'all', label: 'All (90 days)', count: recent.length },
  ];

  const needle = q.trim().toLowerCase();
  const base = filter === 'review' ? toReview : filter === 'abnormal' ? recent.filter((l) => l.flag !== 'Normal') : recent;
  const rows = base
    .filter((l) => {
      if (!needle) return true;
      const p = patientById.get(l.patientId);
      return (
        patientName(l.patientId).toLowerCase().includes(needle) ||
        (p?.mrn.includes(needle) ?? false) ||
        l.test.toLowerCase().includes(needle)
      );
    })
    .sort((a, b) => FLAG_ORDER[a.flag] - FLAG_ORDER[b.flag] || b.date.getTime() - a.date.getTime());

  const selected = rows.find((l) => l.id === selectedId) ?? rows[0];

  const markReviewed = (ids: string[]) => setReviewed((prev) => new Set([...prev, ...ids]));

  return (
    <>
      <PageHeader title="Lab Results" description="Results from the last 90 days, most urgent first" />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="To review" value={number(toReview.length)} icon={ClipboardCheck} />
        <Stat
          label="Critical"
          value={number(toReview.filter((l) => l.flag === 'Critical').length)}
          icon={CircleAlert}
          hint="Waiting for review"
        />
        <Stat
          label="Abnormal"
          value={number(toReview.filter((l) => l.flag === 'High' || l.flag === 'Low').length)}
          icon={TriangleAlert}
          hint="Waiting for review"
        />
        <Stat label="Results (90 days)" value={number(recent.length)} icon={FlaskConical} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-3">
            <Tabs tabs={tabs} value={filter} onChange={setFilter} />
          </div>
          <div className="border-b border-slate-100 p-4">
            <SearchField value={q} onChange={setQ} placeholder="Search by patient, MRN or test" />
          </div>
          {rows.length === 0 ? (
            <EmptyState title="Nothing here" description="All results in this view have been reviewed." />
          ) : (
            <TableScroll>
              <table className="w-full min-w-[780px] table-fixed">
                <colgroup>
                  <col />
                  <col className="w-[180px]" />
                  <col className="w-[116px]" />
                  <col className="w-[92px]" />
                  <col className="w-[124px]" />
                  <col className="w-[104px]" />
                </colgroup>
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className={th}>Patient</th>
                    <th className={th}>Test</th>
                    <th className={`${th} text-right`}>Result</th>
                    <th className={th}>Flag</th>
                    <th className={th}>Collected</th>
                    <th className={th}>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((l) => {
                    const active = l.id === selected?.id;
                    return (
                      <tr
                        key={l.id}
                        onClick={() => setSelectedId(l.id)}
                        aria-selected={active}
                        className={cn('cursor-pointer', active ? 'bg-brand-50/70' : 'hover:bg-slate-50')}
                      >
                        <td className={`${td} truncate font-medium text-ink`} title={patientName(l.patientId)}>
                          {patientName(l.patientId)}
                        </td>
                        <td className={`${td} truncate`} title={l.test}>
                          {l.test}
                        </td>
                        <td className={`${td} text-right`}>
                          {l.value} <span className="text-slate-500">{l.units}</span>
                        </td>
                        <td className={td}>
                          <LabFlagBadge flag={l.flag} />
                        </td>
                        <td className={td}>{formatDate(l.date)}</td>
                        <td className={td}>
                          <StatusBadge value={isReviewed(l) ? 'Reviewed' : 'Final'} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TableScroll>
          )}
        </Card>

        <div className="xl:sticky xl:top-0">
          {selected && (
            <Card>
              <CardHeader
                title={selected.test}
                subtitle={`LOINC ${selected.code} · collected ${formatDate(selected.date)}`}
                action={<LabFlagBadge flag={selected.flag} />}
              />
              <div className="space-y-5 p-5">
                <div>
                  <p className="text-3xl font-semibold text-ink">
                    {selected.value} <span className="text-base font-normal text-slate-500">{selected.units}</span>
                  </p>
                  <p className="mt-1 text-sm text-slate-500">Reference range {rangeText(selected.low, selected.high)}</p>
                </div>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Patient</dt>
                    <dd>
                      <Link
                        to={`/patients/${selected.patientId}`}
                        className="font-medium text-ink hover:text-brand-700 hover:underline"
                      >
                        {patientName(selected.patientId)}
                      </Link>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">MRN</dt>
                    <dd className="font-mono text-slate-700">{patientById.get(selected.patientId)?.mrn}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-slate-500">Ordering provider</dt>
                    <dd className="text-slate-700">{providerName(selected.providerId)}</dd>
                  </div>
                </dl>
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Trend</p>
                  <Trend result={selected} />
                </div>
                {isReviewed(selected) ? (
                  <p className="text-sm text-emerald-700">Reviewed</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => markReviewed([selected.id])}>Mark reviewed</Button>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        markReviewed(
                          recent
                            .filter((l) => l.patientId === selected.patientId && l.encounterId === selected.encounterId)
                            .map((l) => l.id),
                        )
                      }
                    >
                      Review whole panel
                    </Button>
                  </div>
                )}
                <p className="text-xs text-slate-500">Review status resets when you refresh.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
