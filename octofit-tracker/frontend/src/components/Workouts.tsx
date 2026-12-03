import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

// Seeded demo user; auth is out of scope for this exercise.
const demoUserEmail = 'mona@example.com';

type Suggestion = { title: string; reason: string };
const loadSuggestions = () =>
  getJson<{ suggestions: Suggestion[] }>(`/api/workouts/suggestions/${encodeURIComponent(demoUserEmail)}`).then((response) => response.suggestions);

export default function Workouts() {
  return <CapabilityCard
    title="Workout suggestions"
    description={`Recommend workouts from activity patterns for ${demoUserEmail}.`}
    load={loadSuggestions}
    emptyText="No workout suggestions yet."
    renderItem={(suggestion: Suggestion) => `${suggestion.title}: ${suggestion.reason}`}
  />;
}
