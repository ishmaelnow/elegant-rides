// src/api/localClient.js
// This is your “Base44 replacement” for local development.
// It exposes a small, stable interface your React pages can call.

import { apiFetch, setLocalUser, getLocalUser, clearLocalUser } from "./localFetch";

// --------------
// AUTH
// --------------
async function login({ email, fullName, role }) {
  const user = await apiFetch("/auth/login", {
    method: "POST",
    body: { email, fullName, role },
  });
  setLocalUser(user);
  return user;
}

async function me() {
  // Your local backend (as shown) doesn’t have GET /auth/me,
  // so we treat localStorage as our session.
  const user = getLocalUser();
  if (!user?.email) return null;
  return user;
}

function logout() {
  clearLocalUser();
}

// --------------
// RIDES
// --------------
async function createRideFromHomePayload(homePayload) {
  // Home.jsx (Base44-style) uses pickup_lat/pickup_lng etc.
  // Local API expects nested pickup/destination and camelCase fields.

  const body = {
    pickup: {
      lat: homePayload.pickup_lat,
      lng: homePayload.pickup_lng,
      address: homePayload.pickup_address,
    },
    destination: {
      lat: homePayload.destination_lat,
      lng: homePayload.destination_lng,
      address: homePayload.destination_address,
    },
    rideType: homePayload.ride_type,           // must be "standard" | "comfort" | "xl"
    paymentMethod: homePayload.payment_method, // must be "card" | "wallet"
    estimatedFare: homePayload.estimated_fare,
    distanceKm: homePayload.distance_km,
    durationMin: homePayload.duration_min,
    preferences: homePayload.rider_preferences || {},
    scheduledTime: homePayload.scheduled_time || null,
  };

  return apiFetch("/rides", { method: "POST", body });
}

async function getActiveRide() {
  return apiFetch("/rides/active", { method: "GET" });
}

async function createRide(payload) {
  return apiFetch("/rides", { method: "POST", body: payload });
}

// --------------
// EXPORT: localClient
// --------------
export const localClient = {
  auth: { login, me, logout },
  rides: { createRideFromHomePayload, getActiveRide },
};

// Re-export unified api for any legacy imports from this file
export { api } from "./index";