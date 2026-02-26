import express from "express";
import { z } from "zod";
import { usersService } from "../services/usersService.js";

export const usersRoutes = express.Router();

function requireUser(req, res) {
  const userEmail = req.header("x-user-email");
  if (!userEmail) {
    res.status(401).json({ error: "Missing x-user-email header" });
    return null;
  }
  return userEmail;
}

// Update user profile (phone, homeAddress, workAddress, fullName)
usersRoutes.put("/profile", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;

  const schema = z.object({
    fullName: z.string().min(1).optional(),
    phone: z.string().optional(),
    homeAddress: z.string().optional(),
    workAddress: z.string().optional(),
    role: z.enum(["rider", "driver", "admin"]).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const result = await usersService.updateProfile(userEmail, parsed.data);
  if (!result.ok) return res.status(400).json(result);
  res.json(result.user);
});
