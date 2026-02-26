import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Star, DollarSign, Navigation, Zap } from "lucide-react";
import { format } from "date-fns";

export default function DetailedRideCard({ ride }) {
  const isCancelled = ride.status === "cancelled";
  const hasSurge = ride.notes?.includes("Surge");
  const surgeMatch = ride.notes?.match(/Surge ([\d.]+)x/);
  const surgeMult = surgeMatch ? parseFloat(surgeMatch[1]) : null;
  const fare = ride.final_fare || ride.estimated_fare || 0;

  return (
    <Card className={`p-4 ${isCancelled ? "opacity-60" : ""}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="font-semibold text-gray-900">{ride.rider_name}</p>
            {ride.driver_rating && !isCancelled && (
              <Badge variant="outline" className="text-xs">
                <Star className="w-3 h-3 text-yellow-500 fill-yellow-500 mr-1" />
                {ride.driver_rating.toFixed(1)}
              </Badge>
            )}
            {surgeMult && (
              <Badge className="text-xs bg-orange-100 text-orange-700 border-orange-300">
                <Zap className="w-3 h-3 mr-1" />
                {surgeMult.toFixed(1)}x
              </Badge>
            )}
            {isCancelled && (
              <Badge variant="outline" className="text-red-600 border-red-200">
                Cancelled
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>{format(new Date(ride.created_at), "MMM d, yyyy")}</span>
            <span>•</span>
            <span>{format(new Date(ride.created_at), "h:mm a")}</span>
            {ride.ride_type && (
              <>
                <span>•</span>
                <span className="capitalize">{ride.ride_type}</span>
              </>
            )}
          </div>
        </div>
        <div className="text-right">
          <p className={`text-xl font-bold ${isCancelled ? "text-gray-400" : "text-green-600"}`}>
            ${fare.toFixed(2)}
          </p>
          {ride.cancellation_fee > 0 && (
            <p className="text-xs text-red-600 mt-1">
              Penalty: -${ride.cancellation_fee.toFixed(2)}
            </p>
          )}
        </div>
      </div>

      {/* Route */}
      <div className="space-y-2 mb-3">
        <div className="flex items-start gap-2 text-sm">
          <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-xs text-gray-400 font-medium">PICKUP</p>
            <p className="text-gray-700 text-sm">{ride.pickup_address}</p>
          </div>
        </div>
        <div className="flex items-start gap-2 text-sm">
          <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-xs text-gray-400 font-medium">DROPOFF</p>
            <p className="text-gray-700 text-sm">{ride.destination_address}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
        {ride.distance_km && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Navigation className="w-3.5 h-3.5" />
            <span>{ride.distance_km.toFixed(1)} km</span>
          </div>
        )}
        {ride.duration_min && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Clock className="w-3.5 h-3.5" />
            <span>{ride.duration_min} min</span>
          </div>
        )}
        {!isCancelled && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <DollarSign className="w-3.5 h-3.5" />
            <span>${(fare / (ride.distance_km || 1)).toFixed(2)}/km</span>
          </div>
        )}
      </div>

      {/* Cancellation Info */}
      {isCancelled && ride.cancellation_reason && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            <span className="font-medium">Reason:</span> {ride.cancellation_reason}
          </p>
          {ride.cancelled_by && (
            <p className="text-xs text-gray-500 mt-1">
              <span className="font-medium">Cancelled by:</span>{" "}
              {ride.cancelled_by === ride.driver_id ? "You" : "Rider"}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}