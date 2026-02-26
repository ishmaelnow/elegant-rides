import { supabase } from "@/lib/supabase";

async function currentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export const messagesApi = {
  async getMessages(rideId) {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("ride_id", rideId)
      .order("created_at", { ascending: true });

    if (error) throw new Error(error.message);
    return data ?? [];
  },

  async sendMessage(rideId, content) {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .single();

    const { data, error } = await supabase
      .from("messages")
      .insert({
        ride_id: rideId,
        sender_id: user.id,
        sender_name: profile?.full_name ?? user.email,
        content: content.trim(),
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  subscribeToMessages(rideId, onMessage) {
    return supabase
      .channel(`messages:${rideId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `ride_id=eq.${rideId}` },
        (payload) => onMessage(payload.new)
      )
      .subscribe();
  },
};
