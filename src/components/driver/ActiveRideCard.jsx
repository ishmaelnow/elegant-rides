import React, { useState } from "react";
import { motion } from "framer-motion";
import { Phone, MessageSquare, Navigation, MapPin, CheckCircle, PlayCircle, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import DriverCancellationModal from "./DriverCancellationModal";
import ChatButton from "../chat/ChatButton";

const statusActions = {
  assigned: { label: "Start Driving to Pickup", next: "arriving", icon: PlayCircle, color: "bg-blue-600" },
  arriving: { label: "Arrived at Pickup", next: "in_progress", icon: CheckCircle, color: "bg-purple-600" },
  in_progress: { label: "Complete Ride", next: "completed", icon: CheckCircle, color: "bg-green-600" },
};

const navApps = {
  google: { name: "Google Maps", icon: "🗺️" },
  waze: { name: "Waze", icon: "🚗" },
  apple: { name: "Apple Maps", icon: "🍎" },
};

export default function ActiveRideCard({ ride, onUpdateStatus, onMessage, onCancel, preferredNavApp = "google", isUpdating = false }) {
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const action = statusActions[ride.status];

  const handleCancel = async (reason, penalty) => {
    setIsCancelling(true);
    await onCancel(reason, penalty);
    setIsCancelling(false);
    setShowCancelModal(false);
  };

  const openNavigation = (lat, lng, app = preferredNavApp) => {
    if (lat == null || lng == null) {
      return;
    }
    const urls = {
      google: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`,
      waze: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
      apple: `http://maps.apple.com/?daddr=${lat},${lng}&dirflg=d`,
    };
    window.open(urls[app] || urls.google, "_blank");
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-md p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <Badge className={cn("px-3 py-1 text-xs font-semibold capitalize", 
          ride.status === "assigned" && "bg-blue-50 text-blue-700",
          ride.status === "arriving" && "bg-purple-50 text-purple-700",
          ride.status === "in_progress" && "bg-green-50 text-green-700"
        )}>
          {ride.status === "in_progress" ? "On the way" : ride.status.replace("_", " ")}
        </Badge>
        <span className="text-xl font-bold text-gray-900">${ride.estimated_fare?.toFixed(2)}</span>
      </div>

      {/* Rider info */}
      <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-xl">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">
          {ride.rider_name?.charAt(0) || "R"}
        </div>
        <div className="flex-1">
          <p className="font-semibold text-gray-800">{ride.rider_name}</p>
          <p className="text-xs text-gray-400">Rider</p>
        </div>
        <div className="flex gap-2">
          <Button size="icon" variant="outline" className="rounded-full h-10 w-10">
            <Phone className="w-4 h-4" />
          </Button>
          <Button size="icon" variant="outline" className="rounded-full h-10 w-10" onClick={onMessage}>
            <MessageSquare className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Route */}
      <div className="space-y-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="mt-1 w-3 h-3 rounded-full bg-blue-500 ring-3 ring-blue-100 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-xs text-gray-400 font-medium">PICKUP</p>
            <p className="text-sm text-gray-700">{ride.pickup_address}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="mt-1 w-3 h-3 rounded-full bg-green-500 ring-3 ring-green-100 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-xs text-gray-400 font-medium">DROPOFF</p>
            <p className="text-sm text-gray-700">{ride.destination_address}</p>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      {(ride.status === "assigned" || ride.status === "arriving") && (
        <Button
          variant="outline"
          className="w-full h-11 rounded-xl mb-2 border-blue-200 text-blue-700 hover:bg-blue-50"
          onClick={() => openNavigation(ride.pickup_lat, ride.pickup_lng)}
        >
          <Navigation className="w-4 h-4 mr-2" />
          Navigate to Pickup ({navApps[preferredNavApp].icon} {navApps[preferredNavApp].name})
        </Button>
      )}
      {ride.status === "in_progress" && (
        <Button
          variant="outline"
          className="w-full h-11 rounded-xl mb-2 border-green-200 text-green-700 hover:bg-green-50"
          onClick={() => openNavigation(ride.destination_lat, ride.destination_lng)}
        >
          <Navigation className="w-4 h-4 mr-2" />
          Navigate to Destination ({navApps[preferredNavApp].icon} {navApps[preferredNavApp].name})
        </Button>
      )}

      {/* Action buttons */}
      <div className="space-y-2">
        {action && (
          <Button
            className={cn("w-full h-12 rounded-xl text-white", action.color)}
            onClick={() => onUpdateStatus(ride.id, action.next)}
            disabled={isUpdating}
          >
            {isUpdating
              ? <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              : <action.icon className="w-4 h-4 mr-2" />
            }
            {isUpdating ? "Updating…" : action.label}
          </Button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <ChatButton
            rideId={ride.id}
            onClick={onMessage}
            className="h-10 rounded-xl"
          />
          <Button
            variant="outline"
            className="h-10 rounded-xl text-red-600 border-red-200 hover:bg-red-50"
            onClick={() => setShowCancelModal(true)}
          >
            <XCircle className="w-4 h-4 mr-1" />
            Cancel
          </Button>
        </div>
      </div>

      {/* Cancellation Modal */}
      {showCancelModal && (
        <DriverCancellationModal
          ride={ride}
          onCancel={handleCancel}
          onClose={() => setShowCancelModal(false)}
          isProcessing={isCancelling}
        />
      )}
    </motion.div>
  );
}