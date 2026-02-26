import React from "react";
import { Card } from "@/components/ui/card";
import { Zap, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { getSurgeLevel } from "../utils/surgeCalculator";

export default function SurgeEarningsCard({ surgeMultiplier }) {
  if (surgeMultiplier <= 1.0) return null;

  const level = getSurgeLevel(surgeMultiplier);
  const bonusPercentage = ((surgeMultiplier - 1.0) * 100).toFixed(0);

  const getColor = () => {
    if (surgeMultiplier >= 2.5) return {
      bg: "bg-gradient-to-br from-red-500 to-orange-500",
      text: "text-white",
      icon: "bg-white/20"
    };
    if (surgeMultiplier >= 2.0) return {
      bg: "bg-gradient-to-br from-orange-500 to-yellow-500",
      text: "text-white",
      icon: "bg-white/20"
    };
    return {
      bg: "bg-gradient-to-br from-yellow-500 to-amber-500",
      text: "text-white",
      icon: "bg-white/20"
    };
  };

  const colors = getColor();

  return (
    <Card className={cn("p-4 mb-4 border-0", colors.bg, colors.text)}>
      <div className="flex items-center gap-3">
        <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", colors.icon)}>
          <Zap className="w-6 h-6 fill-current" />
        </div>
        <div className="flex-1">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-2xl font-bold">{surgeMultiplier.toFixed(1)}x</span>
            <span className="text-sm opacity-90">Surge Active</span>
          </div>
          <p className="text-xs opacity-90">
            Earn +{bonusPercentage}% on all rides • {level}
          </p>
        </div>
        <TrendingUp className="w-5 h-5 animate-pulse" />
      </div>
    </Card>
  );
}