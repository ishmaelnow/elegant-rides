import { jsonDb } from "../db/jsonDb.js";

export const usersService = {
  async updateProfile(email, { phone, homeAddress, workAddress, fullName, role }) {
    const user = await jsonDb.findOne("users", (u) => u.email === email);
    if (!user) return { ok: false, error: "User not found" };
    const patch = {};
    if (phone !== undefined) patch.phone = phone;
    if (homeAddress !== undefined) patch.homeAddress = homeAddress;
    if (workAddress !== undefined) patch.workAddress = workAddress;
    if (fullName !== undefined) patch.fullName = fullName;
    if (role !== undefined && ["rider", "driver", "admin"].includes(role)) patch.role = role;
    const updated = await jsonDb.updateById("users", user.id, patch);
    return { ok: true, user: updated };
  },
};
