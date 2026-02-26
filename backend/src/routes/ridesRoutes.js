import express from "express";
import { z } from "zod";
import { authService } from "../services/authService.js";
import { ridesService } from "../services/ridesService.js";
import { driverService } from "../services/driverService.js";

export const ridesRoutes = express.Router();

function requireUser(req, res) {
  const userEmail = req.header("x-user-email");
  if (!userEmail) {
    res.status(401).json({ error: "Missing x-user-email header" });
    return null;
  }
  return userEmail;
}

// Rider's active ride
ridesRoutes.get("/active", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;
  const ride = await ridesService.getActiveRide(userEmail);
  res.json(ride);
});

// Driver's active ride
ridesRoutes.get("/driver/active", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;
  const ride = await ridesService.getDriverActiveRide(userEmail);
  res.json(ride);
});

// Available rides for drivers to accept
ridesRoutes.get("/available", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;
  const rides = await ridesService.getAvailableRides();
  res.json(rides);
});

// Ride history (rider or driver)
ridesRoutes.get("/", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;
  const role = req.query.role || "rider";
  const status = req.query.status || undefined;
  const limit = parseInt(req.query.limit) || 100;
  const rides = await ridesService.getRides(userEmail, { role, status, limit });
  res.json(rides);
});

// Create ride
ridesRoutes.post("/", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;

  const user = await authService.me(userEmail);
  if (!user) return res.status(401).json({ error: "Unknown user. Call /auth/login first." });

  const schema = z.object({
    pickup: z.object({ lat: z.number(), lng: z.number(), address: z.string().min(1) }),
    destination: z.object({ lat: z.number(), lng: z.number(), address: z.string().min(1) }),
    rideType: z.enum(["standard", "comfort", "xl"]),
    paymentMethod: z.enum(["card", "wallet"]),
    estimatedFare: z.number().nonnegative(),
    distanceKm: z.number().nonnegative(),
    durationMin: z.number().nonnegative(),
    scheduledTime: z.string().datetime().optional(),
    preferences: z
      .object({
        temperature: z.string().optional(),
        music: z.string().optional(),
        conversation: z.string().optional(),
      })
      .optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const ride = await ridesService.createRide(user, parsed.data);
  res.status(201).json(ride);
});

// Driver accepts a ride
ridesRoutes.put("/:id/accept", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;

  const user = await authService.me(userEmail);
  if (!user) return res.status(401).json({ error: "Unknown user" });

  const result = await ridesService.acceptRide(req.params.id, userEmail, user.fullName);
  if (!result.ok) return res.status(400).json(result);
  res.json(result.ride);
});

// Driver updates ride status (arriving / in_progress / completed)
ridesRoutes.put("/:id/status", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;

  const schema = z.object({ status: z.enum(["arriving", "in_progress", "completed"]) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const result = await ridesService.updateRideStatus(req.params.id, userEmail, parsed.data.status);
  if (!result.ok) return res.status(400).json(result);

  // Update driver total rides count on completion
  if (parsed.data.status === "completed") {
    const driver = await driverService.getProfile(userEmail);
    if (driver) {
      const { jsonDb } = await import("../db/jsonDb.js");
      await jsonDb.updateById("drivers", driver.id, {
        totalRides: (driver.totalRides || 0) + 1,
      });
    }
  }

  res.json(result.ride);
});

// Cancel ride (rider or driver)
ridesRoutes.post("/:id/cancel", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;

  const schema = z.object({
    reason: z.string().optional(),
    cancellationFee: z.number().nonnegative().optional(),
  });
  const parsed = schema.safeParse(req.body ?? {});
  const opts = parsed.success ? parsed.data : {};

  const result = await ridesService.cancelRide(req.params.id, userEmail, opts);
  if (!result.ok) return res.status(400).json(result);
  res.json({ ok: true });
});

// Rate ride
ridesRoutes.post("/:id/rate", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;

  const schema = z.object({
    rating: z.number().min(1).max(5),
    tip: z.number().min(0),
    feedback: z.string().optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const result = await ridesService.rateRide({
    rideId: req.params.id,
    userEmail,
    ...parsed.data,
  });

  if (!result.ok) return res.status(400).json(result);
  res.json({ ok: true });
});
