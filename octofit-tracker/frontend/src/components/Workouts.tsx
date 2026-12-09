import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Workout = { title: string; reason?: string };
const loadWorkouts = async () => (await getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`)).suggestions;

export default function Workouts() {
  return (
    <CapabilityCard<Workout>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loadItems={loadWorkouts}
      emptyMessage="No workout suggestions yet."
      renderItem={(workout) => workout.reason ? `${workout.title} · ${workout.reason}` : workout.title}
    />
  );
}
