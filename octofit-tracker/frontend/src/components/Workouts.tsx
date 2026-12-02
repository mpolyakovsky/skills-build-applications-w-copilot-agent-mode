import { ApiResource } from './ApiResource.js';
import { useApiData } from '../hooks/useApiData.js';

type WorkoutSuggestion = { title: string; focus: string; minutes: number; difficulty: string; reason: string };
type WorkoutResponse = { suggestions: WorkoutSuggestion[] };

export default function Workouts() {
  const email = 'mona@example.com';
  const { data, error, loading } = useApiData<WorkoutResponse>(`/api/workouts/suggestions/${encodeURIComponent(email)}`);
  const suggestions = data?.suggestions ?? [];
  return <section><h2>Workout suggestions</h2><p>Recommendations based on recent activity and fitness goals.</p><ApiResource loading={loading} error={error} empty={!loading && !error && suggestions.length === 0} emptyMessage="No workout suggestions yet.">
    <ul className="list-group">{suggestions.map((workout) => <li className="list-group-item" key={workout.title}>
      <strong>{workout.title}</strong> — {workout.focus}, {workout.minutes} minutes ({workout.difficulty}). {workout.reason}
    </li>)}</ul>
  </ApiResource></section>;
}
