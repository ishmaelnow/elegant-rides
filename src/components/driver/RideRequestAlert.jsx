import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Navigation, DollarSign, Clock, Zap, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { calculateDistance } from "../utils/distanceCalculator";

export default function RideRequestAlert({ ride, driverLocation, onAccept, onDismiss, playSound }) {
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    // Play sound alert
    if (playSound) {
      const audio = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHWm98OKdTxANUKvm87FeFQc4kdfy0H4zBSV+zPLaizsIGGe48+yiVBIIRp/f8sFwJAUuhM/z1YU2Bhxqvu/mnVEPC1Cn6PSwXBYIPJHY8tGAMwUpfc3y3Ik5CRppu+/soVYUCkSf3/K+cyQGLoPO89SIMggbbLzw5aFSEQxPqOjyr10WCDmS2PLUgDUFK3zO8t+KOQkbbLzw5KBXFQ1Fnt/yv3YlBS2Dz/PQizoJHGq98OaiUhINUKjp8rJfFQg5kdny04I1Byt7zvPlijsJGmy88OSfVxQNRZ7f8r94JQVH");
      audio.volume = 0.6;
      audio.play().catch(() => {});
    }

    // Countdown timer
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onDismiss();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [playSound, onDismiss]);

  const distance = driverLocation
    ? calculateDistance(
        driverLocation.lat,
        driverLocation.lng,
        ride.pickup_lat,
        ride.pickup_lng
      )
    : null;

  const hasSurge = ride.notes?.includes("Surge");
  const surgeMatch = ride.notes?.match(/Surge ([\d.]+)x/);
  const surgeMultiplier = surgeMatch ? parseFloat(surgeMatch[1]) : 1.0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: -20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: -20 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white relative">
          <button
            onClick={onDismiss}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <h2 className="text-2xl font-bold mb-2">New Ride Request!</h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full">
              <Clock className="w-4 h-4" />
              <span className="font-semibold">{timeLeft}s</span>
            </div>
            {hasSurge && (
              <Badge className="bg-orange-500 hover:bg-orange-600 text-white flex items-center gap-1">
                <Zap className="w-3 h-3" />
                {surgeMultiplier.toFixed(1)}x Surge
              </Badge>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Fare and Distance */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-2xl p-4 text-center">
              <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-700">
                ${(ride.estimated_fare || 0).toFixed(2)}
              </p>
              <p className="text-xs text-green-600 mt-1">Estimated Fare</p>
            </div>

            {distance && (
              <div className="bg-blue-50 rounded-2xl p-4 text-center">
                <Navigation className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-blue-700">{distance.toFixed(1)} km</p>
                <p className="text-xs text-blue-600 mt-1">To Pickup</p>
              </div>
            )}
          </div>

          {/* Addresses */}
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-3 h-3 rounded-full bg-green-600"></div>
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">Pickup Location</p>
                <p className="text-sm font-semibold text-gray-900">{ride.pickup_address}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-3 h-3 rounded-full bg-red-600"></div>
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">Destination</p>
                <p className="text-sm font-semibold text-gray-900">{ride.destination_address}</p>
              </div>
            </div>
          </div>

          {/* Trip Info */}
          <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-xl">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">{ride.duration_min || "~"} min</span>
            </div>
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">{ride.distance_km?.toFixed(1) || "~"} km</span>
            </div>
            <Badge variant="outline" className="text-xs">
              {ride.ride_type || "economy"}
            </Badge>
          </div>

          {/* Rider Info */}
          {ride.rider_name && (
            <div className="flex items-center gap-3 py-3 px-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">
                {ride.rider_name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{ride.rider_name}</p>
                <p className="text-xs text-gray-500">Passenger</p>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 pt-0 flex gap-3">
          <Button
            variant="outline"
            onClick={onDismiss}
            className="flex-1 h-12 text-gray-600"
          >
            Decline
          </Button>
          <Button
            onClick={() => onAccept(ride.id)}
            className="flex-1 h-12 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            Accept Ride
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}