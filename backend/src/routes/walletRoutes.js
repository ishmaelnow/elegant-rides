import express from "express";
import { z } from "zod";
import { walletService } from "../services/walletService.js";

export const walletRoutes = express.Router();

function requireUser(req, res) {
  const userEmail = req.header("x-user-email");
  if (!userEmail) {
    res.status(401).json({ error: "Missing x-user-email header" });
    return null;
  }
  return userEmail;
}

// Get wallet balance + transactions
walletRoutes.get("/", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;
  const wallet = await walletService.getWallet(userEmail);
  res.json(wallet);
});

// Add funds
walletRoutes.post("/add-funds", async (req, res) => {
  const userEmail = requireUser(req, res);
  if (!userEmail) return;

  const schema = z.object({ amount: z.number().positive() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const result = await walletService.addFunds(userEmail, parsed.data.amount);
  if (!result.ok) return res.status(400).json(result);
  res.json(result);
});
