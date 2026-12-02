import { CapabilityCard } from './CapabilityCard.js';
// Seeded demo user; auth is out of scope for this exercise.
const demoUserEmail = 'mona@example.com';

export default function Workouts() {
  return <CapabilityCard
    title="Workout suggestions"
    description={`Recommend workouts from activity patterns for ${demoUserEmail}.`}
    endpoint={`/api/workouts/suggestions/${encodeURIComponent(demoUserEmail)}`}
    collectionKey="suggestions"
    emptyText="No workout suggestions yet."
    renderItem={(suggestion: { title: string; reason: string }) => `${suggestion.title}: ${suggestion.reason}`}
  />;
}
