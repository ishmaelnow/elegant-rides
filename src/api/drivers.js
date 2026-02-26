import { supabase } from "@/lib/supabase";

async function currentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export const driversApi = {
  async getProfile() {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    const [{ data: dp }, { data: profile }] = await Promise.all([
      supabase.from("driver_profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("profiles").select("full_name, email, phone, rating").eq("id", user.id).single(),
    ]);

    // Merge: profile fields win for shared keys (rating, full_name)
    return {
      ...dp,
      id: user.id,
      email: profile.email,
      full_name: profile.full_name,
      phone: profile.phone,
      rating: dp?.rating ?? profile.rating ?? 5.0,
      is_available: dp?.is_available ?? false,
    };
  },

  async updateProfile(data) {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    const patch = {};
    if (data.vehicleMake !== undefined)   patch.vehicle_make = data.vehicleMake;
    if (data.vehicleModel !== undefined)  patch.vehicle_model = data.vehicleModel;
    if (data.vehicleYear !== undefined)   patch.vehicle_year = data.vehicleYear;
    if (data.vehicleColor !== undefined)  patch.vehicle_color = data.vehicleColor;
    if (data.licensePlate !== undefined)  patch.license_plate = data.licensePlate;
    if (data.vehicleType !== undefined)   patch.vehicle_type = data.vehicleType;
    if (data.preferredNavApp !== undefined) patch.preferred_navigation_app = data.preferredNavApp;

    // Upsert in case driver_profile row doesn't exist yet
    const { data: updated, error } = await supabase
      .from("driver_profiles")
      .upsert({ id: user.id, email: user.email, ...patch })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return updated;
  },

  async toggleAvailability() {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    const { data: current } = await supabase
      .from("driver_profiles")
      .select("is_available")
      .eq("id", user.id)
      .maybeSingle();

    const { data, error } = await supabase
      .from("driver_profiles")
      .upsert({ id: user.id, email: user.email, is_available: !(current?.is_available ?? false) })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async updateLocation(lat, lng) {
    const user = await currentUser();
    if (!user) return;

    await supabase
      .from("driver_profiles")
      .upsert({ id: user.id, email: user.email, current_lat: lat, current_lng: lng });
  },

  async updateAlertSettings(settings) {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("driver_profiles")
      .upsert({ id: user.id, email: user.email, alert_settings: settings })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async getDriverLocation(driverId) {
    if (!driverId) return null;
    const { data } = await supabase
      .from("driver_profiles")
      .select("current_lat, current_lng")
      .eq("id", driverId)
      .maybeSingle();
    if (!data?.current_lat || !data?.current_lng) return null;
    return { lat: data.current_lat, lng: data.current_lng };
  },

  async updateBankAccount(bankData) {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("driver_profiles")
      .upsert({ id: user.id, email: user.email, bank_account: bankData })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },
};
