const TIER_THRESHOLDS = {
  platinum: 3000,
  gold: 1500,
  silver: 500,
};

/**
 * Calculates points earned for a ride and the new cumulative total.
 * Matches the logic in Home.jsx bookRide mutation exactly.
 *
 * @param {number} currentPoints - Current loyalty points (may be undefined/null)
 * @param {number} fare - Estimated fare in dollars
 * @returns {{ pointsEarned: number, newPoints: number }}
 */
export function calculateLoyaltyPoints(currentPoints, fare) {
  const pointsEarned = Math.floor(fare);
  const newPoints = (currentPoints || 0) + pointsEarned;
  return { pointsEarned, newPoints };
}

/**
 * Derives the loyalty tier from a cumulative points total.
 * Falls back to currentTier (or "bronze") when below the silver threshold,
 * matching the original behavior where the tier is never demoted.
 *
 * @param {number} newPoints - New cumulative loyalty points
 * @param {string} [currentTier="bronze"] - Existing tier before this ride
 * @returns {string} New tier name
 */
export function calculateLoyaltyTier(newPoints, currentTier = "bronze") {
  if (newPoints >= TIER_THRESHOLDS.platinum) return "platinum";
  if (newPoints >= TIER_THRESHOLDS.gold) return "gold";
  if (newPoints >= TIER_THRESHOLDS.silver) return "silver";
  return currentTier;
}
