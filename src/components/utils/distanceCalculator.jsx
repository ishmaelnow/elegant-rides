/**
 * Calculate distance between two points using Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lng1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lng2 - Longitude of point 2
 * @returns {number} - Distance in kilometers
 */
export function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lng2 - lng1) * Math.PI) / 180;
  
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Filter rides by proximity and driver preferences
 * @param {Array} rides - List of ride requests
 * @param {Object} driverProfile - Driver profile with location and preferences
 * @returns {Array} - Filtered and sorted rides by distance
 */
export function filterRidesByProximityAndPreferences(rides, driverProfile) {
  if (!driverProfile?.current_lat || !driverProfile?.current_lng) {
    return rides;
  }

  const preferredTypes = driverProfile.preferred_ride_types || ["standard", "comfort", "xl"];
  const maxRadius = driverProfile.service_radius_km || 15;

  // Filter and calculate distances
  const ridesWithDistance = rides
    .map(ride => ({
      ...ride,
      distance: calculateDistance(
        driverProfile.current_lat,
        driverProfile.current_lng,
        ride.pickup_lat,
        ride.pickup_lng
      )
    }))
    .filter(ride => 
      ride.distance <= maxRadius && 
      preferredTypes.includes(ride.ride_type)
    )
    .sort((a, b) => a.distance - b.distance);

  return ridesWithDistance;
}