import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members: unknown[] };
const loadTeams = () => getJson<{ teams: Team[] }>('/api/teams').then((response) => response.teams);

export default function Teams() {
  return <CapabilityCard
    title="Teams"
    description="Manage teams and members."
    load={loadTeams}
    emptyText="No teams yet."
    renderItem={(team: Team) => `${team.name} (${team.members.length} members)`}
  />;
}
