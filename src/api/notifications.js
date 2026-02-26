import { supabase } from "@/lib/supabase";

async function currentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export const notificationsApi = {
  async getAll() {
    const user = await currentUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw new Error(error.message);
    return data ?? [];
  },

  async markAsRead(id) {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id);

    if (error) throw new Error(error.message);
  },

  async markAllAsRead() {
    const user = await currentUser();
    if (!user) return;

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);

    if (error) throw new Error(error.message);
  },

  subscribeToNotifications(userId, onNotification) {
    return supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        (payload) => onNotification(payload.new)
      )
      .subscribe();
  },
};
