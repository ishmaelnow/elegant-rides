import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CreditCard, Wallet, Calendar, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import LocationInput from "./LocationInput";
import RideTypeSelector, { rideTypes } from "./RideTypeSelector";
import { SurgeInfoCard } from "../surge/SurgePricingBadge";
import { applySurgeToFare } from "../utils/surgeCalculator";
import ScheduleRidePanel from "./ScheduleRidePanel";
import RidePreferencesPanel from "./RidePreferencesPanel";

const paymentMethods = [
  { id: "card", label: "Card", icon: CreditCard },
  { id: "wallet", label: "Wallet", icon: Wallet },
];

export default function BookingPanel({ onBook, isBooking, surgeMultiplier = 1.0, riderPreferences, savedPlaces = [], walletBalance = 0 }) {
  const [pickup, setPickup] = useState(null);
  const [destination, setDestination] = useState(null);
  const [rideType, setRideType] = useState("economy");
  const [payment, setPayment] = useState("card");
  const [step, setStep] = useState(1); // 1: location, 2: ride type
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [scheduledTime, setScheduledTime] = useState(null);
  const [preferences, setPreferences] = useState(riderPreferences || {});

  const baseFare = (() => {
    if (!pickup || !destination) return 12;
    const R = 6371;
    const dLat = ((destination.lat - pickup.lat) * Math.PI) / 180;
    const dLon = ((destination.lng - pickup.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((pickup.lat * Math.PI) / 180) *
        Math.cos((destination.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.max(5, dist * 1.5 + 3);
  })();

  const selectedType = rideTypes.find((t) => t.id === rideType);
  const baseFareWithType = baseFare * (selectedType?.multiplier || 1);
  const estimatedFare = applySurgeToFare(baseFareWithType, surgeMultiplier).toFixed(2);
  const estimatedDuration = Math.max(5, Math.round(baseFare / 1.5 * 2.5));

  const handleBook = () => {
    onBook({
      pickup,
      destination,
      rideType,
      payment,
      estimatedFare: parseFloat(estimatedFare),
      estimatedDuration,
      distanceKm: parseFloat((baseFare / 1.5).toFixed(1)),
      surgeMultiplier,
      scheduledTime,
      preferences: Object.keys(preferences).length > 0 ? preferences : null,
    });
  };

  const handleSchedule = (dateTime) => {
    setScheduledTime(dateTime);
    setShowScheduleModal(false);
  };

  const handleSavePreferences = (prefs) => {
    setPreferences(prefs);
    setShowPreferencesModal(false);
  };

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-white rounded-t-3xl shadow-2xl border-t border-gray-100"
    >
      <div className="flex items-center justify-center pt-3 pb-1">
        <div className="w-10 h-1 rounded-full bg-gray-200" />
      </div>

      <div className="px-6 pb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {step === 1 ? "Where to?" : "Choose your ride"}
        </h2>

        {step === 1 && (
          <div className="space-y-3">
            <LocationInput
              label="Pickup"
              placeholder="Enter pickup location"
              value={pickup?.address}
              onChange={setPickup}
              icon="pickup"
              savedPlaces={savedPlaces}
            />
            <div className="relative flex items-center justify-center my-0.5">
              <div className="ml-[9px] w-0.5 h-3 bg-gray-200" />
            </div>
            <LocationInput
              label="Destination"
              placeholder="Where are you going?"
              value={destination?.address}
              onChange={setDestination}
              icon="destination"
              savedPlaces={savedPlaces}
            />
            <Button
              className="w-full h-14 rounded-2xl bg-gray-900 hover:bg-gray-800 text-white text-base font-semibold mt-4"
              disabled={!pickup || !destination}
              onClick={() => setStep(2)}
            >
              Choose Ride
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <SurgeInfoCard multiplier={surgeMultiplier} />
            <RideTypeSelector selected={rideType} onSelect={setRideType} baseFare={baseFare} surgeMultiplier={surgeMultiplier} />

            {/* Payment method */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Payment
              </p>
              <div className="flex gap-2">
                {paymentMethods.map((pm) => {
                  const Icon = pm.icon;
                  const isWallet = pm.id === "wallet";
                  return (
                    <button
                      key={pm.id}
                      onClick={() => setPayment(pm.id)}
                      className={cn(
                        "flex-1 flex flex-col items-center justify-center gap-0.5 py-3 rounded-xl border-2 transition-all text-sm font-medium",
                        payment === pm.id
                          ? "border-blue-500 bg-blue-50 text-blue-600"
                          : "border-gray-100 text-gray-500 hover:bg-gray-50"
                      )}
                    >
                      <span className="flex items-center gap-1.5">
                        <Icon className="w-4 h-4" />
                        {pm.label}
                      </span>
                      {isWallet && (
                        <span className="text-xs opacity-70">${walletBalance.toFixed(2)}</span>
                      )}
                    </button>
                  );
                })}
              </div>
              {payment === "wallet" && walletBalance < parseFloat(estimatedFare) && (
                <p className="text-xs text-red-500 mt-2">
                  Insufficient balance (${walletBalance.toFixed(2)}). Add funds in your Wallet before booking.
                </p>
              )}
            </div>

            {/* Options */}
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="h-11 rounded-xl"
                onClick={() => setShowScheduleModal(true)}
              >
                <Calendar className="w-4 h-4 mr-2" />
                {scheduledTime ? "Scheduled" : "Schedule"}
              </Button>
              <Button
                variant="outline"
                className="h-11 rounded-xl"
                onClick={() => setShowPreferencesModal(true)}
              >
                <Settings className="w-4 h-4 mr-2" />
                Preferences
              </Button>
            </div>

            {scheduledTime && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
                <p className="text-xs text-blue-900">
                  📅 {scheduledTime.toLocaleString()}
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="rounded-xl h-14 px-6"
                onClick={() => setStep(1)}
              >
                Back
              </Button>
              <Button
                className="flex-1 h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold"
                onClick={handleBook}
                disabled={isBooking || (payment === "wallet" && walletBalance < parseFloat(estimatedFare))}
              >
                {isBooking ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Booking...
                  </div>
                ) : scheduledTime ? (
                  `Schedule ${selectedType?.name} · $${estimatedFare}`
                ) : (
                  `Book ${selectedType?.name} · $${estimatedFare}`
                )}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <Dialog open={showScheduleModal} onOpenChange={setShowScheduleModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule Your Ride</DialogTitle>
          </DialogHeader>
          <ScheduleRidePanel
            onSchedule={handleSchedule}
            onCancel={() => setShowScheduleModal(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={showPreferencesModal} onOpenChange={setShowPreferencesModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ride Preferences</DialogTitle>
          </DialogHeader>
          <RidePreferencesPanel
            defaultPreferences={preferences}
            onSave={handleSavePreferences}
            onCancel={() => setShowPreferencesModal(false)}
          />
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}