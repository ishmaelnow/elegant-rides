import { supabase } from "@/lib/supabase";

async function currentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export const walletApi = {
  async get() {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    const [{ data: wallet }, { data: transactions }] = await Promise.all([
      supabase.from("wallets").select("balance").eq("id", user.id).maybeSingle(),
      supabase
        .from("wallet_transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    return {
      balance: wallet?.balance ?? 0,
      transactions: transactions || [],
    };
  },

  async deductFunds(amount, rideId = null) {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    const { data: current } = await supabase
      .from("wallets")
      .select("balance")
      .eq("id", user.id)
      .maybeSingle();

    const currentBalance = current?.balance ?? 0;
    if (currentBalance < amount) throw new Error("Insufficient wallet balance");

    const newBalance = parseFloat((currentBalance - amount).toFixed(2));

    await supabase.from("wallet_transactions").insert({
      user_id: user.id,
      type: "debit",
      amount,
      description: "Ride payment",
      ride_id: rideId,
    });

    const { error } = await supabase
      .from("wallets")
      .update({ balance: newBalance, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    if (error) throw new Error(error.message);
    return { balance: newBalance };
  },

  async addFunds(amount) {
    const user = await currentUser();
    if (!user) throw new Error("Not authenticated");

    // Insert transaction record
    await supabase.from("wallet_transactions").insert({
      user_id: user.id,
      type: "credit",
      amount,
      description: "Funds added",
    });

    // Upsert wallet with new balance
    const { data: current } = await supabase
      .from("wallets")
      .select("balance")
      .eq("id", user.id)
      .maybeSingle();

    const newBalance = (current?.balance ?? 0) + Number(amount);

    const { data, error } = await supabase
      .from("wallets")
      .upsert({ id: user.id, balance: newBalance, updated_at: new Date().toISOString() })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },
};
