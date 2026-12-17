import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import {
  Avatar,
  Card,
  EmptyState,
  PageHeader,
  Pagination,
  SearchField,
  Select,
  StatusBadge,
  TableScroll,
  td,
  th,
} from '../components/ui';
import {
  ageOn,
  appointments,
  conditions,
  encounters,
  PATIENT_STATUSES,
  patients,
  providerName,
} from '../data/mock';
import { formatDate } from '../lib/format';

const PAGE_SIZE = 15;
const now = new Date();

const lastVisit = new Map<string, Date>();
for (const e of encounters) if (!lastVisit.has(e.patientId)) lastVisit.set(e.patientId, e.start);

const nextAppointment = new Map<string, Date>();
for (const a of appointments) if (a.start > now && !nextAppointment.has(a.patientId)) nextAppointment.set(a.patientId, a.start);

const activeConditionCount = (id: string) =>
  conditions.filter((c) => c.patientId === id && c.chronic && !c.stop).length;

export default function Patients() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const q = params.get('q') ?? '';
  const status = params.get('status') ?? 'All';
  const [page, setPage] = useState(0);

  useEffect(() => setPage(0), [q, status]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'All') next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return patients
      .filter((p) => {
        if (status !== 'All' && p.status !== status) return false;
        if (!needle) return true;
        return (
          `${p.firstName} ${p.lastName}`.toLowerCase().includes(needle) ||
          p.email.includes(needle) ||
          p.mrn.includes(needle) ||
          p.id.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => a.lastName.localeCompare(b.lastName));
  }, [q, status]);

  const visible = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <>
      <PageHeader title="Patients" description={`${patients.length} patients across three clinic sites`} />

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <SearchField
            value={q}
            onChange={(v) => update('q', v)}
            placeholder="Search by name, email or MRN"
            className="w-full flex-1 sm:w-auto sm:min-w-64"
          />
          <Select
            label="Status"
            value={status}
            onChange={(v) => update('status', v)}
            options={['All', ...PATIENT_STATUSES]}
          />
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No patients match" description="Try a different name, email or MRN." />
        ) : (
          <TableScroll>
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className={th}>Patient</th>
                  <th className={th}>MRN</th>
                  <th className={th}>Age / Sex</th>
                  <th className={th}>Primary care</th>
                  <th className={`${th} text-right`}>Chronic conditions</th>
                  <th className={th}>Last visit</th>
                  <th className={th}>Next appointment</th>
                  <th className={th}>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((p) => {
                  const name = `${p.firstName} ${p.lastName}`;
                  const last = lastVisit.get(p.id);
                  const next = nextAppointment.get(p.id);
                  return (
                    <tr
                      key={p.id}
                      onClick={() => navigate(`/patients/${p.id}`)}
                      className="cursor-pointer hover:bg-slate-50"
                    >
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          <Avatar name={name} size="sm" />
                          <div>
                            <Link
                              to={`/patients/${p.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="font-medium text-ink hover:text-brand-700 hover:underline"
                            >
                              {name}
                            </Link>
                            <p className="text-xs text-slate-500">{p.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className={`${td} font-mono text-xs`}>{p.mrn}</td>
                      <td className={td}>
                        {ageOn(p.birthDate)} · {p.sex[0]}
                      </td>
                      <td className={td}>{providerName(p.providerId)}</td>
                      <td className={`${td} text-right`}>{activeConditionCount(p.id) || '—'}</td>
                      <td className={td}>{last ? formatDate(last) : '—'}</td>
                      <td className={td}>{next ? formatDate(next) : '—'}</td>
                      <td className={td}>
                        <StatusBadge value={p.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableScroll>
        )}
        <Pagination page={page} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
      </Card>
    </>
  );
}
