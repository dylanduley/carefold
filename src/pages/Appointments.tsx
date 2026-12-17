import { CalendarCheck, CalendarClock, UserPlus, Video } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button, Card, EmptyState, PageHeader, Stat, StatusBadge, Tabs } from '../components/ui';
import { appointments, patientById, patientName, providerName, type Appointment, type AppointmentStatus } from '../data/mock';
import { formatTime, number } from '../lib/format';

type Range = '7' | '30' | '90';

const DAY = 24 * 3600 * 1000;
const now = new Date();
const upcoming = appointments.filter((a) => a.start > now);
const within = (days: number) => upcoming.filter((a) => a.start.getTime() - now.getTime() <= days * DAY);

const dayLabel = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

export default function Appointments() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('range');
  const range: Range = raw === '30' || raw === '90' ? raw : '7';
  const [status, setStatus] = useState<Record<string, AppointmentStatus>>(() =>
    Object.fromEntries(upcoming.map((a) => [a.id, a.status])),
  );

  const tabs: { id: Range; label: string; count: number }[] = [
    { id: '7', label: 'Next 7 days', count: within(7).length },
    { id: '30', label: 'Next 30 days', count: within(30).length },
    { id: '90', label: 'Next 90 days', count: within(90).length },
  ];

  const rows = useMemo(() => within(Number(range)), [range]);
  const confirmed = rows.filter((a) => status[a.id] === 'Confirmed').length;

  const groups = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const a of rows) {
      const key = dayLabel(a.start);
      map.set(key, [...(map.get(key) ?? []), a]);
    }
    return [...map.entries()];
  }, [rows]);

  return (
    <>
      <PageHeader title="Appointments" description="Upcoming visits across all providers" />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="Upcoming" value={number(rows.length)} icon={CalendarClock} hint={`Next ${range} days`} />
        <Stat
          label="Confirmed"
          value={rows.length ? `${Math.round((confirmed / rows.length) * 100)}%` : '—'}
          icon={CalendarCheck}
          hint={`${confirmed} of ${rows.length}`}
        />
        <Stat label="New patient visits" value={number(rows.filter((a) => a.type === 'New patient visit').length)} icon={UserPlus} />
        <Stat label="Telehealth" value={number(rows.filter((a) => a.type === 'Telehealth').length)} icon={Video} />
      </div>

      <Tabs tabs={tabs} value={range} onChange={(id) => setParams(id === '7' ? {} : { range: id }, { replace: true })} />

      <div className="mt-5 space-y-6">
        {groups.length === 0 && (
          <Card>
            <EmptyState title="No appointments in this range" description="Try a longer time range." />
          </Card>
        )}
        {groups.map(([day, list]) => (
          <section key={day}>
            <h2 className="mb-2 text-sm font-semibold text-slate-500">
              {day} <span className="font-normal">· {list.length}</span>
            </h2>
            <Card>
              <ul className="divide-y divide-slate-100">
                {list.map((a) => {
                  const s = status[a.id];
                  const patient = patientById.get(a.patientId);
                  return (
                    <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-5">
                      <span className="w-16 shrink-0 text-sm font-semibold text-ink">{formatTime(a.start)}</span>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/patients/${a.patientId}`}
                          className="text-sm font-medium text-ink hover:text-brand-700 hover:underline"
                        >
                          {patientName(a.patientId)}
                        </Link>
                        <p className="truncate text-xs text-slate-500">
                          {patient && `MRN ${patient.mrn} · `}
                          {a.type} · {a.durationMin} min · {providerName(a.providerId)}
                        </p>
                      </div>
                      <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                        <StatusBadge value={s} />
                        <Button
                          variant="secondary"
                          disabled={s !== 'Scheduled'}
                          onClick={() => setStatus((prev) => ({ ...prev, [a.id]: 'Confirmed' }))}
                          className="w-24"
                        >
                          {s === 'Scheduled' ? 'Confirm' : 'Confirmed'}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </section>
        ))}
      </div>
    </>
  );
}
