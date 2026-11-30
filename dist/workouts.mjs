const key = 'workout-planning-agent:workouts:v1';

// Cloud storage (Supabase). The publishable key is designed to be public;
// access is limited by row level security on the workouts table.
const supabaseUrl = 'https://cvvklhpspieqlvnjzpij.supabase.co';
const supabaseKey = 'sb_publishable_35J4wG4WCjmCA-mZ10NTZQ_0clGnJ_N';
const endpoint = `${supabaseUrl}/rest/v1/workouts`;
const headers = { apikey: supabaseKey, 'Content-Type': 'application/json' };

// Local copy, so the page renders instantly and still works offline.
export function readWorkouts(storage = localStorage) {
  const saved = storage.getItem(key);
  return saved ? JSON.parse(saved) : {};
}

function addLocal(clients, workout) {
  const records = clients[workout.clientId] ?? [];
  if (records.some(record => record.id === workout.id)) return false;
  clients[workout.clientId] = [...records, workout];
  return true;
}

export function saveWorkout(workout, storage = localStorage) {
  const clients = readWorkouts(storage);
  if (!addLocal(clients, workout)) return;
  storage.setItem(key, JSON.stringify(clients));
  return pushWorkout(workout);
}

// Sends one workout to Supabase. Resolves true when saved to the cloud.
export async function pushWorkout(workout) {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify({ id: workout.id, client_id: workout.clientId, data: workout })
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Pulls every saved workout from Supabase into the local copy, and uploads any
// local workouts the cloud doesn't have yet. Resolves true if anything changed.
export async function syncWorkouts(storage = localStorage) {
  const response = await fetch(`${endpoint}?select=data&order=created_at.asc`, { headers });
  if (!response.ok) throw new Error(`Supabase returned ${response.status}`);
  const rows = await response.json();
  const cloudIds = new Set(rows.map(row => row.data.id));
  const clients = readWorkouts(storage);
  let changed = false;
  for (const row of rows) changed = addLocal(clients, row.data) || changed;
  if (changed) storage.setItem(key, JSON.stringify(clients));
  const missing = Object.values(clients).flat().filter(workout => !cloudIds.has(workout.id));
  await Promise.all(missing.map(pushWorkout));
  return changed;
}
