import React from "react";
import { motion } from "framer-motion";
import { MessageSquare, Star, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import ChatButton from "../chat/ChatButton";

const statusConfig = {
  requested: {
    label: "Finding your driver",
    color: "bg-amber-500",
    textColor: "text-amber-700",
    bgColor: "bg-amber-50",
    pulse: true,
  },
  assigned: {
    label: "Driver assigned",
    color: "bg-blue-500",
    textColor: "text-blue-700",
    bgColor: "bg-blue-50",
    pulse: true,
  },
  arriving: {
    label: "Driver on the way",
    color: "bg-purple-500",
    textColor: "text-purple-700",
    bgColor: "bg-purple-50",
    pulse: true,
  },
  in_progress: {
    label: "En route",
    color: "bg-green-500",
    textColor: "text-green-700",
    bgColor: "bg-green-50",
    pulse: false,
  },
  completed: {
    label: "Ride completed",
    color: "bg-emerald-500",
    textColor: "text-emerald-700",
    bgColor: "bg-emerald-50",
    pulse: false,
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-red-500",
    textColor: "text-red-700",
    bgColor: "bg-red-50",
    pulse: false,
  },
};

export default function RideStatusCard({ ride, driver, onMessage, onCancel, onRate }) {
  if (!ride) return null;

  const status = statusConfig[ride.status] || statusConfig.requested;

  // Resolve driver info: prefer explicit driver prop, fall back to ride fields
  const driverName = driver?.name || ride.driver_name || ride.driverName;
  const driverRating = driver?.rating ?? ride.driverRating;
  const vehicleInfo = driver
    ? `${driver.vehicle_color || ""} ${driver.vehicle_make || ""} ${driver.vehicle_model || ""}`.trim()
    : ride.vehicleInfo || null;
  const licensePlate = driver?.license_plate || ride.licensePlate || ride.license_plate;

  const showDriverCard = !!driverName && ride.status !== "requested";
  const fare = ride.status === "completed"
    ? (ride.final_fare ?? ride.finalFare ?? ride.estimated_fare ?? ride.estimatedFare)
    : (ride.estimated_fare ?? ride.estimatedFare);

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="bg-white rounded-t-3xl shadow-2xl border-t border-gray-100"
    >
      {/* Drag handle */}
      <div className="flex items-center justify-center pt-3 pb-1">
        <div className="w-10 h-1 rounded-full bg-gray-200" />
      </div>

      <div className="px-6 pb-6">
        {/* Status */}
        <div className="flex items-center justify-between mb-4">
          <Badge className={cn("px-3 py-1.5 text-xs font-semibold border-0", status.bgColor, status.textColor)}>
            <div className={cn("w-2 h-2 rounded-full mr-2", status.color, status.pulse && "animate-pulse")} />
            {status.label}
          </Badge>
          {ride.status === "in_progress" && ride.duration_min && (
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              ~{ride.duration_min} min
            </span>
          )}
        </div>

        {/* Driver card */}
        {showDriverCard && (
          <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-2xl">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-lg font-bold shadow-sm flex-shrink-0">
              {driverName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 truncate">{driverName}</p>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                {driverRating && (
                  <>
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span className="text-sm text-gray-600">{Number(driverRating).toFixed(1)}</span>
                    <span className="text-xs text-gray-300">·</span>
                  </>
                )}
                {vehicleInfo && (
                  <span className="text-xs text-gray-500 truncate">{vehicleInfo}</span>
                )}
                {licensePlate && (
                  <span className="text-xs text-gray-400 font-mono">{licensePlate}</span>
                )}
              </div>
            </div>
            {ride.status !== "completed" && (
              <Button size="icon" variant="outline" className="rounded-full h-10 w-10 flex-shrink-0" onClick={onMessage}>
                <MessageSquare className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}

        {/* Waiting animation for requested */}
        {ride.status === "requested" && (
          <div className="flex items-center justify-center gap-3 py-3 mb-4">
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
            <span className="text-sm text-gray-500">Searching for nearby drivers…</span>
          </div>
        )}

        {/* Route */}
        <div className="space-y-3 mb-4">
          <div className="flex items-start gap-3">
            <div className="mt-1.5 w-3 h-3 rounded-full bg-blue-500 ring-[3px] ring-blue-100 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Pickup</p>
              <p className="text-sm text-gray-700 leading-tight">{ride.pickup_address}</p>
            </div>
          </div>
          <div className="ml-[5px] w-0.5 h-4 bg-gray-200" />
          <div className="flex items-start gap-3">
            <div className="mt-1.5 w-3 h-3 rounded-full bg-green-500 ring-[3px] ring-green-100 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Drop-off</p>
              <p className="text-sm text-gray-700 leading-tight">{ride.destination_address}</p>
            </div>
          </div>
        </div>

        {/* Fare */}
        <div className="flex items-center justify-between py-3 border-t border-gray-100 mb-3">
          <span className="text-sm text-gray-500">
            {ride.status === "completed" ? "Final fare" : "Estimated fare"}
          </span>
          <span className="text-xl font-bold text-gray-900">
            ${Number(fare || 0).toFixed(2)}
          </span>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          {ride.status !== "requested" && ride.status !== "completed" && (
            <ChatButton
              rideId={ride.id}
              onClick={onMessage}
              className="w-full rounded-xl h-12"
            />
          )}
          {(ride.status === "requested" || ride.status === "assigned" || ride.status === "arriving") && (
            <Button
              variant="outline"
              className="w-full rounded-xl h-12 text-red-600 border-red-200 hover:bg-red-50"
              onClick={onCancel}
            >
              <X className="w-4 h-4 mr-2" />
              Cancel Ride
            </Button>
          )}
          {ride.status === "completed" && !ride.rider_rating && (
            <Button
              className="w-full rounded-xl h-12 bg-amber-500 hover:bg-amber-600 text-white font-semibold"
              onClick={onRate}
            >
              <Star className="w-4 h-4 mr-2 fill-white" />
              Rate your ride
            </Button>
          )}
          {ride.status === "completed" && ride.rider_rating && (
            <div className="flex items-center justify-center gap-2 py-2 text-sm text-gray-500">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              You rated this ride {ride.rider_rating}/5
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
