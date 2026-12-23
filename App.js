import { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import MapPath from './src/MapPath';
import { deleteDay, getDays, getPoints, toDay } from './src/db';
import { totalKm } from './src/distance';
import { isTracking, startTracking, stopTracking } from './src/tracker';

const C = { ink: '#0f172a', grey: '#64748b', blue: '#2563eb', red: '#dc2626', soft: '#f1f5f9' };

const label = (day) =>
  day === toDay() ? 'Today' : new Date(`${day}T00:00:00`).toDateString().slice(0, 10);

// Time spent moving, not counting gaps between sessions
function duration(points) {
  const ms = points.reduce((sum, p, i) => {
    const prev = points[i - 1];
    return prev && prev.session === p.session ? sum + p.time - prev.time : sum;
  }, 0);
  const min = Math.floor(ms / 60000);
  return min < 60 ? `${min}m` : `${Math.floor(min / 60)}h ${min % 60}m`;
}

const Stat = ({ value, name }) => (
  <View style={styles.stat}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.grey}>{name}</Text>
  </View>
);

function Home() {
  const insets = useSafeAreaInsets();
  const [day, setDay] = useState(toDay());
  const [points, setPoints] = useState([]);
  const [tracking, setTracking] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  const reload = useCallback(() => setPoints(getPoints(day)), [day]);

  useEffect(() => { isTracking().then(setTracking); }, []);

  useEffect(() => {
    reload();
    const timer = setInterval(reload, 3000);
    return () => clearInterval(timer);
  }, [reload]);

  async function toggle() {
    try {
      if (tracking) {
        await stopTracking();
        setTracking(false);
      } else {
        setDay(toDay());
        const mode = await startTracking();
        setTracking(true);
        if (mode === 'foreground') Alert.alert('Keep the app open', 'Background tracking is not available right now.');
      }
    } catch (e) {
      Alert.alert('Cannot track', e.message);
    }
  }

  function confirmDelete() {
    Alert.alert('Delete path?', `All points for ${day} will be removed.`, [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteDay(day); reload(); } },
    ]);
  }

  const marked = {};
  if (showCalendar) getDays().forEach((d) => (marked[d] = { marked: true }));
  marked[day] = { ...marked[day], selected: true };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <View style={styles.map}>
        <MapPath points={points} day={day} />

        <Pressable style={[styles.card, styles.top, { top: insets.top + 12 }]} onPress={() => setShowCalendar(true)}>
          <View>
            <Text style={styles.title}>{label(day)}</Text>
            <Text style={styles.grey}>{tracking ? 'Recording your path' : day}</Text>
          </View>
          <Text style={styles.chip}>Calendar</Text>
        </Pressable>
      </View>

      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.row}>
          <Stat value={totalKm(points).toFixed(2)} name="km" />
          <Stat value={duration(points)} name="time" />
          <Stat value={points.length} name="points" />
        </View>

        <Pressable
          style={({ pressed }) => [styles.button, tracking && { backgroundColor: C.red }, pressed && { opacity: 0.85 }]}
          onPress={toggle}>
          <Text style={styles.buttonText}>{tracking ? 'Stop tracking' : 'Start tracking'}</Text>
        </Pressable>

        {points.length > 0 && !tracking && (
          <Pressable onPress={confirmDelete}>
            <Text style={styles.delete}>Delete this day</Text>
          </Pressable>
        )}
      </View>

      <Modal visible={showCalendar} transparent animationType="fade" onRequestClose={() => setShowCalendar(false)}>
        <Pressable style={styles.backdrop} onPress={() => setShowCalendar(false)}>
          <View style={styles.card}>
            <Calendar
              current={day}
              maxDate={toDay()}
              markedDates={marked}
              theme={{ selectedDayBackgroundColor: C.blue, todayTextColor: C.blue, arrowColor: C.blue, dotColor: C.blue }}
              onDayPress={(d) => { setDay(d.dateString); setShowCalendar(false); }}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Home />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  map: { flex: 1 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 16, elevation: 6,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: C.ink },
  grey: { color: C.grey, fontSize: 13 },
  chip: { color: C.blue, backgroundColor: '#eff6ff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, fontWeight: '600', overflow: 'hidden' },
  sheet: { marginTop: -24, backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 16, elevation: 12 },
  row: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: C.soft, borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '700', color: C.ink },
  button: { backgroundColor: C.blue, paddingVertical: 18, borderRadius: 18, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  delete: { color: C.red, textAlign: 'center', fontWeight: '600' },
  backdrop: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(15,23,42,0.5)' },
});