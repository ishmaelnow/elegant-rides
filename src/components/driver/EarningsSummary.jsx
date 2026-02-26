import React from "react";
import { motion } from "framer-motion";
import { DollarSign, TrendingUp, Car, Clock } from "lucide-react";

export default function EarningsSummary({ rides }) {
  const completedRides = rides.filter((r) => r.status === "completed");
  const todayRides = completedRides.filter(
    (r) => new Date(r.created_date).toDateString() === new Date().toDateString()
  );

  const totalEarnings = completedRides.reduce((sum, r) => sum + (r.estimated_fare || 0), 0);
  const todayEarnings = todayRides.reduce((sum, r) => sum + (r.estimated_fare || 0), 0);
  const avgRide = completedRides.length > 0 ? totalEarnings / completedRides.length : 0;

  const stats = [
    { label: "Today", value: `$${todayEarnings.toFixed(2)}`, icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
    { label: "Total", value: `$${totalEarnings.toFixed(2)}`, icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Rides", value: completedRides.length, icon: Car, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Avg/Ride", value: `$${avgRide.toFixed(2)}`, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-gray-100 p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", stat.bg)}>
                <Icon className={cn("w-4 h-4", stat.color)} />
              </div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{stat.label}</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </motion.div>
        );
      })}
    </div>
  );
}

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}