/**
 * Check if current time is during peak hours
 * @returns {number} - Peak hour multiplier (1.0 - 1.3)
 */
function getPeakHourMultiplier() {
  const hour = new Date().getHours();
  const day = new Date().getDay();
  
  // Weekday morning rush (7-9 AM)
  if (day >= 1 && day <= 5 && hour >= 7 && hour < 9) return 1.3;
  
  // Weekday evening rush (5-7 PM)
  if (day >= 1 && day <= 5 && hour >= 17 && hour < 19) return 1.3;
  
  // Weekend nights (Friday/Saturday 10 PM - 2 AM)
  if ((day === 5 || day === 6) && (hour >= 22 || hour < 2)) return 1.2;
  
  // Late night (11 PM - 5 AM)
  if (hour >= 23 || hour < 5) return 1.15;
  
  return 1.0;
}

/**
 * Calculate surge pricing multiplier based on supply, demand, and time
 * @param {number} pendingRides - Number of pending ride requests
 * @param {number} availableDrivers - Number of available drivers
 * @returns {number} - Surge multiplier (1.0 = no surge, 3.0 = 3.0x surge)
 */
export function calculateSurgeMultiplier(pendingRides, availableDrivers) {
  // Avoid division by zero
  if (availableDrivers === 0) {
    return pendingRides > 0 ? 3.0 : 1.0;
  }

  const demandRatio = pendingRides / availableDrivers;
  
  // Base surge from demand/supply
  let baseSurge = 1.0;
  if (demandRatio >= 3.0) baseSurge = 2.5; // Very high demand
  else if (demandRatio >= 2.0) baseSurge = 2.0; // High demand
  else if (demandRatio >= 1.5) baseSurge = 1.8;
  else if (demandRatio >= 1.0) baseSurge = 1.5; // Moderate demand
  else if (demandRatio >= 0.7) baseSurge = 1.3;
  else if (demandRatio >= 0.5) baseSurge = 1.2; // Low surge
  
  // Apply peak hour multiplier
  const peakMultiplier = getPeakHourMultiplier();
  const totalSurge = baseSurge * peakMultiplier;
  
  // Cap at 3.0x
  return Math.min(totalSurge, 3.0);
}

/**
 * Get surge level description
 * @param {number} multiplier - Surge multiplier
 * @returns {string} - Description of surge level
 */
export function getSurgeLevel(multiplier) {
  if (multiplier >= 2.5) return "Very High Demand";
  if (multiplier >= 2.0) return "High Demand";
  if (multiplier >= 1.5) return "Moderate Demand";
  if (multiplier >= 1.2) return "Slight Increase";
  return "Normal";
}

/**
 * Apply surge multiplier to base fare
 * @param {number} baseFare - Base fare amount
 * @param {number} multiplier - Surge multiplier
 * @returns {number} - Final fare with surge applied
 */
export function applySurgeToFare(baseFare, multiplier) {
  return baseFare * multiplier;
}