/** Display-only suitability score for UI — does not alter ML predictions. */
export function getSuitabilityScore(result) {
  const clusterBase = { 1: 74, 2: 94, 3: 84 };
  let score = clusterBase[result?.cluster_id] ?? 82;

  const ph = parseFloat(result?.ph);
  if (!isNaN(ph) && ph >= 5.5 && ph <= 7.5) score += 2;

  const humidity = parseFloat(result?.kelembaban);
  if (!isNaN(humidity) && humidity >= 40 && humidity <= 90) score += 1;

  return Math.min(98, Math.max(60, score));
}
