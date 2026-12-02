import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Entry = { rank: number; teamName: string; totalPoints: number };
const loadLeaderboard = () => getJson<{ leaderboard: Entry[] }>('/api/leaderboard').then((response) => response.leaderboard);

export default function Leaderboard() {
  return <CapabilityCard
    title="Leaderboard"
    description="Compare team point totals."
    load={loadLeaderboard}
    emptyText="No rankings yet."
    renderItem={(entry: Entry) => `${entry.rank}. ${entry.teamName}: ${entry.totalPoints} points`}
  />;
}
