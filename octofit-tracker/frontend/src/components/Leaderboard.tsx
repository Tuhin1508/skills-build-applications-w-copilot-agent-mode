import { useApi } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardResponse = {
  leaderboard: Array<{ teamName: string; totalPoints: number; rank: number }>;
};

export default function Leaderboard() {
  const state = useApi<LeaderboardResponse>('/api/leaderboard');

  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      state={state}
      isEmpty={(data) => data.leaderboard.length === 0}
      emptyText="No leaderboard rankings found."
    >
      {(data) => (
        <ol>
          {data.leaderboard.map((entry) => (
            <li key={entry.teamName}>{entry.teamName}: {entry.totalPoints}</li>
          ))}
        </ol>
      )}
    </CapabilityCard>
  );
}
