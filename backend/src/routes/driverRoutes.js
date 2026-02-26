import express from "express";
import { z } from "zod";
import { driverService } from "../services/driverService.js";

export const driverRoutes = express.Router();

function requireUser(req, res) {
  const userEmail = req.header("x-user-email");
  if (!userEmail) {
    res.status(401).json({ error: "Missing x-user-email header" });
    return null;
  }
  return userEmail;
}

// Get driver profile
driverRoutes.get("/profile", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;
  const profile = await driverService.getProfile(userEmail);
  res.json(profile);
});

// Create / update driver profile
driverRoutes.put("/profile", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;

  const schema = z.object({
    fullName: z.string().optional(),
    phone: z.string().optional(),
    vehicleType: z.enum(["economy", "comfort", "xl"]).optional(),
    vehicleMake: z.string().optional(),
    vehicleModel: z.string().optional(),
    vehicleYear: z.number().optional(),
    licensePlate: z.string().optional(),
    preferredNavApp: z.enum(["google", "waze", "apple"]).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const profile = await driverService.upsertProfile(userEmail, parsed.data);
  res.json(profile);
});

// Toggle availability
driverRoutes.put("/availability", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;
  const result = await driverService.toggleAvailability(userEmail);
  if (!result.ok) return res.status(400).json(result);
  res.json(result.profile);
});

// Update GPS location
driverRoutes.put("/location", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;

  const schema = z.object({ lat: z.number(), lng: z.number() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const result = await driverService.updateLocation(userEmail, parsed.data.lat, parsed.data.lng);
  if (!result.ok) return res.status(400).json(result);
  res.json({ ok: true });
});

// Update alert settings
driverRoutes.put("/alert-settings", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;
  const result = await driverService.updateAlertSettings(userEmail, req.body);
  if (!result.ok) return res.status(400).json(result);
  res.json({ ok: true });
});

// Update bank account
driverRoutes.put("/bank-account", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;
  const result = await driverService.updateBankAccount(userEmail, req.body);
  if (!result.ok) return res.status(400).json(result);
  res.json({ ok: true });
});
