import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Zap, Gift, AlertTriangle, TrendingUp } from "lucide-react";
import { format } from "date-fns";

export default function EarningsRideCard({ ride, driverEmail }) {
  const isCancelled = ride.status === "cancelled";
  const isDriverCancellation = ride.cancelled_by === driverEmail;
  
  // Parse surge pricing
  const surgeMatch = ride.notes?.match(/Surge ([\d.]+)x/);
  const surgeMult = surgeMatch ? parseFloat(surgeMatch[1]) : 1.0;
  const hasSurge = surgeMult > 1.0;

  // Calculate earnings breakdown
  const grossFare = ride.final_fare || ride.estimated_fare || 0;
  const baseFare = hasSurge ? grossFare / surgeMult : grossFare;
  const surgeBonus = grossFare - baseFare;
  const tip = ride.payment_tip_amount || 0;
  const penalty = isDriverCancellation ? ride.cancellation_fee || 0 : 0;
  const netEarnings = isCancelled ? -penalty : grossFare + tip;

  return (
    <Card className={`p-4 ${isCancelled ? "bg-red-50/50" : ""}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold text-gray-900">{ride.rider_name}</p>
            {isCancelled && (
              <Badge variant="outline" className="text-red-600 border-red-200">
                Cancelled
              </Badge>
            )}
            {hasSurge && !isCancelled && (
              <Badge className="text-xs bg-orange-100 text-orange-700 border-orange-300">
                <Zap className="w-3 h-3 mr-1" />
                {surgeMult.toFixed(1)}x
              </Badge>
            )}
          </div>
          <p className="text-xs text-gray-400">
            {format(new Date(ride.created_date), "MMM d, yyyy • h:mm a")}
          </p>
        </div>
        <div className="text-right">
          <p className={`text-xl font-bold ${isCancelled ? "text-red-600" : "text-green-600"}`}>
            {isCancelled ? "-" : "+"}${Math.abs(netEarnings).toFixed(2)}
          </p>
          {!isCancelled && (
            <p className="text-xs text-gray-400 capitalize">{ride.ride_type}</p>
          )}
        </div>
      </div>

      {/* Route - Only for completed rides */}
      {!isCancelled && (
        <div className="space-y-2 mb-3 pb-3 border-b border-gray-100">
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
            <p className="text-xs text-gray-600">{ride.pickup_address}</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
            <p className="text-xs text-gray-600">{ride.destination_address}</p>
          </div>
        </div>
      )}

      {/* Earnings Breakdown */}
      <div className="space-y-2">
        {!isCancelled ? (
          <>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <DollarSign className="w-3.5 h-3.5" />
                <span>Base Fare</span>
              </div>
              <span className="font-medium text-gray-900">${baseFare.toFixed(2)}</span>
            </div>

            {hasSurge && (
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-orange-600">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Surge Bonus ({surgeMult.toFixed(1)}x)</span>
                </div>
                <span className="font-medium text-orange-600">+${surgeBonus.toFixed(2)}</span>
              </div>
            )}

            {tip > 0 && (
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-purple-600">
                  <Gift className="w-3.5 h-3.5" />
                  <span>Tip</span>
                </div>
                <span className="font-medium text-purple-600">+${tip.toFixed(2)}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2 text-gray-900 font-semibold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Total Earnings</span>
              </div>
              <span className="font-bold text-green-600">${netEarnings.toFixed(2)}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Cancelled by {isDriverCancellation ? "You" : "Rider"}</span>
              </div>
            </div>
            
            {penalty > 0 && (
              <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-100">
                <div className="flex items-center gap-2 text-red-600 font-semibold">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Cancellation Penalty</span>
                </div>
                <span className="font-bold text-red-600">-${penalty.toFixed(2)}</span>
              </div>
            )}

            {ride.cancellation_reason && (
              <div className="mt-2 pt-2 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  <span className="font-medium">Reason:</span> {ride.cancellation_reason}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
}