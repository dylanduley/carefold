import { Mail, MapPin, Phone } from 'lucide-react';
import { Avatar, Card, PageHeader, StatusBadge } from '../components/ui';
import { encounters, labResults, messages, patients, providers } from '../data/mock';
import { formatDate, number } from '../lib/format';

const DAY = 24 * 3600 * 1000;
const monthAgo = new Date(Date.now() - 30 * DAY);

export default function Providers() {
  const rows = providers
    .map((p) => ({
      provider: p,
      panel: patients.filter((x) => x.providerId === p.id && x.status !== 'Inactive').length,
      visits: encounters.filter((e) => e.providerId === p.id && e.start >= monthAgo).length,
      pendingResults: labResults.filter((l) => l.providerId === p.id && !l.reviewed).length,
      openMessages: messages.filter((m) => m.providerId === p.id && m.status !== 'Closed').length,
    }))
    .sort((a, b) => b.panel - a.panel);

  return (
    <>
      <PageHeader title="Providers" description="Clinicians, their patient panels and open work" />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ provider, panel, visits, pendingResults, openMessages }) => (
          <Card key={provider.id} className="flex flex-col p-5">
            <div className="flex items-start gap-3">
              <Avatar name={provider.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">
                  {provider.name}, {provider.credential}
                </p>
                <p className="text-sm text-slate-500">{provider.specialty}</p>
              </div>
              <StatusBadge value={provider.status} />
            </div>

            <div className="mt-4 space-y-1.5 text-sm text-slate-600">
              <p className="flex items-center gap-2 truncate">
                <Mail size={14} className="shrink-0 text-slate-400" /> {provider.email}
              </p>
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-slate-400" /> {provider.phone}
              </p>
              <p className="flex items-center gap-2">
                <MapPin size={14} className="text-slate-400" /> {provider.site} · since {formatDate(provider.joined)}
              </p>
            </div>

            <div className="mt-auto grid grid-cols-4 gap-2 border-t border-slate-100 pt-4 text-center">
              {[
                [panel, 'Patients'],
                [visits, 'Visits (30d)'],
                [pendingResults, 'To review'],
                [openMessages, 'Messages'],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="text-lg font-semibold text-ink">{number(Number(value))}</p>
                  <p className="text-xs text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
