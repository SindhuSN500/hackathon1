function densityScore({ device_count = 0, checkin_count = 0, report_density = null, capacity = 100 }) {
  const wifi_score = Math.min(1, device_count / Math.max(1, capacity));
  const checkin_score = Math.min(1, checkin_count / Math.max(1, capacity));
  const report_score = report_density === null ? 0 : (report_density === 0 ? 0.2 : report_density === 1 ? 0.6 : 1.0);
  const score = (0.5 * wifi_score + 0.3 * checkin_score + 0.2 * report_score) * 100;
  return Math.round(Math.max(0, Math.min(100, score)));
}
module.exports = { densityScore };
