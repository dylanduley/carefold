import { useState } from 'react';
import { Link } from 'react-router';
import { Avatar, Button, Card, CardHeader, EmptyState, StatusBadge } from '../../components/ui';
import {
  appointments,
  isToday,
  patientById,
  patientName,
  providerById,
  providerName,
  type AppointmentStatus,
} from '../../data/mock';
import { formatTime } from '../../lib/format';

const NEXT: Partial<Record<AppointmentStatus, AppointmentStatus>> = {
  Scheduled: 'Checked in',
  Confirmed: 'Checked in',
  'Checked in': 'Completed',
};

const ACTION: Partial<Record<AppointmentStatus, string>> = {
  Scheduled: 'Check in',
  Confirmed: 'Check in',
  'Checked in': 'Complete',
};

const today = appointments.filter((a) => isToday(a.start));

export default function ScheduleTab() {
  const [status, setStatus] = useState<Record<string, AppointmentStatus>>(() =>
    Object.fromEntries(today.map((a) => [a.id, a.status])),
  );

  const remaining = today.filter((a) => ['Scheduled', 'Confirmed', 'Checked in'].includes(status[a.id])).length;
  const providerIds = [...new Set(today.map((a) => a.providerId))];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader
          title="Today's schedule"
          subtitle={`${today.length} appointments · ${remaining} still to be seen · changes reset when you refresh`}
        />
        {today.length === 0 ? (
          <EmptyState title="No appointments today" />
        ) : (
          <ul className="divide-y divide-slate-100">
            {today.map((a) => {
              const s = status[a.id];
              const next = NEXT[s];
              const patient = patientById.get(a.patientId);
              return (
                <li key={a.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                  <span className="w-16 shrink-0 text-sm font-semibold text-ink">{formatTime(a.start)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">
                      <Link to={`/patients/${a.patientId}`} className="hover:text-brand-700 hover:underline">
                        {patientName(a.patientId)}
                      </Link>
                      {patient && <span className="ml-2 font-normal text-slate-400">MRN {patient.mrn}</span>}
                    </p>
                    <p className="text-sm text-slate-500">
                      {a.type} · {providerName(a.providerId)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge value={s} />
                    {next && (
                      <Button
                        variant="secondary"
                        className="w-24"
                        onClick={() => setStatus((prev) => ({ ...prev, [a.id]: next }))}
                      >
                        {ACTION[s]}
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card>
        <CardHeader title="Providers in clinic" subtitle={`${providerIds.length} seeing patients today`} />
        <ul className="divide-y divide-slate-100">
          {providerIds.map((id) => {
            const p = providerById.get(id)!;
            const count = today.filter((a) => a.providerId === id).length;
            return (
              <li key={id} className="flex items-center gap-3 px-5 py-3">
                <Avatar name={p.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{providerName(id)}</p>
                  <p className="truncate text-xs text-slate-500">
                    {p.specialty} · {p.site}
                  </p>
                </div>
                <span className="text-xs text-slate-500">
                  {count} {count === 1 ? 'visit' : 'visits'}
                </span>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
