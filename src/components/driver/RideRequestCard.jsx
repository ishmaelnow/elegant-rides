import React from "react";
import { motion } from "framer-motion";
import { MapPin, Navigation, DollarSign, Clock, User, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import SurgePricingBadge from "../surge/SurgePricingBadge";

export default function RideRequestCard({ ride, onAccept, onReject, isProcessing }) {
  const distance = ride.distance_km || 0;
  const duration = ride.duration_min || 0;
  const proximityDistance = ride.distance ? ride.distance.toFixed(1) : null;
  const hasSurge = ride.notes?.includes("Surge");
  const surgeMatch = ride.notes?.match(/Surge ([\d.]+)x/);
  const surgeMultiplier = surgeMatch ? parseFloat(surgeMatch[1]) : 1.0;

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.95, opacity: 0 }}
      className="bg-white rounded-2xl border-2 border-blue-500 shadow-lg p-5 mb-4"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className="bg-blue-500 text-white px-3 py-1">
            <div className="w-2 h-2 rounded-full bg-white mr-2 animate-pulse" />
            New Request
          </Badge>
          {proximityDistance && (
            <Badge variant="outline" className="text-xs bg-gray-50">
              📍 {proximityDistance} km away
            </Badge>
          )}
          {hasSurge && <SurgePricingBadge multiplier={surgeMultiplier} />}
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-gray-900">${ride.estimated_fare?.toFixed(2)}</p>
          <p className="text-xs text-gray-400">{distance.toFixed(1)} km · {duration} min</p>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {ride.rider_name?.charAt(0) || "R"}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-800">{ride.rider_name}</p>
            <p className="text-xs text-gray-400 capitalize">{ride.ride_type} ride</p>
          </div>
        </div>

        <div className="flex items-start gap-3 pl-1">
          <div className="mt-1 w-3 h-3 rounded-full bg-blue-500 ring-3 ring-blue-100 flex-shrink-0" />
          <div>
            <p className="text-xs text-gray-400 font-medium">PICKUP</p>
            <p className="text-sm text-gray-700">{ride.pickup_address}</p>
          </div>
        </div>

        <div className="flex items-start gap-3 pl-1">
          <div className="mt-1 w-3 h-3 rounded-full bg-green-500 ring-3 ring-green-100 flex-shrink-0" />
          <div>
            <p className="text-xs text-gray-400 font-medium">DROPOFF</p>
            <p className="text-sm text-gray-700">{ride.destination_address}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1 h-12 rounded-xl border-red-200 text-red-600 hover:bg-red-50"
          onClick={() => onReject(ride.id)}
          disabled={isProcessing}
        >
          <XCircle className="w-4 h-4 mr-2" />
          Decline
        </Button>
        <Button
          className="flex-1 h-12 rounded-xl bg-green-600 hover:bg-green-700 text-white"
          onClick={() => onAccept(ride.id)}
          disabled={isProcessing}
        >
          <CheckCircle className="w-4 h-4 mr-2" />
          Accept Ride
        </Button>
      </div>
    </motion.div>
  );
}