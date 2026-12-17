import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  Pagination,
  SearchField,
  Select,
  TableScroll,
  td,
  th,
  type Tone,
} from '../components/ui';
import {
  ENCOUNTER_CLASS_LABEL,
  ENCOUNTER_CLASSES,
  encounters,
  patientById,
  patientName,
  providerName,
  type EncounterClass,
} from '../data/mock';
import { formatDateTime, formatDuration, number } from '../lib/format';

const PAGE_SIZE = 15;

const CLASS_TONE: Record<EncounterClass, Tone> = {
  wellness: 'green',
  ambulatory: 'blue',
  outpatient: 'slate',
  urgentcare: 'amber',
  emergency: 'red',
  inpatient: 'violet',
};

export default function Encounters() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const cls = params.get('type') ?? 'All';
  const [page, setPage] = useState(0);

  useEffect(() => setPage(0), [q, cls]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'All') next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const classOptions = ['All', ...ENCOUNTER_CLASSES.map((c) => ENCOUNTER_CLASS_LABEL[c])];
  const selectedClass = ENCOUNTER_CLASSES.find((c) => ENCOUNTER_CLASS_LABEL[c] === cls);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return encounters.filter((e) => {
      if (selectedClass && e.encounterClass !== selectedClass) return false;
      if (!needle) return true;
      const p = patientById.get(e.patientId);
      return (
        patientName(e.patientId).toLowerCase().includes(needle) ||
        (p?.mrn.includes(needle) ?? false) ||
        (e.reason?.toLowerCase().includes(needle) ?? false)
      );
    });
  }, [q, selectedClass]);

  const visible = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <>
      <PageHeader title="Encounters" description={`${number(rows.length)} visits, newest first`} />

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <SearchField
            value={q}
            onChange={(v) => update('q', v)}
            placeholder="Search by patient, MRN or reason"
            className="w-full flex-1 sm:w-auto sm:min-w-64"
          />
          <Select label="Type" value={cls} onChange={(v) => update('type', v)} options={classOptions} />
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No encounters match these filters" />
        ) : (
          <TableScroll>
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className={th}>Date</th>
                  <th className={th}>Patient</th>
                  <th className={th}>Type</th>
                  <th className={th}>Encounter</th>
                  <th className={th}>Reason</th>
                  <th className={th}>Provider</th>
                  <th className={`${th} text-right`}>Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className={td}>{formatDateTime(e.start)}</td>
                    <td className={td}>
                      <Link to={`/patients/${e.patientId}`} className="font-medium text-ink hover:text-brand-700 hover:underline">
                        {patientName(e.patientId)}
                      </Link>
                    </td>
                    <td className={td}>
                      <Badge tone={CLASS_TONE[e.encounterClass]}>{ENCOUNTER_CLASS_LABEL[e.encounterClass]}</Badge>
                    </td>
                    <td className={td}>
                      {e.description} <span className="font-mono text-[11px] text-slate-400">{e.code}</span>
                    </td>
                    <td className={td}>{e.reason ?? '—'}</td>
                    <td className={td}>{providerName(e.providerId)}</td>
                    <td className={`${td} text-right`}>{formatDuration(e.durationMin)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
        <Pagination page={page} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
      </Card>
    </>
  );
}
