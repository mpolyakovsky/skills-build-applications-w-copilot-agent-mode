import { ApiResource } from './ApiResource.js';
import { useApiData } from '../hooks/useApiData.js';

type Team = { name: string; mascot: string; members: string[] };
type TeamResponse = { teams: Team[] };

export default function Teams() {
  const { data, error, loading } = useApiData<TeamResponse>('/api/teams');
  const teams = data?.teams ?? [];
  return <section><h2>Teams</h2><p>Manage teams and members.</p><ApiResource loading={loading} error={error} empty={!loading && !error && teams.length === 0} emptyMessage="No teams yet.">
    <ul className="list-group">{teams.map((team) => <li className="list-group-item" key={team.name}>
      <strong>{team.name}</strong> — {team.mascot}; {team.members.length} members
    </li>)}</ul>
  </ApiResource></section>;
}
