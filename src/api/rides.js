import { supabase } from "@/lib/supabase";

async function currentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export const ridesApi = {
  // Rider's current active ride (not completed/cancelled)
  async active() {
    const user = await currentUser();
    if (!user) return null;

    const { data } = await supabase
      .from("rides")
      .select("*")
      .eq("rider_id", user.id)
      .in("status", ["requested", "assigned", "arriving", "in_progress"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    return data;
  },

  // Driver's current active ride
  async driverActive() {
    const user = await currentUser();
    if (!user) return null;

    const { data } = await supabase
      .from("rides")
      .select("*")
      .eq("driver_id", user.id)
      .in("status", ["assigned", "arriving", "in_progress"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    return data;
  },

  // Available rides for drivers to accept
  async available() {
    const { data } = await supabase
      .from("rides")
      .select("*")
      .eq("status", "requested")
      .order("created_at", { ascending: false });

    return data || [];
  },

  // Ride history
  async history({ role = "rider", status, limit = 100 } = {}) {
    const user = await currentUser();
    if (!user) return [];

    let query = supabase
      .from("rides")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (role === "rider") {
      query = query.eq("rider_id", user.id);
    } else {
      query = query.eq("driver_id", user.id);
    }

    if (status) query = query.eq("status", status);

    const { data } = await query;
    return data || [];
  },

  // Book a ride
  async create(payload) {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    const { data: profile } = await supabase
      .from("profiles")
      .select("email, full_name")
      .eq("id", user.id)
      .single();

    const { data, error } = await supabase
      .from("rides")
      .insert({
        rider_id: user.id,
        rider_email: profile.email,
        rider_name: profile.full_name,
        pickup: payload.pickup,
        destination: payload.destination,
        status: "requested",
        ride_type: payload.rideType,
        payment_method: payload.paymentMethod,
        estimated_fare: payload.estimatedFare,
        distance_km: payload.distanceKm,
        duration_min: payload.durationMin,
        surge_multiplier: payload.surgeMultiplier ?? 1.0,
        preferences: payload.preferences || null,
        scheduled_time: payload.scheduledTime || null,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  // Driver accepts a ride
  async accept(rideId) {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    const [{ data: driverProfile }, { data: profile }] = await Promise.all([
      supabase.from("driver_profiles").select("rating").eq("id", user.id).maybeSingle(),
      supabase.from("profiles").select("full_name").eq("id", user.id).single(),
    ]);

    const { data, error } = await supabase
      .from("rides")
      .update({
        driver_id: user.id,
        driver_email: user.email,
        driver_name: profile?.full_name ?? user.email,
        driver_rating: driverProfile?.rating ?? 5.0,
        status: "assigned",
        updated_at: new Date().toISOString(),
      })
      .eq("id", rideId)
      .eq("status", "requested")
      .select();

    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error("Ride no longer available");
    return data[0];
  },

  // Update ride status (driver progresses the ride)
  async updateStatus(rideId, status) {
    const updates = { status, updated_at: new Date().toISOString() };

    if (status === "completed") {
      // Set final fare = estimated fare
      const { data: ride } = await supabase
        .from("rides")
        .select("estimated_fare, driver_id")
        .eq("id", rideId)
        .single();

      updates.final_fare = ride.estimated_fare;

      // Update driver stats
      if (ride.driver_id) {
        const { data: dp } = await supabase
          .from("driver_profiles")
          .select("total_rides, total_earnings, today_earnings")
          .eq("id", ride.driver_id)
          .maybeSingle();

        if (dp) {
          await supabase
            .from("driver_profiles")
            .update({
              total_rides: (dp.total_rides || 0) + 1,
              total_earnings: (dp.total_earnings || 0) + (ride.estimated_fare || 0),
              today_earnings: (dp.today_earnings || 0) + (ride.estimated_fare || 0),
            })
            .eq("id", ride.driver_id);
        }
      }
    }

    const { data, error } = await supabase
      .from("rides")
      .update(updates)
      .eq("id", rideId)
      .select();

    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error("Ride not found or permission denied");
    return data[0];
  },

  // Cancel a ride
  async cancel(rideId, { reason, cancellationFee } = {}) {
    const user = await currentUser();

    const { data, error } = await supabase
      .from("rides")
      .update({
        status: "cancelled",
        cancellation_reason: reason || null,
        cancelled_by: user?.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", rideId)
      .select();

    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error("Ride not found or permission denied");
    return data[0];
  },

  // Rider rates completed ride
  async rate({ rideId, rating, tip, feedback }) {
    const { data, error } = await supabase
      .from("rides")
      .update({
        rider_rating: rating,
        rider_tip: tip ?? 0,
        rider_feedback: feedback || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", rideId)
      .select();

    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error("Ride not found or permission denied");
    return data[0];
  },
};
