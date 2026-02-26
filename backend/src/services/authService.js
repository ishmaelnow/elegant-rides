import { jsonDb } from "../db/jsonDb.js";
import { nanoid } from "nanoid";

// Simple local auth for learning:
// - "login" creates/returns a user
// - "me" returns the user referenced by x-user-email header
export const authService = {
  async me(userEmail) {
    if (!userEmail) return null;
    return jsonDb.findOne("users", (u) => u.email === userEmail);
  },

  async login({ email, fullName, role }) {
    const existing = await jsonDb.findOne("users", (u) => u.email === email);
    if (existing) return existing;

    const user = {
      id: nanoid(),
      email,
      fullName,
      role: role ?? "rider",
      createdAt: new Date().toISOString(),
    };

    await jsonDb.insert("users", user);
    return user;
  },

  async logout() {
    // For local learning, logout is client-side only.
    return;
  },
};