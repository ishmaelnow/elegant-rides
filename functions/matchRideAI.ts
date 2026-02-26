import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Haversine formula for distance calculation
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// AI-based scoring algorithm
function calculateMatchScore(driver, ride, riderPreferences) {
  let score = 100;
  
  // Distance factor (most important - 40 points)
  const distance = calculateDistance(
    driver.current_lat, driver.current_lng,
    ride.pickup_lat, ride.pickup_lng
  );
  const distanceScore = Math.max(0, 40 - (distance * 4));
  score += distanceScore;
  
  // Rating factor (25 points)
  const ratingScore = ((driver.rating || 4.5) - 3) * 12.5;
  score += ratingScore;
  
  // Vehicle type match (15 points)
  if (driver.vehicle_type === ride.ride_type) {
    score += 15;
  } else if (
    (ride.ride_type === 'economy' && ['comfort', 'premium'].includes(driver.vehicle_type)) ||
    (ride.ride_type === 'comfort' && driver.vehicle_type === 'premium')
  ) {
    score += 8;
  }
  
  // Experience factor (10 points)
  const experienceScore = Math.min(10, (driver.total_rides || 0) / 10);
  score += experienceScore;
  
  // Rider preferences match (10 points)
  if (riderPreferences) {
    let preferenceScore = 0;
    // Temperature, music, conversation preferences could be matched here
    score += preferenceScore;
  }
  
  // Acceptance rate bonus (if available)
  if (driver.acceptance_rate && driver.acceptance_rate > 80) {
    score += 5;
  }
  
  return Math.min(100, Math.max(0, score));
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { ride_id } = await req.json();

    if (!ride_id) {
      return Response.json({ error: 'ride_id is required' }, { status: 400 });
    }

    // Get the ride details
    const rides = await base44.asServiceRole.entities.Ride.filter({ id: ride_id });
    const ride = rides[0];

    if (!ride) {
      return Response.json({ error: 'Ride not found' }, { status: 404 });
    }

    // Get rider preferences
    const riderProfiles = await base44.asServiceRole.entities.RiderProfile.filter({ 
      email: ride.rider_email 
    });
    const riderPreferences = riderProfiles[0];

    // Get all available drivers
    const availableDrivers = await base44.asServiceRole.entities.DriverProfile.filter({ 
      is_available: true 
    });

    // Filter drivers within service radius and preferred ride types
    const eligibleDrivers = availableDrivers.filter(driver => {
      if (!driver.current_lat || !driver.current_lng) return false;
      
      const distance = calculateDistance(
        driver.current_lat, driver.current_lng,
        ride.pickup_lat, ride.pickup_lng
      );
      
      const withinRadius = distance <= (driver.service_radius_km || 15);
      const acceptsRideType = (driver.preferred_ride_types || []).includes(ride.ride_type);
      
      return withinRadius && acceptsRideType;
    });

    if (eligibleDrivers.length === 0) {
      return Response.json({ 
        success: false, 
        message: 'No available drivers found',
        searched: availableDrivers.length 
      });
    }

    // Calculate match scores for all eligible drivers
    const scoredDrivers = eligibleDrivers.map(driver => ({
      driver,
      score: calculateMatchScore(driver, ride, riderPreferences),
      distance: calculateDistance(
        driver.current_lat, driver.current_lng,
        ride.pickup_lat, ride.pickup_lng
      )
    }));

    // Sort by score (highest first)
    scoredDrivers.sort((a, b) => b.score - a.score);

    // Return top 5 matches
    const topMatches = scoredDrivers.slice(0, 5).map(match => ({
      driver_id: match.driver.id,
      driver_name: match.driver.name,
      driver_email: match.driver.email,
      rating: match.driver.rating,
      vehicle_type: match.driver.vehicle_type,
      distance_km: parseFloat(match.distance.toFixed(2)),
      match_score: parseFloat(match.score.toFixed(1)),
      total_rides: match.driver.total_rides
    }));

    // Auto-assign to best match if score > 75
    if (topMatches[0]?.match_score > 75) {
      const bestMatch = topMatches[0];
      
      await base44.asServiceRole.entities.Ride.update(ride_id, {
        driver_email: bestMatch.driver_email,
        driver_name: bestMatch.driver_name,
        status: 'assigned'
      });

      await base44.asServiceRole.entities.Notification.create({
        user_email: bestMatch.driver_email,
        title: 'New Ride Assigned!',
        message: `You've been matched with a ride to ${ride.destination_address}`,
        type: 'ride_update',
        ride_id: ride_id
      });

      await base44.asServiceRole.entities.Notification.create({
        user_email: ride.rider_email,
        title: 'Driver Found!',
        message: `${bestMatch.driver_name} is on their way`,
        type: 'ride_update',
        ride_id: ride_id
      });

      return Response.json({
        success: true,
        assigned: true,
        driver: topMatches[0],
        all_matches: topMatches
      });
    }

    return Response.json({
      success: true,
      assigned: false,
      top_matches: topMatches,
      message: 'Manual selection recommended - no perfect match found'
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});