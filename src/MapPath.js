// Full screen map with the path. Leaflet + OpenStreetMap, no API key.
import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

const HTML = `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html,body,#map{height:100%;margin:0;background:#e8edf3}
  .leaflet-tile-pane{filter:saturate(.65) brightness(1.03)}
  .leaflet-bottom{margin-bottom:28px}
</style></head><body><div id="map"></div>
<script>
  var map = L.map('map', { zoomControl: false }).setView([22.9, 79], 4);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    { attribution: '&copy; OpenStreetMap' }).addTo(map);
  var layer = L.layerGroup().addTo(map);
  function dot(p, color) {
    L.circleMarker(p, { radius: 8, color: '#fff', weight: 3, fillColor: color, fillOpacity: 1 }).addTo(layer);
  }
  function draw(lines, fit) {
    layer.clearLayers();
    lines.forEach(function (l) {
      L.polyline(l, { color: '#fff', weight: 10 }).addTo(layer);
      L.polyline(l, { color: '#2563eb', weight: 6 }).addTo(layer);
    });
    var all = [].concat.apply([], lines);
    if (!all.length) return;
    dot(all[0], '#16a34a');
    dot(all[all.length - 1], '#dc2626');
    if (fit) map.fitBounds(all, { paddingTopLeft: [40, 130], paddingBottomRight: [40, 60], maxZoom: 17 });
  }
</script></body></html>`;

export default function MapPath({ points, day }) {
  const web = useRef(null);
  const fitted = useRef('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const sessions = {};
    points.forEach((p) => (sessions[p.session] ??= []).push([p.lat, p.lng]));
    const fit = fitted.current !== day;
    if (points.length) fitted.current = day;
    web.current.injectJavaScript(`draw(${JSON.stringify(Object.values(sessions))}, ${fit}); true;`);
  }, [points, day, ready]);

  return (
    <WebView
      ref={web}
      style={StyleSheet.absoluteFill}
      originWhitelist={['*']}
      source={{ html: HTML, baseUrl: 'https://pathtrail.app' }}
      onLoadEnd={() => setReady(true)}
    />
  );
}