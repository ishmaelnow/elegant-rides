import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard, Plus, ArrowUpRight, TrendingUp, Wallet as WalletIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import moment from "moment";
import { api } from "@/api";
import StripePaymentModal from "@/components/payments/StripePaymentModal";

const quickAmounts = [10, 25, 50, 100];

export default function Wallet() {
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [showStripe, setShowStripe] = useState(false);
  const [amount, setAmount] = useState("");
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  const { data: wallet = { balance: 0, transactions: [] } } = useQuery({
    queryKey: ["wallet", user?.email],
    queryFn: () => api.wallet.get(),
    enabled: !!user?.email,
  });

  const addFunds = useMutation({
    mutationFn: (amt) => api.wallet.addFunds(amt),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
      setShowAddFunds(false);
      setShowStripe(false);
      setAmount("");
      toast.success("Funds added to your wallet!");
    },
    onError: () => toast.error("Failed to update wallet"),
  });

  const handleStripeSuccess = (paymentIntent) => {
    addFunds.mutate(parseFloat(amount));
  };

  const { transactions = [] } = wallet;
  const totalSpent = transactions
    .filter((t) => t.type === "debit" && t.status === "completed")
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
      {/* Balance Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-3xl p-6 mb-8 text-white"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <WalletIcon className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Wallet Balance</span>
          </div>
          <h2 className="text-4xl font-bold mb-6">${(wallet.balance || 0).toFixed(2)}</h2>
          <div className="flex gap-4">
            <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-0.5">
                <ArrowUpRight className="w-3.5 h-3.5 text-red-400" />
                <span className="text-xs text-gray-300">Total Spent</span>
              </div>
              <p className="text-lg font-semibold">${totalSpent.toFixed(2)}</p>
            </div>
            <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-0.5">
                <TrendingUp className="w-3.5 h-3.5 text-green-400" />
                <span className="text-xs text-gray-300">Transactions</span>
              </div>
              <p className="text-lg font-semibold">{transactions.length}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Add Funds */}
      <div className="mb-8">
        {showAddFunds ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="bg-white border border-gray-100 rounded-2xl p-5"
          >
            <h3 className="font-semibold text-gray-800 mb-3">Add Funds</h3>
            <div className="flex gap-2 mb-3">
              {quickAmounts.map((qa) => (
                <button
                  key={qa}
                  onClick={() => setAmount(String(qa))}
                  className={cn(
                    "flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all border-2",
                    amount === String(qa)
                      ? "border-blue-500 bg-blue-50 text-blue-600"
                      : "border-gray-100 text-gray-500 hover:bg-gray-50"
                  )}
                >
                  ${qa}
                </button>
              ))}
            </div>
            <Input
              type="number"
              placeholder="Custom amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="rounded-xl mb-3"
            />
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-xl" onClick={() => setShowAddFunds(false)}>
                Cancel
              </Button>
              <Button
                className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700"
                disabled={!amount || parseFloat(amount) <= 0}
                onClick={() => setShowStripe(true)}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Pay ${amount || "0"}
              </Button>
            </div>
          </motion.div>
        ) : (
          <Button
            className="w-full h-14 rounded-2xl bg-gray-900 hover:bg-gray-800 text-white font-semibold"
            onClick={() => setShowAddFunds(true)}
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Funds
          </Button>
        )}
      </div>

      {/* Transactions */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-4">Recent Transactions</h3>
        {transactions.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">No transactions yet</div>
        ) : (
          <div className="space-y-2">
            {transactions.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-50 hover:shadow-sm transition-all"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center",
                      t.type === "credit" ? "bg-green-50" : "bg-red-50"
                    )}
                  >
                    <CreditCard
                      className={cn(
                        "w-4 h-4",
                        t.type === "credit" ? "text-green-500" : "text-red-400"
                      )}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{t.description}</p>
                    <p className="text-xs text-gray-400">
                      {moment(t.createdAt).format("MMM D · h:mm A")}
                    </p>
                  </div>
                </div>
                <p
                  className={cn(
                    "text-sm font-semibold",
                    t.type === "credit" ? "text-green-600" : "text-gray-800"
                  )}
                >
                  {t.type === "credit" ? "+" : "-"}${t.amount?.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showStripe && amount && parseFloat(amount) > 0 && (
          <StripePaymentModal
            amount={parseFloat(amount)}
            description={`Add $${parseFloat(amount).toFixed(2)} to RideFlow wallet`}
            onSuccess={handleStripeSuccess}
            onClose={() => setShowStripe(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
