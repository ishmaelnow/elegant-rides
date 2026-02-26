import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Get all scheduled rides
    const scheduledRides = await base44.asServiceRole.entities.Ride.filter({
      status: 'scheduled'
    });

    const now = new Date();
    const activatedRides = [];
    
    // Check each scheduled ride
    for (const ride of scheduledRides) {
      const scheduledTime = new Date(ride.scheduled_time);
      const timeDiff = scheduledTime - now;
      
      // Activate rides that are within 15 minutes of scheduled time
      if (timeDiff <= 15 * 60 * 1000 && timeDiff >= 0) {
        // Update ride to requested status
        await base44.asServiceRole.entities.Ride.update(ride.id, {
          status: 'requested'
        });

        // Trigger AI matching
        try {
          await base44.asServiceRole.functions.invoke('matchRideAI', { 
            ride_id: ride.id 
          });
        } catch (error) {
          console.log('AI matching failed for ride:', ride.id);
        }

        // Send notification to rider
        await base44.asServiceRole.entities.Notification.create({
          user_email: ride.rider_email,
          title: 'Scheduled Ride Activated',
          message: `Your scheduled ride to ${ride.destination_address} is now being matched with drivers`,
          type: 'ride_update',
          ride_id: ride.id
        });

        activatedRides.push({
          ride_id: ride.id,
          scheduled_time: ride.scheduled_time,
          destination: ride.destination_address
        });
      }
    }

    return Response.json({
      success: true,
      activated_count: activatedRides.length,
      activated_rides: activatedRides,
      checked_rides: scheduledRides.length
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});