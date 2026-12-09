import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Team = { name: string; members: string[] };
const loadTeams = async () => (await getJson<{ teams: Team[] }>('/api/teams')).teams;

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      loadItems={loadTeams}
      emptyMessage="No teams yet."
      renderItem={(team) => `${team.name} · ${team.members.length} members`}
    />
  );
}
