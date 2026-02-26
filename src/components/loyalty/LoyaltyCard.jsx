import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Gift, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const tierConfig = {
  bronze: { name: "Bronze", color: "bg-amber-700", icon: "🥉", pointsNeeded: 0 },
  silver: { name: "Silver", color: "bg-gray-400", icon: "🥈", pointsNeeded: 500 },
  gold: { name: "Gold", color: "bg-yellow-500", icon: "🥇", pointsNeeded: 1500 },
  platinum: { name: "Platinum", color: "bg-purple-600", icon: "💎", pointsNeeded: 3000 },
};

const tierOrder = ["bronze", "silver", "gold", "platinum"];

export default function LoyaltyCard({ profile }) {
  const currentTier = tierConfig[profile?.loyalty_tier || "bronze"];
  const currentTierIndex = tierOrder.indexOf(profile?.loyalty_tier || "bronze");
  const nextTier = currentTierIndex < tierOrder.length - 1 ? tierConfig[tierOrder[currentTierIndex + 1]] : null;
  const pointsToNext = nextTier ? nextTier.pointsNeeded - (profile?.loyalty_points || 0) : 0;
  const progressPercent = nextTier 
    ? ((profile?.loyalty_points || 0) / nextTier.pointsNeeded) * 100 
    : 100;

  return (
    <Card className="bg-gradient-to-br from-blue-600 to-purple-600 text-white p-5 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12" />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            <span className="font-semibold">Rewards Status</span>
          </div>
          <Badge className={cn("px-3 py-1", currentTier.color, "text-white border-0")}>
            {currentTier.icon} {currentTier.name}
          </Badge>
        </div>

        <div className="mb-4">
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-bold">{profile?.loyalty_points || 0}</span>
            <span className="text-sm opacity-80">points</span>
          </div>
          {nextTier && (
            <>
              <div className="w-full bg-white/20 rounded-full h-2 mb-2">
                <div 
                  className="bg-white rounded-full h-2 transition-all duration-500"
                  style={{ width: `${Math.min(progressPercent, 100)}%` }}
                />
              </div>
              <p className="text-xs opacity-90">
                {pointsToNext} points to {nextTier.name} tier
              </p>
            </>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-white/10 rounded-lg p-2 backdrop-blur-sm">
            <p className="text-xs opacity-80">Total Rides</p>
            <p className="text-lg font-bold">{profile?.total_rides || 0}</p>
          </div>
          <div className="bg-white/10 rounded-lg p-2 backdrop-blur-sm">
            <p className="text-xs opacity-80">Total Spent</p>
            <p className="text-lg font-bold">${(profile?.total_spent || 0).toFixed(0)}</p>
          </div>
          <div className="bg-white/10 rounded-lg p-2 backdrop-blur-sm">
            <p className="text-xs opacity-80">Avg Rating</p>
            <p className="text-lg font-bold">4.8</p>
          </div>
        </div>
      </div>
    </Card>
  );
}