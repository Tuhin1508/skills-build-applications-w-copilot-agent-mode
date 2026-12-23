import { useApi } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type TeamsResponse = {
  teams: Array<{ name: string; members: string[] }>;
};

export default function Teams() {
  const state = useApi<TeamsResponse>('/api/teams');

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      state={state}
      isEmpty={(data) => data.teams.length === 0}
      emptyText="No teams found."
    >
      {(data) => (
        <ul>
          {data.teams.map((team) => <li key={team.name}>{team.name} ({team.members.length} members)</li>)}
        </ul>
      )}
    </CapabilityCard>
  );
}
