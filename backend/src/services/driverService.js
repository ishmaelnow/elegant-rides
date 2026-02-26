import { jsonDb } from "../db/jsonDb.js";
import { nanoid } from "nanoid";

export const driverService = {
  async getProfile(email) {
    return jsonDb.findOne("drivers", (d) => d.email === email);
  },

  async upsertProfile(email, data) {
    const existing = await jsonDb.findOne("drivers", (d) => d.email === email);
    if (existing) {
      return jsonDb.updateById("drivers", existing.id, { ...data, updatedAt: new Date().toISOString() });
    }
    const profile = {
      id: nanoid(),
      email,
      fullName: data.fullName || "",
      phone: data.phone || "",
      isAvailable: false,
      vehicleType: data.vehicleType || "economy",
      vehicleMake: data.vehicleMake || "",
      vehicleModel: data.vehicleModel || "",
      vehicleYear: data.vehicleYear || null,
      licensePlate: data.licensePlate || "",
      rating: 5.0,
      totalRides: 0,
      currentLat: null,
      currentLng: null,
      bankAccount: null,
      preferredNavApp: "google",
      alertSettings: {
        soundEnabled: true,
        vibrationEnabled: true,
        minFare: 0,
        maxPickupDistanceKm: 15,
        priorityRideTypes: [],
        surgeNotifications: true,
        highDemandNotifications: true,
      },
      ...data,
      createdAt: new Date().toISOString(),
    };
    return jsonDb.insert("drivers", profile);
  },

  async toggleAvailability(email) {
    const profile = await jsonDb.findOne("drivers", (d) => d.email === email);
    if (!profile) return { ok: false, error: "Driver profile not found" };
    const updated = await jsonDb.updateById("drivers", profile.id, {
      isAvailable: !profile.isAvailable,
    });
    return { ok: true, profile: updated };
  },

  async updateLocation(email, lat, lng) {
    const profile = await jsonDb.findOne("drivers", (d) => d.email === email);
    if (!profile) return { ok: false, error: "Driver profile not found" };
    await jsonDb.updateById("drivers", profile.id, { currentLat: lat, currentLng: lng });
    return { ok: true };
  },

  async updateAlertSettings(email, settings) {
    const profile = await jsonDb.findOne("drivers", (d) => d.email === email);
    if (!profile) return { ok: false, error: "Driver profile not found" };
    await jsonDb.updateById("drivers", profile.id, { alertSettings: settings });
    return { ok: true };
  },

  async updateBankAccount(email, bankData) {
    const profile = await jsonDb.findOne("drivers", (d) => d.email === email);
    if (!profile) return { ok: false, error: "Driver profile not found" };
    await jsonDb.updateById("drivers", profile.id, { bankAccount: bankData });
    return { ok: true };
  },
};
