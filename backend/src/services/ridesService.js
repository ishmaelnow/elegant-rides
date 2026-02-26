import { jsonDb } from "../db/jsonDb.js";
import { nanoid } from "nanoid";

export const ridesService = {
  async getActiveRide(riderEmail) {
    if (!riderEmail) return null;
    const rides = await jsonDb.getAll("rides");
    const candidates = rides
      .filter((r) => r.riderEmail === riderEmail)
      .filter(
        (r) =>
          ["requested", "assigned", "arriving", "in_progress"].includes(r.status) ||
          (r.status === "completed" && !r.rating)
      )
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return candidates[0] ?? null;
  },

  async getDriverActiveRide(driverEmail) {
    if (!driverEmail) return null;
    const rides = await jsonDb.getAll("rides");
    const candidates = rides
      .filter((r) => r.driverEmail === driverEmail)
      .filter((r) => ["assigned", "arriving", "in_progress"].includes(r.status))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return candidates[0] ?? null;
  },

  async getAvailableRides() {
    const rides = await jsonDb.getAll("rides");
    return rides
      .filter((r) => r.status === "requested")
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  async getRides(userEmail, { role = "rider", status, limit = 100 } = {}) {
    if (!userEmail) return [];
    const rides = await jsonDb.getAll("rides");
    let filtered = rides.filter((r) =>
      role === "driver" ? r.driverEmail === userEmail : r.riderEmail === userEmail
    );
    if (status) filtered = filtered.filter((r) => r.status === status);
    filtered.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return filtered.slice(0, limit);
  },

  async createRide(rider, input) {
    const ride = {
      id: nanoid(),
      riderEmail: rider.email,
      riderName: rider.fullName,
      driverEmail: null,
      driverName: null,
      pickup: input.pickup,
      destination: input.destination,
      status: input.scheduledTime ? "scheduled" : "requested",
      estimatedFare: input.estimatedFare,
      finalFare: null,
      distanceKm: input.distanceKm,
      durationMin: input.durationMin,
      paymentMethod: input.paymentMethod,
      rideType: input.rideType,
      scheduledTime: input.scheduledTime ?? null,
      preferences: input.preferences ?? {},
      rating: null,
      tip: 0,
      feedback: null,
      createdAt: new Date().toISOString(),
    };
    await jsonDb.insert("rides", ride);
    return ride;
  },

  async acceptRide(rideId, driverEmail, driverName) {
    const ride = await jsonDb.findOne("rides", (r) => r.id === rideId);
    if (!ride) return { ok: false, error: "Ride not found" };
    if (ride.status !== "requested") return { ok: false, error: "Ride is no longer available" };
    const updated = await jsonDb.updateById("rides", rideId, {
      driverEmail,
      driverName,
      status: "assigned",
      acceptedAt: new Date().toISOString(),
    });
    return { ok: true, ride: updated };
  },

  async updateRideStatus(rideId, driverEmail, status) {
    const ride = await jsonDb.findOne("rides", (r) => r.id === rideId);
    if (!ride) return { ok: false, error: "Ride not found" };
    if (ride.driverEmail !== driverEmail) return { ok: false, error: "Not allowed" };

    const validTransitions = {
      assigned: ["arriving", "cancelled"],
      arriving: ["in_progress", "cancelled"],
      in_progress: ["completed", "cancelled"],
    };
    const allowed = validTransitions[ride.status] || [];
    if (!allowed.includes(status)) {
      return { ok: false, error: `Cannot transition from ${ride.status} to ${status}` };
    }

    const patch = { status };
    if (status === "completed") {
      patch.completedAt = new Date().toISOString();
      patch.finalFare = ride.estimatedFare;
    }
    const updated = await jsonDb.updateById("rides", rideId, patch);
    return { ok: true, ride: updated };
  },

  async cancelRide(rideId, userEmail, { reason, cancellationFee = 0 } = {}) {
    const ride = await jsonDb.findOne("rides", (r) => r.id === rideId);
    if (!ride) return { ok: false, error: "Ride not found" };
    if (ride.riderEmail !== userEmail && ride.driverEmail !== userEmail) {
      return { ok: false, error: "Not allowed" };
    }
    await jsonDb.updateById("rides", rideId, {
      status: "cancelled",
      cancelledBy: userEmail,
      cancellationReason: reason ?? null,
      cancellationFee: cancellationFee ?? 0,
      cancelledAt: new Date().toISOString(),
    });
    return { ok: true };
  },

  async rateRide({ rideId, userEmail, rating, tip, feedback }) {
    const ride = await jsonDb.findOne("rides", (r) => r.id === rideId);
    if (!ride) return { ok: false, error: "Ride not found" };
    if (ride.riderEmail !== userEmail) return { ok: false, error: "Not allowed" };
    const finalFare = (ride.estimatedFare ?? 0) + (tip ?? 0);
    await jsonDb.updateById("rides", rideId, {
      rating,
      feedback: feedback ?? null,
      tip: tip ?? 0,
      finalFare,
    });
    return { ok: true };
  },
};
