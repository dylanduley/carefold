import { ArrowLeft, Cake, Mail, MapPin, Phone, ShieldAlert, Stethoscope } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  LabFlagBadge,
  Stat,
  StatusBadge,
  TableScroll,
  td,
  th,
} from '../components/ui';
import {
  ageOn,
  allergies,
  appointments,
  conditions,
  ENCOUNTER_CLASS_LABEL,
  encounters,
  immunizations,
  labResults,
  medications,
  patientById,
  providerName,
  vitals,
} from '../data/mock';
import { useAuth } from '../lib/auth';
import { formatDate, formatDateTime, rangeText } from '../lib/format';

interface Note {
  author: string;
  at: Date;
  text: string;
}

function Detail({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-600">
      <span className="text-slate-400">{icon}</span>
      {children}
    </div>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[11px] text-slate-400">{children}</span>;
}

function ToggleLink({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} className="text-sm font-medium text-brand-700 hover:underline">
      {on ? 'Hide' : 'Show'} {label}
    </button>
  );
}

const chartDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

export default function PatientChart() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const patient = patientById.get(id);

  const [showResolved, setShowResolved] = useState(false);
  const [showPastMeds, setShowPastMeds] = useState(false);
  const [notes, setNotes] = useState<Note[]>(() =>
    patient
      ? [
          {
            author: providerName(patient.providerId),
            at: patient.since,
            text: 'New patient intake completed. Reviewed history, medications and allergies with the patient.',
          },
        ]
      : [],
  );
  const [draft, setDraft] = useState('');

  if (!patient) {
    return (
      <Card>
        <EmptyState title="Patient not found" description={`No patient with ID ${id}.`} />
        <div className="pb-8 text-center">
          <Link to="/patients" className="text-sm font-medium text-brand-700 hover:underline">
            Back to patients
          </Link>
        </div>
      </Card>
    );
  }

  const name = `${patient.firstName} ${patient.lastName}`;
  const now = new Date();
  const patientConditions = conditions
    .filter((c) => c.patientId === id)
    .sort((a, b) => b.start.getTime() - a.start.getTime());
  const activeConditions = patientConditions.filter((c) => !c.stop);
  const shownConditions = showResolved ? patientConditions : activeConditions;

  const patientMeds = medications
    .filter((m) => m.patientId === id)
    .sort((a, b) => b.start.getTime() - a.start.getTime());
  const activeMeds = patientMeds.filter((m) => !m.stop || m.stop > now);
  const shownMeds = showPastMeds ? patientMeds : activeMeds;

  const patientAllergies = allergies.filter((a) => a.patientId === id);
  const patientImmunizations = immunizations.filter((i) => i.patientId === id);
  const patientEncounters = encounters.filter((e) => e.patientId === id);
  const patientVitals = vitals.filter((v) => v.patientId === id);
  const latestVitals = patientVitals[patientVitals.length - 1];
  const chartData = patientVitals.slice(-8).map((v) => ({ ...v, label: chartDate(v.date) }));

  const patientLabs = labResults.filter((l) => l.patientId === id);
  const latestLabDate = patientLabs[0]?.date;
  const latestPanel = latestLabDate ? patientLabs.filter((l) => l.date.getTime() === latestLabDate.getTime()) : [];
  const nextAppt = appointments.find((a) => a.patientId === id && a.start > now);

  const addNote = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setNotes((n) => [{ author: user?.name ?? 'You', at: new Date(), text }, ...n]);
    setDraft('');
  };

  return (
    <div className="space-y-6">
      <Link to="/patients" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> All patients
      </Link>

      <Card className="p-6">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar name={name} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold text-ink">{name}</h1>
              <StatusBadge value={patient.status} />
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              MRN {patient.mrn} · {patient.sex} · patient since {formatDate(patient.since)}
            </p>
            <div className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
              <Detail icon={<Cake size={16} />}>
                {formatDate(patient.birthDate)} (age {ageOn(patient.birthDate)})
              </Detail>
              <Detail icon={<Phone size={16} />}>{patient.phone}</Detail>
              <Detail icon={<Mail size={16} />}>{patient.email}</Detail>
              <Detail icon={<MapPin size={16} />}>
                {patient.city}, {patient.state}
              </Detail>
              <Detail icon={<Stethoscope size={16} />}>PCP: {providerName(patient.providerId)}</Detail>
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-sm">
          <ShieldAlert size={16} className={patientAllergies.length ? 'text-rose-600' : 'text-slate-400'} />
          <span className="font-medium text-ink">Allergies:</span>
          {patientAllergies.length === 0 ? (
            <span className="text-slate-500">No known allergies</span>
          ) : (
            patientAllergies.map((a) => (
              <Badge key={a.id} tone={a.severity === 'Severe' ? 'red' : 'amber'}>
                {a.description} ({a.reaction})
              </Badge>
            ))
          )}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="Active problems" value={activeConditions.length} />
        <Stat label="Active medications" value={activeMeds.length} />
        <Stat label="Last visit" value={patientEncounters[0] ? formatDate(patientEncounters[0].start) : '—'} />
        <Stat
          label="Next appointment"
          value={nextAppt ? formatDate(nextAppt.start) : '—'}
          hint={nextAppt?.type}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Problem list"
            subtitle="SNOMED CT"
            action={<ToggleLink on={showResolved} onClick={() => setShowResolved((v) => !v)} label="resolved" />}
          />
          {shownConditions.length === 0 ? (
            <EmptyState title="No active problems" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {shownConditions.map((c) => (
                <li key={c.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{c.description}</p>
                    <p className="text-xs text-slate-500">
                      Onset {formatDate(c.start)}
                      {c.stop && ` · resolved ${formatDate(c.stop)}`} · <Code>{c.code}</Code>
                    </p>
                  </div>
                  <StatusBadge value={c.stop ? 'Resolved' : c.chronic ? 'Chronic' : 'Active'} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Medications"
            action={<ToggleLink on={showPastMeds} onClick={() => setShowPastMeds((v) => !v)} label="past" />}
          />
          {shownMeds.length === 0 ? (
            <EmptyState title="No active medications" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {shownMeds.map((m) => {
                const active = !m.stop || m.stop > now;
                return (
                  <li key={m.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">{m.description}</p>
                      <p className="text-xs text-slate-500">
                        For {m.reason.toLowerCase()} · started {formatDate(m.start)}
                        {m.stop && !active && ` · stopped ${formatDate(m.stop)}`}
                      </p>
                    </div>
                    <StatusBadge value={active ? 'Active' : 'Stopped'} />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader title="Vitals" subtitle="Blood pressure over the last eight visits" />
        {latestVitals ? (
          <div className="grid gap-4 p-5 lg:grid-cols-3">
            <div className="grid grid-cols-2 gap-3 lg:col-span-1">
              {[
                ['Blood pressure', `${latestVitals.systolic}/${latestVitals.diastolic}`, 'mmHg'],
                ['Heart rate', String(latestVitals.heartRate), 'bpm'],
                ['Weight', String(latestVitals.weightKg), 'kg'],
                ['BMI', String(latestVitals.bmi), 'kg/m²'],
              ].map(([label, value, unit]) => (
                <div key={label} className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-1 text-lg font-semibold text-ink">
                    {value} <span className="text-xs font-normal text-slate-500">{unit}</span>
                  </p>
                </div>
              ))}
              <p className="col-span-2 text-xs text-slate-500">Recorded {formatDate(latestVitals.date)}</p>
            </div>
            <div className="h-56 lg:col-span-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={36}
                    domain={[50, 'dataMax + 10']}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }} />
                  <Line type="monotone" dataKey="systolic" name="Systolic" stroke="#4d39ca" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="diastolic" name="Diastolic" stroke="#a5a8fc" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <EmptyState title="No vitals recorded" />
        )}
      </Card>

      <Card>
        <CardHeader
          title="Latest lab results"
          subtitle={latestLabDate ? `Collected ${formatDate(latestLabDate)} · LOINC` : undefined}
          action={
            patientLabs.length > 0 ? (
              <Link to={`/results?q=${patient.mrn}`} className="text-sm font-medium text-brand-700 hover:underline">
                All results
              </Link>
            ) : undefined
          }
        />
        {latestPanel.length === 0 ? (
          <EmptyState title="No lab results" />
        ) : (
          <TableScroll>
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className={th}>Test</th>
                  <th className={`${th} text-right`}>Result</th>
                  <th className={th}>Reference range</th>
                  <th className={th}>Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latestPanel.map((l) => (
                  <tr key={l.id}>
                    <td className={td}>
                      <span className="font-medium text-ink">{l.test}</span> <Code>{l.code}</Code>
                    </td>
                    <td className={`${td} text-right font-medium text-ink`}>
                      {l.value} <span className="font-normal text-slate-500">{l.units}</span>
                    </td>
                    <td className={td}>{rangeText(l.low, l.high)}</td>
                    <td className={td}>
                      <LabFlagBadge flag={l.flag} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Allergies" subtitle="SNOMED CT" />
          {patientAllergies.length === 0 ? (
            <EmptyState title="No known allergies" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {patientAllergies.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{a.description}</p>
                    <p className="text-xs text-slate-500">
                      {a.category} · {a.reaction} · <Code>{a.code}</Code>
                    </p>
                  </div>
                  <StatusBadge value={a.severity} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Immunizations" subtitle="CVX" />
          {patientImmunizations.length === 0 ? (
            <EmptyState title="No immunizations on file" />
          ) : (
            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
              {patientImmunizations.map((i) => (
                <li key={i.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{i.description}</p>
                    <p className="text-xs text-slate-500">
                      <Code>CVX {i.code}</Code>
                    </p>
                  </div>
                  <span className="text-sm text-slate-500">{formatDate(i.date)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Visit history" subtitle={`${patientEncounters.length} encounters`} />
          {patientEncounters.length === 0 ? (
            <EmptyState title="No visits yet" />
          ) : (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
              {patientEncounters.map((e) => (
                <li key={e.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {e.description}
                      {e.reason && <span className="font-normal text-slate-500"> · {e.reason}</span>}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(e.start)} · {providerName(e.providerId)}
                    </p>
                  </div>
                  <Badge>{ENCOUNTER_CLASS_LABEL[e.encounterClass]}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Notes" subtitle="Notes reset when you refresh" />
          <form onSubmit={addNote} className="flex gap-2 border-b border-slate-100 p-4">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              placeholder="Add a note to this chart…"
              className="min-h-10 flex-1 resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            <Button type="submit" disabled={!draft.trim()} className="self-start">
              Add
            </Button>
          </form>
          <ul className="divide-y divide-slate-100">
            {notes.map((n, i) => (
              <li key={i} className="px-5 py-3">
                <p className="text-sm text-slate-700">{n.text}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {n.author} · {formatDateTime(n.at)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
