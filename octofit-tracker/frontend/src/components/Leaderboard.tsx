import { CapabilityCard } from './CapabilityCard.js';
export default function Leaderboard() {
  return <CapabilityCard
    title="Leaderboard"
    description="Compare team point totals."
    endpoint="/api/leaderboard"
    collectionKey="leaderboard"
    emptyText="No rankings yet."
    renderItem={(entry: { rank: number; teamName: string; totalPoints: number }) => `${entry.rank}. ${entry.teamName}: ${entry.totalPoints} points`}
  />;
}
