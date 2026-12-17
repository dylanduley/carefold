import { useState } from 'react';
import { Link } from 'react-router';
import { Card, EmptyState, PageHeader, Select, StatusBadge, TableScroll, Tabs, td, th } from '../components/ui';
import { MESSAGE_STATUSES, messages, patientName, PRIORITIES, providerName, type MessageStatus } from '../data/mock';
import { timeAgo } from '../lib/format';

type Filter = 'All' | MessageStatus;

export default function Inbox() {
  const [status, setStatus] = useState<Filter>('All');
  const [priority, setPriority] = useState('All');

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: 'All', label: 'All', count: messages.length },
    ...MESSAGE_STATUSES.map((s) => ({ id: s, label: s, count: messages.filter((m) => m.status === s).length })),
  ];

  const rows = messages.filter(
    (m) => (status === 'All' || m.status === status) && (priority === 'All' || m.priority === priority),
  );

  return (
    <>
      <PageHeader title="Inbox" description="Patient messages, refill requests and forms" />
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-3">
          <Tabs tabs={tabs} value={status} onChange={setStatus} />
          <div className="pb-2">
            <Select label="Priority" value={priority} onChange={setPriority} options={['All', ...PRIORITIES]} />
          </div>
        </div>
        {rows.length === 0 ? (
          <EmptyState title="No messages here" description="Nothing in this queue." />
        ) : (
          <TableScroll>
            <table className="w-full min-w-[1100px] table-fixed">
              <colgroup>
                <col className="w-[96px]" />
                <col />
                <col className="w-[216px]" />
                <col className="w-[96px]" />
                <col className="w-[152px]" />
                <col className="w-[188px]" />
                <col className="w-[96px]" />
              </colgroup>
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className={th}>Message</th>
                  <th className={th}>Subject</th>
                  <th className={th}>Patient</th>
                  <th className={th}>Priority</th>
                  <th className={th}>Status</th>
                  <th className={th}>Assigned to</th>
                  <th className={th}>Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className={`${td} font-medium text-ink`}>{m.id}</td>
                    <td className={td}>
                      <p className="truncate font-medium text-ink" title={m.subject}>
                        {m.subject}
                      </p>
                      <p className="truncate text-xs text-slate-500">{m.category}</p>
                    </td>
                    <td className={`${td} truncate`}>
                      <Link to={`/patients/${m.patientId}`} className="hover:text-brand-700 hover:underline">
                        {patientName(m.patientId)}
                      </Link>
                    </td>
                    <td className={td}>
                      <StatusBadge value={m.priority} />
                    </td>
                    <td className={td}>
                      <StatusBadge value={m.status} />
                    </td>
                    <td className={`${td} truncate`}>{providerName(m.providerId)}</td>
                    <td className={td}>{timeAgo(m.created)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
      </Card>
    </>
  );
}
