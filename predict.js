function predict15min(timeseries, current_people_count, capacity) {
  if (!timeseries || timeseries.length < 3) {
    return {
      predicted_density_score: Math.round(Math.min(100, (current_people_count / Math.max(1, capacity)) * 100)),
      predicted_people: current_people_count
    };
  }
  const n = timeseries.length;
  const xs = Array.from({ length: n }, (_, i) => i);
  const ys = timeseries;
  const meanX = (n - 1) / 2;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - meanX) * (ys[i] - meanY);
    den += (xs[i] - meanX) * (xs[i] - meanX);
  }
  const slope = den === 0 ? 0 : num / den;
  const avgRecent = ys.slice(-5).reduce((a, b) => a + b, 0) / Math.min(5, ys.length);
  const predicted_rate_per_min = Math.max(0, avgRecent + slope * 15);
  const predicted_arrivals = predicted_rate_per_min * 15;
  const predicted_people = current_people_count + predicted_arrivals;
  const predicted_density_score = Math.round(Math.min(100, (predicted_people / Math.max(1, capacity)) * 100));
  return { predicted_density_score, predicted_people };
}
module.exports = { predict15min };
