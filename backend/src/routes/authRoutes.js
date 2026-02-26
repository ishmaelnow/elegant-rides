import express from "express";
import { z } from "zod";
import { authService } from "../services/authService.js";

export const authRoutes = express.Router();

authRoutes.get("/me", async (req, res) => {
  const userEmail = req.header("x-user-email");
  const me = await authService.me(userEmail);
  res.json(me);
});

authRoutes.post("/login", async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    fullName: z.string().min(1),
    role: z.enum(["rider", "driver", "admin"]).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const user = await authService.login(parsed.data);
  res.json(user);
});