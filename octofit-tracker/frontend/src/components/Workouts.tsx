import { useApi } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutsResponse = {
  suggestions: Array<{ title: string; reason: string }>;
};

export default function Workouts() {
  const state = useApi<WorkoutsResponse>('/api/workouts/suggestions/mona%40example.com');

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      state={state}
      isEmpty={(data) => data.suggestions.length === 0}
      emptyText="No workout suggestions found."
    >
      {(data) => (
        <ul>
          {data.suggestions.map((suggestion) => (
            <li key={suggestion.title}>{suggestion.title}: {suggestion.reason}</li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
