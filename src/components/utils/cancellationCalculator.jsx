/**
 * Calculate cancellation fee for a ride
 * @param {object} ride - The ride object
 * @param {string} cancelledBy - Who is cancelling ('rider' or 'driver')
 * @returns {number} - Cancellation fee in dollars
 */
export function calculateCancellationFee(ride, cancelledBy) {
  // No fee for requested rides (not yet assigned)
  if (ride.status === "requested") {
    return 0;
  }

  const estimatedFare = ride.estimated_fare || 0;

  if (cancelledBy === "rider") {
    // Rider cancellation fees
    if (ride.status === "assigned") {
      // $3 fee if driver assigned but not arriving yet
      return 3;
    }
    if (ride.status === "arriving") {
      // 30% of fare if driver is on the way
      return Math.round(estimatedFare * 0.3 * 100) / 100;
    }
    if (ride.status === "in_progress") {
      // 50% of fare if ride already started
      return Math.round(estimatedFare * 0.5 * 100) / 100;
    }
  } else if (cancelledBy === "driver") {
    // Driver penalty (reduces their earnings)
    if (ride.status === "assigned" || ride.status === "arriving") {
      // $5 penalty for cancelling after accepting
      return 5;
    }
    if (ride.status === "in_progress") {
      // $10 penalty for cancelling after starting
      return 10;
    }
  }

  return 0;
}

/**
 * Get cancellation warning message
 * @param {object} ride - The ride object
 * @param {string} cancelledBy - Who is cancelling
 * @returns {string} - Warning message
 */
export function getCancellationWarning(ride, cancelledBy) {
  const fee = calculateCancellationFee(ride, cancelledBy);
  
  if (fee === 0) {
    return "You can cancel this ride for free.";
  }

  if (cancelledBy === "rider") {
    if (ride.status === "assigned") {
      return `A cancellation fee of $${fee.toFixed(2)} will be charged since a driver has accepted your ride.`;
    }
    if (ride.status === "arriving") {
      return `A cancellation fee of $${fee.toFixed(2)} (30% of fare) will be charged since your driver is on the way.`;
    }
    if (ride.status === "in_progress") {
      return `A cancellation fee of $${fee.toFixed(2)} (50% of fare) will be charged since your ride has started.`;
    }
  } else if (cancelledBy === "driver") {
    return `You will receive a $${fee.toFixed(2)} penalty for cancelling this ride. Only cancel if you have a valid reason.`;
  }

  return "";
}

/**
 * Get driver cancellation reasons
 * @returns {array} - List of cancellation reasons
 */
export function getDriverCancellationReasons() {
  return [
    { id: "rider_no_show", label: "Rider didn't show up" },
    { id: "rider_requested", label: "Rider requested cancellation" },
    { id: "unsafe_location", label: "Unsafe pickup location" },
    { id: "vehicle_issue", label: "Vehicle issue" },
    { id: "emergency", label: "Personal emergency" },
    { id: "other", label: "Other" },
  ];
}

/**
 * Check if driver gets penalty for cancellation reason
 * @param {string} reason - Cancellation reason
 * @returns {boolean} - Whether penalty applies
 */
export function driverPenaltyApplies(reason) {
  // No penalty for valid reasons
  const noPenaltyReasons = ["rider_no_show", "rider_requested", "unsafe_location", "emergency"];
  return !noPenaltyReasons.includes(reason);
}