import { supabase } from "@/lib/supabase";

// Shape returned by me() — camelCase so existing components work unchanged
function formatProfile(profile) {
  if (!profile) return null;
  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role: profile.role,
    phone: profile.phone,
    homeAddress: profile.home_address,
    workAddress: profile.work_address,
    rating: profile.rating,
    totalRatings: profile.total_ratings,
  };
}

export const authApi = {
  async me() {
    try {
      // getSession() reads from localStorage — no network call
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return null;

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .maybeSingle();

      return formatProfile(profile) ?? {
        id: session.user.id,
        email: session.user.email,
        fullName: "",
        role: "rider",
      };
    } catch {
      return null;
    }
  },

  async login({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .maybeSingle();

    return formatProfile(profile);
  },

  async signup({ email, password, fullName, role = "rider" }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role } },
    });
    if (error) throw new Error(error.message);

    // Trigger creates the profile — wait briefly then fetch
    await new Promise((r) => setTimeout(r, 800));

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .maybeSingle();

    return formatProfile(profile);
  },

  async logout() {
    await supabase.auth.signOut();
  },

  async updateProfile(data) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const patch = {};
    if (data.fullName !== undefined) patch.full_name = data.fullName;
    if (data.phone !== undefined) patch.phone = data.phone;
    if (data.homeAddress !== undefined) patch.home_address = data.homeAddress;
    if (data.workAddress !== undefined) patch.work_address = data.workAddress;
    if (data.role !== undefined && ["rider", "driver", "admin"].includes(data.role)) {
      patch.role = data.role;
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .update(patch)
      .eq("id", user.id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    // If switching to driver role, ensure driver_profile row exists
    if (data.role === "driver") {
      await supabase
        .from("driver_profiles")
        .upsert({ id: user.id, email: user.email }, { onConflict: "id", ignoreDuplicates: true });
    }

    return formatProfile(profile);
  },
};
