// Start / stop location tracking.
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { newSession, savePoint } from './db';

const TASK = 'pathtrail-location';
let watcher = null; // used only when background tracking is not available

const OPTIONS = {
  accuracy: Location.Accuracy.High,
  timeInterval: 5000,   // ms
  distanceInterval: 10, // meters
};

// Must be defined outside React components
TaskManager.defineTask(TASK, ({ data, error }) => {
  if (!error) data.locations.forEach(savePoint);
});

export async function isTracking() {
  try {
    return await Location.hasStartedLocationUpdatesAsync(TASK);
  } catch {
    return false;
  }
}

// Returns 'background' or 'foreground'
export async function startTracking() {
  const fg = await Location.requestForegroundPermissionsAsync();
  if (!fg.granted) throw new Error('Location permission is required.');
  newSession();

  try {
    const bg = await Location.requestBackgroundPermissionsAsync();
    if (!bg.granted) throw new Error('no background permission');
    await Location.startLocationUpdatesAsync(TASK, {
      ...OPTIONS,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: 'PathTrail',
        notificationBody: 'Recording your path',
      },
    });
    return 'background';
  } catch {
    // Expo Go or permission denied: track only while the app is open
    watcher = await Location.watchPositionAsync(OPTIONS, savePoint);
    return 'foreground';
  }
}

export async function stopTracking() {
  watcher?.remove();
  watcher = null;
  if (await isTracking()) await Location.stopLocationUpdatesAsync(TASK);
}