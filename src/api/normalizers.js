// Converts camelCase backend ride objects to the snake_case shape
// expected by legacy components (ActiveRideCard, RideRequestCard, etc.)
export function normalizeRide(ride) {
  if (!ride) return null;
  return {
    ...ride,
    pickup_address: ride.pickup?.address ?? ride.pickup_address,
    pickup_lat: ride.pickup?.lat ?? ride.pickup_lat,
    pickup_lng: ride.pickup?.lng ?? ride.pickup_lng,
    destination_address: ride.destination?.address ?? ride.destination_address,
    destination_lat: ride.destination?.lat ?? ride.destination_lat,
    destination_lng: ride.destination?.lng ?? ride.destination_lng,
    rider_name: ride.riderName ?? ride.rider_name,
    driver_name: ride.driverName ?? ride.driver_name,
    rider_email: ride.riderEmail ?? ride.rider_email,
    driver_email: ride.driverEmail ?? ride.driver_email,
    estimated_fare: ride.estimatedFare ?? ride.estimated_fare,
    final_fare: ride.finalFare ?? ride.final_fare,
    distance_km: ride.distanceKm ?? ride.distance_km,
    duration_min: ride.durationMin ?? ride.duration_min,
    ride_type: ride.rideType ?? ride.ride_type,
    created_date: ride.createdAt ?? ride.created_at ?? ride.created_date,
    scheduled_time: ride.scheduledTime ?? ride.scheduled_time,
    payment_method: ride.paymentMethod ?? ride.payment_method,
    cancellation_fee: ride.cancellationFee ?? ride.cancellation_fee ?? 0,
    cancelled_by: ride.cancelledBy ?? ride.cancelled_by,
    cancellation_reason: ride.cancellationReason ?? ride.cancellation_reason,
    driver_rating: ride.driverRating ?? ride.driver_rating,
    payment_tip_amount: ride.tip ?? ride.payment_tip_amount ?? 0,
    rider_rating: ride.riderRating ?? ride.rider_rating ?? ride.rating ?? null,
    rider_feedback: ride.riderFeedback ?? ride.rider_feedback ?? ride.feedback ?? null,
  };
}

// Converts camelCase driver profile to the snake_case shape used by components
export function normalizeDriverProfile(profile) {
  if (!profile) return null;
  return {
    ...profile,
    is_available: profile.isAvailable ?? profile.is_available ?? false,
    current_lat: profile.currentLat ?? profile.current_lat,
    current_lng: profile.currentLng ?? profile.current_lng,
    alert_settings: profile.alertSettings ?? profile.alert_settings ?? {},
    bank_account: profile.bankAccount ?? profile.bank_account,
    preferred_navigation_app: profile.preferredNavApp ?? profile.preferred_navigation_app ?? "google",
    total_rides: profile.totalRides ?? profile.total_rides ?? 0,
    full_name: profile.fullName ?? profile.full_name,
    vehicle_type: profile.vehicleType ?? profile.vehicle_type,
    vehicle_make: profile.vehicleMake ?? profile.vehicle_make,
    vehicle_model: profile.vehicleModel ?? profile.vehicle_model,
    vehicle_year: profile.vehicleYear ?? profile.vehicle_year,
    license_plate: profile.licensePlate ?? profile.license_plate,
  };
}
