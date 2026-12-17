import type { LucideIcon } from 'lucide-react';
import { CalendarClock, FlaskConical, Inbox, Stethoscope, TriangleAlert, Users } from 'lucide-react';
import { Link } from 'react-router';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardHeader, Stat, StatusBadge } from '../../components/ui';
import { changelog, clinicStats, monthly } from '../../data/mock';
import { cn } from '../../lib/cn';
import { formatDate, number } from '../../lib/format';

interface QuickLink {
  id: string;
  to: string;
  title: string;
  icon: LucideIcon;
  gradient: string;
  image: string;
  value: number;
  caption: string;
}

const unsplash = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`;

function quickLinks(): QuickLink[] {
  const stats = clinicStats();
  return [
    {
      id: 'patients',
      to: '/patients',
      title: 'Patients',
      icon: Users,
      gradient: 'from-[#0e9fb3] to-[#7fb3e0]',
      image: unsplash('photo-1512069511692-b82d787265cf'),
      value: stats.activePatients,
      caption: 'active patients',
    },
    {
      id: 'appointments',
      to: '/appointments',
      title: 'Appointments',
      icon: CalendarClock,
      gradient: 'from-[#2f4fd6] to-[#5aa0e6]',
      image: unsplash('photo-1647675558742-4eca661f71ce'),
      value: stats.appointmentsToday,
      caption: 'scheduled today',
    },
    {
      id: 'results',
      to: '/results',
      title: 'Lab Results',
      icon: FlaskConical,
      gradient: 'from-[#8b5cf6] to-[#c4a1f5]',
      image: unsplash('photo-1579154341184-22069e4614d2'),
      value: stats.toReview,
      caption: 'results to review',
    },
    {
      id: 'inbox',
      to: '/inbox',
      title: 'Inbox',
      icon: Inbox,
      gradient: 'from-[#a3307a] to-[#d98bc4]',
      image: unsplash('photo-1553775282-20af80779df7'),
      value: stats.openMessages,
      caption: 'open messages',
    },
  ];
}

function QuickCard({ link }: { link: QuickLink }) {
  const Icon = link.icon;
  return (
    <Link
      to={link.to}
      className="group relative isolate flex min-h-36 flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-slate-800 p-4 text-white shadow-md transition-shadow duration-500 hover:shadow-lg sm:min-h-40 sm:p-5"
    >
      <img
        src={link.image}
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover opacity-70 blur-[1px] grayscale transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div
        aria-hidden
        style={{ backgroundSize: '200% 200%' }}
        className={cn(
          'absolute inset-0 -z-10 bg-linear-to-br bg-left-top opacity-[0.94] transition-[background-position] duration-500 ease-out group-hover:bg-right-bottom',
          link.gradient,
        )}
      />

      <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-white/90">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-white/20">
          <Icon size={15} />
        </span>
        <span className="truncate">{link.title}</span>
      </span>
      <div>
        <p className="text-3xl font-semibold tracking-tight sm:text-4xl">{number(link.value)}</p>
        <p className="text-xs text-white/85 sm:text-sm">{link.caption}</p>
      </div>
    </Link>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-sm text-slate-600">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

const OFFICE_COLOR = '#3f30a3';
const URGENT_COLOR = '#a5a8fc';

export default function OverviewTab() {
  const stats = clinicStats();
  const officeVisits = monthly.reduce((s, m) => s + m.office, 0);
  const urgentVisits = monthly.reduce((s, m) => s + m.urgent, 0);
  const newPatients = monthly.reduce((s, m) => s + m.newPatients, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {quickLinks().map((link) => (
          <QuickCard key={link.id} link={link} />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="Visits" value={number(stats.visits30)} icon={Stethoscope} hint="Last 30 days" />
        <Stat label="Appointments today" value={number(stats.appointmentsToday)} icon={CalendarClock} />
        <Stat
          label="Abnormal results"
          value={number(stats.abnormalToReview)}
          icon={TriangleAlert}
          hint={`${stats.toReview} results waiting for review`}
        />
        <Stat label="Open messages" value={number(stats.openMessages)} icon={Inbox} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader title="Release Notes" subtitle="Recent product updates" />
          <div className="divide-y divide-slate-100">
            {changelog.map((release) => (
              <div key={release.version} className="px-5 py-4">
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-ink">v{release.version}</span>
                  <span className="text-xs text-slate-500">{formatDate(release.date)}</span>
                </div>
                <ul className="space-y-1.5">
                  {release.items.map((item) => (
                    <li key={item.text} className="flex items-start gap-2 text-sm text-slate-600">
                      <span className="mt-px w-[68px] shrink-0">
                        <StatusBadge value={item.tag} />
                      </span>
                      {item.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader
            title="Visit Trends"
            subtitle="Office vs. urgent and emergency visits, last 12 months"
            action={
              <div className="hidden items-center gap-4 sm:flex">
                <Legend color={OFFICE_COLOR} label="Office" />
                <Legend color={URGENT_COLOR} label="Urgent & ER" />
              </div>
            }
          />
          <div className="h-72 px-3 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} barGap={3} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={36}
                  allowDecimals={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
                />
                <Bar dataKey="office" name="Office visits" fill={OFFICE_COLOR} radius={[4, 4, 0, 0]} maxBarSize={20} />
                <Bar dataKey="urgent" name="Urgent & ER" fill={URGENT_COLOR} radius={[4, 4, 0, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 text-center">
            <div className="px-4 py-3">
              <p className="text-xs text-slate-500">Office (12 mo)</p>
              <p className="font-semibold text-ink">{number(officeVisits)}</p>
            </div>
            <div className="px-4 py-3">
              <p className="text-xs text-slate-500">Urgent & ER (12 mo)</p>
              <p className="font-semibold text-ink">{number(urgentVisits)}</p>
            </div>
            <div className="px-4 py-3">
              <p className="text-xs text-slate-500">New patients (12 mo)</p>
              <p className="font-semibold text-ink">{number(newPatients)}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
