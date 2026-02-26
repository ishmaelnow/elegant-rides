// src/api/base44Client.js
// Base44 is intentionally removed/disabled locally.
// We re-export a "base44-like" interface backed by your local Express API.

import { localClient } from "./localClient";

// Minimal compatibility surface used by pages like Home.jsx.
// If a page calls something not implemented, it should fail loudly and clearly.
export const base44 = {
  auth: {
    me: localClient.auth.me,
  },

  // Base44-style namespaces used in the app
  entities: {
    // Safe stubs for entities not yet migrated — return empty data, never throw
    Notification:   { filter: async () => [], create: async () => ({}), update: async () => ({}), subscribe: () => () => {} },
    Message:        { filter: async () => [], create: async () => ({}), update: async () => ({}), subscribe: () => () => {} },
    DriverProfile:  { filter: async () => [], create: async () => ({}), update: async () => ({}), subscribe: () => () => {} },
    RiderProfile:   { filter: async () => [], create: async () => ({}), update: async () => ({}), subscribe: () => () => {} },
    Payment:        { filter: async () => [], create: async () => ({}), update: async () => ({}), subscribe: () => () => {} },
    Payout:         { filter: async () => [], create: async () => ({}), update: async () => ({}), subscribe: () => () => {} },
    DriverReferral: { filter: async () => [], create: async () => ({}), update: async () => ({}), subscribe: () => () => {} },

    Ride: {
      // Home.jsx: base44.entities.Ride.create({...base44 fields...})
      create: localClient.rides.createRideFromHomePayload,

      // Home.jsx in your original code used many Ride.filter(...) calls.
      // The local backend you've shown supports /rides/active, so we provide
      // a “filter” that only covers the active-ride use case for now.
      //
      // If another page needs broader filtering, we’ll add GET /rides?status=...
      // to the backend AND implement it here.
      filter: async (where) => {
        // If caller asks for the current rider’s active ride, return it in an array.
        if (where?.rider_email && where?.status) {
          const active = await localClient.rides.getActiveRide();
          if (!active) return [];
          // crude status filter support
          return active.status === where.status ? [active] : [];
        }

        // If caller just wants "active" without status, return active.
        if (where?.rider_email) {
          const active = await localClient.rides.getActiveRide();
          return active ? [active] : [];
        }

        throw new Error(
          "Local adapter: Ride.filter(where) called with an unsupported filter. " +
          "Add a backend endpoint + adapter mapping for this query."
        );
      },

      // Real-time subscriptions are Base44-specific.
      // For local mode we don’t have websockets/SSE yet, so we stub it.
      subscribe: () => ({
        unsubscribe: () => {},
      }),
    },
  },

  // Used by your Invite Driver mutation in Home.jsx (base44.users.inviteUser)
  // Your local backend doesn’t have this yet, so we fail clearly.
  users: {
    inviteUser: async () => {
      throw new Error(
        "Local adapter: users.inviteUser is not implemented yet. " +
        "If you want it locally, add POST /admin/invite-driver (or similar) to Express and map it here."
      );
    },
  },

  functions: {
    invoke: async () => {},
  },

  // Safe no-op stubs for secondary features not yet implemented
  appLogs: {
    logUserInApp: async () => {},
  },

  // Generic entity stub for pages not yet migrated (Admin, DriverAnalytics, etc.)
  // Returns empty arrays / no-ops rather than crashing.
  _entityStub: {
    filter: async () => [],
    create: async () => ({}),
    update: async () => ({}),
    subscribe: () => () => {},
  },
};