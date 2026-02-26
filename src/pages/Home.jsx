import React, { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { toast } from "sonner";

import { api } from "@/api";
import { normalizeRide } from "@/api/normalizers";
import LiveMap from "@/components/map/LiveMap";
import BookingPanel from "@/components/ride/BookingPanel";
import RideStatusCard from "@/components/ride/RideStatusCard";
import RatingModal from "@/components/ride/RatingModal";
import ChatPanel from "@/components/chat/ChatPanel";
import CancellationModal from "@/components/ride/CancellationModal";
import StripePaymentModal from "@/components/payments/StripePaymentModal";

export default function Home() {
  const queryClient = useQueryClient();

  const [showChat, setShowChat] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showCardPayment, setShowCardPayment] = useState(false);
  const [pendingBookingData, setPendingBookingData] = useState(null);

  // Current user (provided by AuthContext — will redirect to /Login if not set)
  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  // Active ride — poll every 3s; keep previous data visible during refetch
  const { data: rawActiveRide } = useQuery({
    queryKey: ["active-ride", user?.email],
    queryFn: () => api.rides.active(),
    enabled: !!user?.email,
    retry: false,
    refetchInterval: 3000,
    placeholderData: (prev) => prev,
  });
  const activeRide = normalizeRide(rawActiveRide);

  // Wallet balance for payment validation
  const { data: walletData } = useQuery({
    queryKey: ["wallet", user?.email],
    queryFn: () => api.wallet.get(),
    enabled: !!user?.email,
  });
  const walletBalance = walletData?.balance ?? 0;

  // Book ride
  const bookRide = useMutation({
    mutationFn: async (data) => {
      const payload = {
        pickup: data.pickup,
        destination: data.destination,
        // Map UI ride type names to backend enum: standard | comfort | xl
        rideType: ({ economy: "standard", standard: "standard", comfort: "comfort", premium: "comfort", xl: "xl" }[
          (data.rideType || "standard").toLowerCase()
        ] || "standard"),
        paymentMethod: (data.payment === "wallet" ? "wallet" : "card"),
        estimatedFare: Number(data.estimatedFare ?? data.estimatedFareAmount ?? 12.5),
        distanceKm: Number(data.distanceKm ?? 3.2),
        durationMin: Number(data.estimatedDuration ?? data.durationMin ?? 9),
        scheduledTime: data.scheduledTime ? new Date(data.scheduledTime).toISOString() : null,
        preferences: data.preferences || {},
      };
      return api.rides.create(payload);
    },
    onSuccess: (result, variables) => {
      toast.success("Ride booked!", { description: "Looking for a nearby driver…" });
      queryClient.invalidateQueries({ queryKey: ["active-ride"] });
      if (variables.payment === "wallet") {
        api.wallet.deductFunds(variables.estimatedFare, result.id)
          .then(() => queryClient.invalidateQueries({ queryKey: ["wallet"] }))
          .catch(() => {});
      }
    },
    onError: (err) => {
      toast.error("Booking failed", { description: String(err.message || err) });
    },
  });

  // Payment-gated booking handler
  const handleBook = (data) => {
    if (data.payment === "card") {
      setPendingBookingData(data);
      setShowCardPayment(true);
    } else {
      // Wallet — double-check balance before mutating
      if (walletBalance < (data.estimatedFare ?? 0)) {
        toast.error("Insufficient wallet balance", {
          description: `You need $${(data.estimatedFare ?? 0).toFixed(2)} but only have $${walletBalance.toFixed(2)}.`,
        });
        return;
      }
      bookRide.mutate(data);
    }
  };

  const handleCardPaymentSuccess = () => {
    setShowCardPayment(false);
    if (pendingBookingData) {
      bookRide.mutate(pendingBookingData);
      setPendingBookingData(null);
    }
  };

  // Cancel ride
  const cancelRide = useMutation({
    mutationFn: async () => {
      return api.rides.cancel(activeRide?.id, { reason: "rider_request" });
    },
    onSuccess: () => {
      toast.info("Ride cancelled");
      setShowCancelModal(false);
      queryClient.invalidateQueries({ queryKey: ["active-ride"] });
    },
    onError: (err) => {
      toast.error("Cancel failed", { description: String(err.message || err) });
    },
  });

  // Rate ride
  const rateRide = useMutation({
    mutationFn: async ({ rating, tip, feedback }) => {
      return api.rides.rate({ rideId: activeRide?.id, rating, tip, feedback });
    },
    onSuccess: () => {
      toast.success("Thanks for your rating!");
      setShowRating(false);
      queryClient.invalidateQueries({ queryKey: ["active-ride"] });
      queryClient.invalidateQueries({ queryKey: ["my-rides"] });
    },
    onError: (err) => {
      toast.error("Rating failed", { description: String(err.message || err) });
    },
  });

  // Poll driver location when ride is active
  const { data: driverLocation } = useQuery({
    queryKey: ["driver-location", activeRide?.driver_id],
    queryFn: () => api.drivers.getDriverLocation(activeRide.driver_id),
    enabled: !!activeRide?.driver_id && ["assigned", "arriving", "in_progress"].includes(activeRide?.status),
    refetchInterval: 5000,
  });

  // Map route — use normalised flat fields (pickup_lat etc.) so this works
  // whether the ride object came from the DB or was already normalised
  const mapPickup = activeRide?.pickup_lat != null
    ? { lat: activeRide.pickup_lat, lng: activeRide.pickup_lng, address: activeRide.pickup_address }
    : (activeRide?.pickup ?? null);
  const mapDest = activeRide?.destination_lat != null
    ? { lat: activeRide.destination_lat, lng: activeRide.destination_lng, address: activeRide.destination_address }
    : (activeRide?.destination ?? null);
  const route = useMemo(() => {
    if (!mapPickup || !mapDest) return null;
    return [
      [mapPickup.lat, mapPickup.lng],
      [mapPickup.lat + (mapDest.lat - mapPickup.lat) * 0.3, mapPickup.lng + (mapDest.lng - mapPickup.lng) * 0.5 + 0.003],
      [mapPickup.lat + (mapDest.lat - mapPickup.lat) * 0.7, mapPickup.lng + (mapDest.lng - mapPickup.lng) * 0.5 - 0.002],
      [mapDest.lat, mapDest.lng],
    ];
  }, [mapPickup, mapDest]);

  return (
    <div className="h-screen w-full flex flex-col relative overflow-hidden bg-gray-100">
      {/* Map */}
      <div className="absolute inset-0 z-0">
        <LiveMap
          className="h-full w-full"
          center={driverLocation ? [driverLocation.lat, driverLocation.lng] : [40.7128, -74.006]}
          zoom={15}
          pickup={mapPickup}
          destination={mapDest}
          driverLocation={driverLocation ?? null}
          route={route}
        />
      </div>

      {/* Bottom panel */}
      <div className="absolute bottom-0 left-0 right-0 z-40 pb-16 md:pb-0">
        <AnimatePresence mode="wait">
          {activeRide && activeRide.status !== "cancelled" ? (
            <RideStatusCard
              key="status"
              ride={activeRide}
              driver={null}
              onMessage={() => setShowChat(true)}
              onCancel={() => setShowCancelModal(true)}
              onRate={() => setShowRating(true)}
            />
          ) : (
            <BookingPanel
              key="booking"
              onBook={handleBook}
              isBooking={bookRide.isPending}
              surgeMultiplier={1.0}
              walletBalance={walletBalance}
              riderPreferences={{
                temperature: null,
                music: null,
                conversation: null,
              }}
              savedPlaces={[
                user?.homeAddress && { name: "Home", address: user.homeAddress, lat: null, lng: null, _needsGeocode: true },
                user?.workAddress && { name: "Work", address: user.workAddress, lat: null, lng: null, _needsGeocode: true },
              ].filter(Boolean)}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Chat Panel */}
      <AnimatePresence>
        {showChat && activeRide && (
          <ChatPanel
            rideId={activeRide.id}
            otherUserName={activeRide.driver_name || activeRide.driverName || "Driver"}
            onClose={() => setShowChat(false)}
          />
        )}
      </AnimatePresence>

      {/* Cancellation Modal */}
      {showCancelModal && activeRide && (
        <CancellationModal
          ride={activeRide}
          onCancel={() => cancelRide.mutate()}
          onClose={() => setShowCancelModal(false)}
          isProcessing={cancelRide.isPending}
        />
      )}

      {/* Rating Modal */}
      {showRating && activeRide && (
        <RatingModal
          ride={activeRide}
          driver={null}
          onSubmit={(data) => rateRide.mutate(data)}
          onClose={() => setShowRating(false)}
        />
      )}

      {/* Card Payment Modal — collects payment before ride is created */}
      <AnimatePresence>
        {showCardPayment && pendingBookingData && (
          <StripePaymentModal
            amount={pendingBookingData.estimatedFare}
            description={`Ride · ${pendingBookingData.pickup?.address?.split(",")[0] ?? "Pickup"} → ${pendingBookingData.destination?.address?.split(",")[0] ?? "Destination"}`}
            onSuccess={handleCardPaymentSuccess}
            onClose={() => { setShowCardPayment(false); setPendingBookingData(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
