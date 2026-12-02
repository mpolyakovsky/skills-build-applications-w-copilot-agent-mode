import { ApiResource } from './ApiResource.js';
import { useApiData } from '../hooks/useApiData.js';

type Activity = { type: string; minutes: number; points: number; occurredAt?: string };
type ActivityResponse = { activities: Activity[] };

export default function Activities() {
  const { data, error, loading } = useApiData<ActivityResponse>('/api/activities');
  const activities = data?.activities ?? [];
  return <section><h2>Activities</h2><p>Track student activity minutes and points.</p><ApiResource loading={loading} error={error} empty={!loading && !error && activities.length === 0} emptyMessage="No activities yet.">
    <ul className="list-group">{activities.map((activity, index) => <li className="list-group-item" key={`${activity.type}-${activity.occurredAt ?? index}`}>
      {activity.type} — {activity.minutes} minutes, {activity.points} points
    </li>)}</ul>
  </ApiResource></section>;
}
