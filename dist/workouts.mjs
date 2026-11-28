const key = 'workout-planning-agent:workouts:v1';

export function readWorkouts(storage = localStorage) {
  const saved = storage.getItem(key);
  return saved ? JSON.parse(saved) : {};
}

export function saveWorkout(workout, storage = localStorage) {
  const clients = readWorkouts(storage);
  const records = clients[workout.clientId] ?? [];
  if (records.some(record => record.id === workout.id)) return;
  clients[workout.clientId] = [...records, workout];
  storage.setItem(key, JSON.stringify(clients));
}
