import { jsonDb } from "../db/jsonDb.js";
import { nanoid } from "nanoid";

export const walletService = {
  async getWallet(email) {
    const user = await jsonDb.findOne("users", (u) => u.email === email);
    const balance = user?.walletBalance ?? 0;
    const transactions = await jsonDb.findMany(
      "payments",
      (p) => p.userEmail === email
    );
    transactions.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return { balance, transactions };
  },

  async addFunds(email, amount) {
    const user = await jsonDb.findOne("users", (u) => u.email === email);
    if (!user) return { ok: false, error: "User not found" };
    const newBalance = (user.walletBalance ?? 0) + amount;
    await jsonDb.updateById("users", user.id, { walletBalance: newBalance });
    const tx = {
      id: nanoid(),
      userEmail: email,
      type: "credit",
      amount,
      description: "Funds added",
      status: "completed",
      createdAt: new Date().toISOString(),
    };
    await jsonDb.insert("payments", tx);
    return { ok: true, balance: newBalance, transaction: tx };
  },

  async deductFare(email, amount, rideId) {
    const user = await jsonDb.findOne("users", (u) => u.email === email);
    if (!user) return { ok: false, error: "User not found" };
    const newBalance = Math.max(0, (user.walletBalance ?? 0) - amount);
    await jsonDb.updateById("users", user.id, { walletBalance: newBalance });
    const tx = {
      id: nanoid(),
      userEmail: email,
      type: "debit",
      amount,
      description: "Ride payment",
      rideId,
      status: "completed",
      createdAt: new Date().toISOString(),
    };
    await jsonDb.insert("payments", tx);
    return { ok: true, balance: newBalance, transaction: tx };
  },
};
