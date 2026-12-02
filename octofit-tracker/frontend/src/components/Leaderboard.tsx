import { ApiResource } from './ApiResource.js';
import { useApiData } from '../hooks/useApiData.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

export default function Leaderboard() {
  const { data, error, loading } = useApiData<LeaderboardResponse>('/api/leaderboard');
  const leaderboard = data?.leaderboard ?? [];
  return <section><h2>Leaderboard</h2><p>Compare team point totals.</p><ApiResource loading={loading} error={error} empty={!loading && !error && leaderboard.length === 0} emptyMessage="No leaderboard rankings yet.">
    <ol className="list-group list-group-numbered">{leaderboard.map((entry) => <li className="list-group-item" key={entry.teamName}>
      <strong>{entry.teamName}</strong> — {entry.totalPoints} points (rank {entry.rank})
    </li>)}</ol>
  </ApiResource></section>;
}
