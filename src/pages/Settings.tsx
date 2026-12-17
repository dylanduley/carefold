import { CircleCheck, Laptop, LogOut, Smartphone } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { Avatar, Button, Card, CardHeader, FormField, inputBase, inputClass, PageHeader, Switch, Tabs } from '../components/ui';
import { BRAND } from '../config/brand';
import { useAuth } from '../lib/auth';
import { cn } from '../lib/cn';

type TabId = 'profile' | 'notifications' | 'clinic' | 'security';

const TABS: { id: TabId; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'clinic', label: 'Clinic' },
  { id: 'security', label: 'Security' },
];

const TIME_ZONES = ['Eastern (ET)', 'Central (CT)', 'Mountain (MT)', 'Pacific (PT)', 'Alaska (AKT)', 'Hawaii (HT)'];

function useSavedFlag() {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(t);
  }, [saved]);
  return [saved, () => setSaved(true)] as const;
}

function SaveBar({ saved, note }: { saved: boolean; note?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
      {note && <p className="mr-auto text-xs text-slate-500">{note}</p>}
      <span
        role="status"
        className={cn(
          'flex items-center gap-1.5 text-sm text-emerald-700 transition-opacity',
          saved ? 'opacity-100' : 'opacity-0',
        )}
      >
        <CircleCheck size={16} /> Saved
      </span>
      <Button type="submit">Save changes</Button>
    </div>
  );
}

function SettingRow({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <div>
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="mt-0.5 text-sm text-slate-500">{description}</p>
      </div>
      {children}
    </div>
  );
}

function ProfileTab() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('(555) 010-0142');
  const [timeZone, setTimeZone] = useState(TIME_ZONES[0]);
  const [saved, flagSaved] = useSavedFlag();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    updateUser({ name: name.trim() || user?.name, email: email.trim() || user?.email });
    flagSaved();
  };

  return (
    <Card>
      <form onSubmit={submit}>
        <CardHeader title="Profile" subtitle="How you appear to your team" />
        <div className="flex items-center gap-4 px-5 pt-5">
          <Avatar name={name || 'User'} size="lg" />
          <div>
            <p className="font-medium text-ink">{name || 'Your name'}</p>
            <p className="text-sm text-slate-500">{user?.role}</p>
          </div>
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <FormField label="Full name">
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Phone">
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Time zone">
            <select value={timeZone} onChange={(e) => setTimeZone(e.target.value)} className={inputClass}>
              {TIME_ZONES.map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Role" hint="Only a clinic administrator can change roles.">
            <input value={user?.role ?? ''} disabled className={inputClass} />
          </FormField>
        </div>
        <SaveBar saved={saved} note="Name and email update across the app for this session." />
      </form>
    </Card>
  );
}

const NOTIFICATION_TYPES = [
  { id: 'critical', title: 'Critical lab results', description: 'A result for one of your patients is outside critical limits.' },
  { id: 'results', title: 'New results to review', description: 'Lab results for your patients are ready.' },
  { id: 'messages', title: 'Patient messages', description: 'A patient sends you a message or refill request.' },
  { id: 'schedule', title: 'Schedule changes', description: 'An appointment on your schedule is booked, moved or cancelled.' },
  { id: 'report', title: 'Monthly quality report', description: 'Blood pressure, diabetes and immunization rates for your panel.' },
  { id: 'product', title: 'Product updates', description: `New features and changes to ${BRAND.name}.` },
] as const;

type Channel = 'email' | 'inApp';

function NotificationsTab() {
  const [prefs, setPrefs] = useState<Record<string, Record<Channel, boolean>>>(() =>
    Object.fromEntries(
      NOTIFICATION_TYPES.map((n) => [n.id, { email: n.id !== 'product', inApp: n.id !== 'report' }]),
    ),
  );
  const [saved, flagSaved] = useSavedFlag();

  const set = (id: string, channel: Channel, value: boolean) =>
    setPrefs((p) => ({ ...p, [id]: { ...p[id], [channel]: value } }));

  return (
    <Card>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          flagSaved();
        }}
      >
        <CardHeader title="Notifications" subtitle="Choose what you hear about and where" />
        <div className="flex justify-end gap-6 border-b border-slate-100 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <span className="w-9 text-center">Email</span>
          <span className="w-9 text-center">In-app</span>
        </div>
        <div className="divide-y divide-slate-100">
          {NOTIFICATION_TYPES.map((n) => (
            <SettingRow key={n.id} title={n.title} description={n.description}>
              <div className="flex shrink-0 gap-6">
                <span className="flex w-9 justify-center">
                  <Switch
                    checked={prefs[n.id].email}
                    onChange={(v) => set(n.id, 'email', v)}
                    label={`${n.title} by email`}
                  />
                </span>
                <span className="flex w-9 justify-center">
                  <Switch
                    checked={prefs[n.id].inApp}
                    onChange={(v) => set(n.id, 'inApp', v)}
                    label={`${n.title} in the app`}
                  />
                </span>
              </div>
            </SettingRow>
          ))}
        </div>
        <SaveBar saved={saved} />
      </form>
    </Card>
  );
}

function ClinicTab() {
  const [form, setForm] = useState({
    name: `${BRAND.name} Family Health`,
    license: 'DEMO-0004417',
    phone: '(555) 010-0100',
    website: 'https://www.example.com',
    address: '100 Example Avenue, Suite 200',
    city: 'Springfield',
    state: 'IL',
    zip: '62701',
  });
  const [saved, flagSaved] = useSavedFlag();
  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value })),
    className: inputClass,
  });

  return (
    <Card>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          flagSaved();
        }}
      >
        <CardHeader title="Clinic" subtitle="Details shown on visit summaries and patient emails" />
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <FormField label="Clinic name">
            <input {...field('name')} />
          </FormField>
          <FormField label="Facility ID" hint="Fictional number for the demo.">
            <input {...field('license')} />
          </FormField>
          <FormField label="Main phone">
            <input {...field('phone')} />
          </FormField>
          <FormField label="Website">
            <input {...field('website')} />
          </FormField>
          <div className="sm:col-span-2">
            <FormField label="Street address">
              <input {...field('address')} />
            </FormField>
          </div>
          <FormField label="City">
            <input {...field('city')} />
          </FormField>
          <div className="grid grid-cols-2 gap-5">
            <FormField label="State">
              <input {...field('state')} maxLength={2} />
            </FormField>
            <FormField label="ZIP">
              <input {...field('zip')} inputMode="numeric" maxLength={5} />
            </FormField>
          </div>
        </div>
        <SaveBar saved={saved} note="Changes are kept only until you refresh." />
      </form>
    </Card>
  );
}

interface Session {
  id: string;
  device: string;
  detail: string;
  current?: boolean;
  mobile?: boolean;
}

function SecurityTab() {
  const [mfa, setMfa] = useState(true);
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [timeout, setTimeoutValue] = useState('30 minutes');
  const [sessions, setSessions] = useState<Session[]>([
    { id: 's1', device: 'Chrome on macOS', detail: 'This device · active now', current: true },
    { id: 's2', device: 'Safari on iPhone', detail: 'Last active 2 days ago', mobile: true },
    { id: 's3', device: 'Edge on Windows', detail: 'Last active 9 days ago' },
  ]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Sign-in & security" />
        <div className="divide-y divide-slate-100">
          <SettingRow title="Two-factor authentication" description="Require a code from your authenticator app when signing in.">
            <Switch checked={mfa} onChange={setMfa} label="Two-factor authentication" />
          </SettingRow>
          <SettingRow title="New sign-in alerts" description="Email me when my account is used on a new device.">
            <Switch checked={loginAlerts} onChange={setLoginAlerts} label="New sign-in alerts" />
          </SettingRow>
          <SettingRow title="Automatic sign-out" description="Sign out after this much inactivity.">
            <select
              value={timeout}
              onChange={(e) => setTimeoutValue(e.target.value)}
              className={cn(inputBase, 'w-36 shrink-0')}
              aria-label="Automatic sign-out"
            >
              {['15 minutes', '30 minutes', '1 hour', '4 hours'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </SettingRow>
          <SettingRow title="Password" description="Password changes are turned off in the demo.">
            <Button variant="secondary" disabled className="shrink-0">
              Change password
            </Button>
          </SettingRow>
        </div>
      </Card>

      <Card>
        <CardHeader title="Active sessions" subtitle="Devices currently signed in to your account" />
        <ul className="divide-y divide-slate-100">
          {sessions.map((s) => {
            const Icon = s.mobile ? Smartphone : Laptop;
            return (
              <li key={s.id} className="flex items-center gap-3 px-5 py-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{s.device}</p>
                  <p className="text-xs text-slate-500">{s.detail}</p>
                </div>
                {s.current ? (
                  <span className="px-3.5 py-2 text-sm font-medium text-emerald-700">Current</span>
                ) : (
                  <Button
                    variant="ghost"
                    onClick={() => setSessions((list) => list.filter((x) => x.id !== s.id))}
                    aria-label={`Sign out ${s.device}`}
                  >
                    <LogOut size={15} /> Sign out
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

export default function Settings() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: TabId = TABS.some((t) => t.id === raw) ? (raw as TabId) : 'profile';
  const setTab = (id: TabId) => setParams(id === 'profile' ? {} : { tab: id }, { replace: true });

  return (
    <>
      <PageHeader title="Settings" description="Your profile, notifications and clinic preferences" />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'profile' && <ProfileTab />}
        {tab === 'notifications' && <NotificationsTab />}
        {tab === 'clinic' && <ClinicTab />}
        {tab === 'security' && <SecurityTab />}
      </div>
    </>
  );
}
