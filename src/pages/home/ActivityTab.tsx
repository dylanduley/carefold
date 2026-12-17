import { useState } from 'react';
import { Link } from 'react-router';
import { Card, StatusBadge, TableScroll, Tabs, td, th } from '../../components/ui';
import { accessLog, patientName, type Severity } from '../../data/mock';
import { formatDateTime } from '../../lib/format';

type Filter = 'All' | Severity;

export default function ActivityTab() {
  const [filter, setFilter] = useState<Filter>('All');

  const count = (s: Severity) => accessLog.filter((e) => e.severity === s).length;
  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: 'All', label: 'All events', count: accessLog.length },
    { id: 'Info', label: 'Info', count: count('Info') },
    { id: 'Warning', label: 'Warning', count: count('Warning') },
    { id: 'Critical', label: 'Critical', count: count('Critical') },
  ];

  const rows = filter === 'All' ? accessLog : accessLog.filter((e) => e.severity === filter);

  return (
    <Card>
      <div className="px-5 pt-3">
        <Tabs tabs={tabs} value={filter} onChange={setFilter} />
      </div>
      <TableScroll>
        <table className="w-full min-w-[1350px] table-fixed">
          <colgroup>
            <col className="w-[148px]" />
            <col className="w-[252px]" />
            <col />
            <col className="w-[216px]" />
            <col className="w-[140px]" />
            <col className="w-[200px]" />
            <col className="w-[104px]" />
          </colgroup>
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className={th}>Time</th>
              <th className={th}>User</th>
              <th className={th}>Event</th>
              <th className={th}>Patient</th>
              <th className={th}>IP address</th>
              <th className={th}>Location</th>
              <th className={th}>Severity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50">
                <td className={td}>{formatDateTime(e.time)}</td>
                <td className={`${td} truncate`} title={e.user}>
                  {e.user}
                </td>
                <td className={`${td} truncate font-medium text-ink`} title={e.action}>
                  {e.action}
                </td>
                <td className={`${td} truncate`}>
                  {e.patientId ? (
                    <Link to={`/patients/${e.patientId}`} className="hover:text-brand-700 hover:underline">
                      {patientName(e.patientId)}
                    </Link>
                  ) : (
                    '—'
                  )}
                </td>
                <td className={`${td} font-mono text-xs`}>{e.ip}</td>
                <td className={`${td} truncate`}>{e.location}</td>
                <td className={td}>
                  <StatusBadge value={e.severity} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
    </Card>
  );
}
