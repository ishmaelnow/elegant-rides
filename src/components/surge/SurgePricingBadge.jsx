import React from "react";
import { TrendingUp, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function getSurgeLevel(multiplier) {
  if (multiplier >= 2.5) return { label: "Very High Demand", color: "bg-red-500", text: "text-red-500", ring: "ring-red-100" };
  if (multiplier >= 2.0) return { label: "High Demand", color: "bg-orange-500", text: "text-orange-500", ring: "ring-orange-100" };
  if (multiplier >= 1.5) return { label: "Moderate Demand", color: "bg-yellow-500", text: "text-yellow-500", ring: "ring-yellow-100" };
  return { label: "Slight Increase", color: "bg-amber-500", text: "text-amber-500", ring: "ring-amber-100" };
}

export default function SurgePricingBadge({ multiplier, className }) {
  if (multiplier <= 1) return null;

  const level = getSurgeLevel(multiplier);

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ring-2", level.color, level.ring, className)}
    >
      <motion.div
        animate={{ rotate: [0, 15, -15, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <Zap className="w-3.5 h-3.5 text-white fill-white" />
      </motion.div>
      <span className="text-xs font-bold text-white">{multiplier.toFixed(1)}x Surge</span>
    </motion.div>
  );
}

export function SurgeInfoCard({ multiplier }) {
  if (multiplier <= 1) return null;

  const level = getSurgeLevel(multiplier);
  const bonusAmount = ((multiplier - 1.0) * 100).toFixed(0);

  return (
    <motion.div
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={cn(
        "border rounded-xl p-4 mb-4",
        multiplier >= 2.5 ? "bg-gradient-to-r from-red-50 to-orange-50 border-red-200" :
        multiplier >= 2.0 ? "bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200" :
        "bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0", level.color)}>
          <Zap className="w-5 h-5 text-white fill-white" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <span>{multiplier.toFixed(1)}x Surge Pricing</span>
            <span className="text-xs font-normal text-orange-700">({level.label})</span>
          </h4>
          <p className="text-sm text-gray-700 mb-1">
            Fares are <strong>+{bonusAmount}% higher</strong> due to increased demand.
          </p>
          <p className="text-xs text-gray-600">
            This helps ensure you get a driver quickly. Prices return to normal when demand decreases.
          </p>
        </div>
      </div>
    </motion.div>
  );
}