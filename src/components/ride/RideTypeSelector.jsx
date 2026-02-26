import React from "react";
import { motion } from "framer-motion";
import { Car, Crown, Sparkles, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import SurgePricingBadge from "../surge/SurgePricingBadge";
import { applySurgeToFare } from "../utils/surgeCalculator";

const rideTypes = [
  {
    id: "economy",
    name: "Economy",
    desc: "Affordable rides",
    icon: Car,
    multiplier: 1,
    eta: "3-5 min",
    capacity: "1-4",
  },
  {
    id: "comfort",
    name: "Comfort",
    desc: "Extra legroom",
    icon: Sparkles,
    multiplier: 1.4,
    eta: "5-8 min",
    capacity: "1-4",
  },
  {
    id: "premium",
    name: "Premium",
    desc: "Luxury vehicles",
    icon: Crown,
    multiplier: 2.0,
    eta: "8-12 min",
    capacity: "1-4",
  },
  {
    id: "xl",
    name: "XL",
    desc: "For groups",
    icon: Users,
    multiplier: 1.6,
    eta: "6-10 min",
    capacity: "1-6",
  },
];

export default function RideTypeSelector({ selected, onSelect, baseFare = 12, surgeMultiplier = 1.0 }) {
  return (
    <div className="space-y-2">
      {rideTypes.map((type) => {
        const isSelected = selected === type.id;
        const baseFareWithType = baseFare * type.multiplier;
        const fare = applySurgeToFare(baseFareWithType, surgeMultiplier).toFixed(2);
        const Icon = type.icon;

        return (
          <motion.button
            key={type.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(type.id)}
            className={cn(
              "w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-200",
              isSelected
                ? "border-blue-500 bg-blue-50/70 shadow-sm"
                : "border-transparent bg-gray-50 hover:bg-gray-100"
            )}
          >
            <div
              className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                isSelected ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-600"
              )}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 text-left">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[15px]">{type.name}</span>
                {surgeMultiplier > 1 && <SurgePricingBadge multiplier={surgeMultiplier} />}
                <span className="text-xs text-gray-400">{type.capacity} seats</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-gray-500">{type.desc}</span>
                <span className="text-xs text-gray-300">·</span>
                <span className="text-xs text-gray-500">{type.eta}</span>
              </div>
            </div>
            <div className="text-right">
              <span className={cn("text-lg font-bold", isSelected ? "text-blue-600" : "text-gray-800")}>
                ${fare}
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

export { rideTypes };