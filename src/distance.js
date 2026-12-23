// Total distance in km (haversine), not counting gaps between sessions.
export function totalKm(points) {
  const rad = (d) => (d * Math.PI) / 180;
  return points.reduce((sum, b, i) => {
    const a = points[i - 1];
    if (!a || a.session !== b.session) return sum;
    const h =
      Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
    return sum + 12742 * Math.asin(Math.sqrt(h));
  }, 0);
}