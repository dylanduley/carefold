import { useSearchParams } from 'react-router';
import { PageHeader, Tabs } from '../components/ui';
import { useAuth } from '../lib/auth';
import ActivityTab from './home/ActivityTab';
import OverviewTab from './home/OverviewTab';
import ScheduleTab from './home/ScheduleTab';

type TabId = 'overview' | 'schedule' | 'activity';

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'schedule', label: "Today's Schedule" },
  { id: 'activity', label: 'Access Log' },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: TabId = TABS.some((t) => t.id === raw) ? (raw as TabId) : 'overview';

  const setTab = (id: TabId) => setParams(id === 'overview' ? {} : { tab: id }, { replace: true });

  return (
    <>
      <PageHeader title="Home" description={`${greeting()}, ${user?.name.split(' ')[0] ?? 'there'}.`} />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'overview' && <OverviewTab />}
        {tab === 'schedule' && <ScheduleTab />}
        {tab === 'activity' && <ActivityTab />}
      </div>
    </>
  );
}
