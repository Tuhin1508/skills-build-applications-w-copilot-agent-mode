import { useApi } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type ActivitiesResponse = {
  activities: Array<{ type: string; minutes: number; points: number }>;
};

export default function Activities() {
  const state = useApi<ActivitiesResponse>('/api/activities');

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      state={state}
      isEmpty={(data) => data.activities.length === 0}
      emptyText="No activities found."
    >
      {(data) => (
        <ul>
          {data.activities.map((activity, index) => (
            <li key={`${activity.type}-${index}`}>{activity.type} — {activity.minutes} minutes ({activity.points} points)</li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
