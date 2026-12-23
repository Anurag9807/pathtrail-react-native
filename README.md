# PathTrail
Records your location, draws the path on a map, stores it on the phone (SQLite),
and shows any past day from a calendar.

## Run
- Quick test (Expo Go, app must stay open): `npx expo start`
- Full app with background tracking (Android): `npx expo run:android`

## Files
- `App.js` - screen: calendar, map, buttons
- `src/tracker.js` - GPS start/stop and permissions
- `src/db.js` - local database
- `src/MapPath.js` - map and path drawing
- `src/distance.js` - distance calculation

Map tiles need internet. Saved data works offline.
Before a public release, check the OpenStreetMap tile usage policy or use a paid tile provider.