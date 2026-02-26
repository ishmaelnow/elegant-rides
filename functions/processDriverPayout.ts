import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { driver_email, period_type = 'weekly' } = await req.json();

    if (!driver_email) {
      return Response.json({ error: 'driver_email is required' }, { status: 400 });
    }

    // Get driver profile
    const driverProfiles = await base44.asServiceRole.entities.DriverProfile.filter({ 
      email: driver_email 
    });
    const driver = driverProfiles[0];

    if (!driver) {
      return Response.json({ error: 'Driver not found' }, { status: 404 });
    }

    // Calculate period dates
    const now = new Date();
    let periodStart, periodEnd;

    if (period_type === 'weekly') {
      // Last week (Monday to Sunday)
      periodEnd = new Date(now);
      periodEnd.setDate(now.getDate() - now.getDay()); // Last Sunday
      periodEnd.setHours(23, 59, 59, 999);
      
      periodStart = new Date(periodEnd);
      periodStart.setDate(periodEnd.getDate() - 6); // Monday
      periodStart.setHours(0, 0, 0, 0);
    } else if (period_type === 'biweekly') {
      // Last 2 weeks
      periodEnd = new Date(now);
      periodEnd.setDate(now.getDate() - now.getDay());
      periodEnd.setHours(23, 59, 59, 999);
      
      periodStart = new Date(periodEnd);
      periodStart.setDate(periodEnd.getDate() - 13);
      periodStart.setHours(0, 0, 0, 0);
    } else {
      // Last month
      periodEnd = new Date(now.getFullYear(), now.getMonth(), 0);
      periodEnd.setHours(23, 59, 59, 999);
      periodStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      periodStart.setHours(0, 0, 0, 0);
    }

    // Get all rides in period
    const rides = await base44.asServiceRole.entities.Ride.filter({
      driver_email: driver_email
    });

    const periodRides = rides.filter(ride => {
      const rideDate = new Date(ride.created_date);
      return rideDate >= periodStart && rideDate <= periodEnd;
    });

    // Calculate earnings
    const completedRides = periodRides.filter(r => r.status === 'completed');
    
    let totalEarnings = 0;
    let totalTips = 0;
    let totalCancellationFees = 0;
    let bonusEarnings = 0;

    completedRides.forEach(ride => {
      const fare = ride.final_fare || ride.estimated_fare || 0;
      totalEarnings += fare;
      totalTips += ride.payment_tip_amount || 0;

      // Calculate surge bonus
      const surgeMatch = ride.notes?.match(/Surge ([\d.]+)x/);
      if (surgeMatch) {
        const surgeMult = parseFloat(surgeMatch[1]);
        if (surgeMult > 1.0) {
          const baseFare = fare / surgeMult;
          bonusEarnings += (fare - baseFare);
        }
      }
    });

    // Calculate deductions (penalties from driver cancellations)
    periodRides.forEach(ride => {
      if (ride.cancelled_by === driver_email && ride.cancellation_fee > 0) {
        totalCancellationFees += ride.cancellation_fee;
      }
    });

    // Platform fee (20%)
    const platformFee = totalEarnings * 0.20;
    
    // Net payout calculation
    const netPayout = totalEarnings + totalTips - platformFee - totalCancellationFees + bonusEarnings;

    if (netPayout <= 0) {
      return Response.json({
        success: false,
        message: 'No earnings to payout for this period'
      });
    }

    // Create payout record
    const payout = await base44.asServiceRole.entities.Payout.create({
      driver_email: driver_email,
      period_start: periodStart.toISOString(),
      period_end: periodEnd.toISOString(),
      total_earnings: parseFloat(totalEarnings.toFixed(2)),
      total_tips: parseFloat(totalTips.toFixed(2)),
      total_deductions: parseFloat(totalCancellationFees.toFixed(2)),
      platform_fee: parseFloat(platformFee.toFixed(2)),
      net_payout: parseFloat(netPayout.toFixed(2)),
      status: 'processing',
      rides_count: completedRides.length,
      cancellation_fees: parseFloat(totalCancellationFees.toFixed(2)),
      bonus_earnings: parseFloat(bonusEarnings.toFixed(2)),
      bank_account_last_four: driver.bank_account?.account_number_last_four || 'N/A'
    });

    // Simulate payment processing (in production, integrate with Stripe/payment provider)
    setTimeout(async () => {
      try {
        await base44.asServiceRole.entities.Payout.update(payout.id, {
          status: 'completed',
          processed_date: new Date().toISOString(),
          transaction_id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        });

        // Send notification
        await base44.asServiceRole.entities.Notification.create({
          user_email: driver_email,
          title: 'Payout Processed',
          message: `$${netPayout.toFixed(2)} has been deposited to your bank account`,
          type: 'payment'
        });
      } catch (error) {
        console.error('Failed to complete payout:', error);
      }
    }, 2000);

    return Response.json({
      success: true,
      payout: {
        id: payout.id,
        period: `${periodStart.toLocaleDateString()} - ${periodEnd.toLocaleDateString()}`,
        total_earnings: totalEarnings.toFixed(2),
        total_tips: totalTips.toFixed(2),
        platform_fee: platformFee.toFixed(2),
        deductions: totalCancellationFees.toFixed(2),
        bonus_earnings: bonusEarnings.toFixed(2),
        net_payout: netPayout.toFixed(2),
        rides_count: completedRides.length,
        status: 'processing'
      }
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});