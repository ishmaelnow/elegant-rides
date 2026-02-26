import React, { useState, useEffect, useRef, useCallback } from "react";
import { Geolocation } from "@capacitor/geolocation";
import { startAlertSound, stopAlertSound } from "@/lib/sounds";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Car, Settings, Bot, TrendingUp, DollarSign, Clock, Star } from "lucide-react";
import { createPageUrl } from "../utils";
import { Button } from "@/components/ui/button";
import LiveMap from "../components/map/LiveMap";
import RideRequestCard from "../components/driver/RideRequestCard";
import ActiveRideCard from "../components/driver/ActiveRideCard";
import EarningsSummary from "../components/driver/EarningsSummary";
import AvailabilityToggle from "../components/driver/AvailabilityToggle";
import ChatPanel from "../components/chat/ChatPanel";
import SurgeEarningsCard from "../components/driver/SurgeEarningsCard";
import RideRequestAlert from "../components/driver/RideRequestAlert";
import AlertSettingsModal from "../components/driver/AlertSettingsModal";
import InAppNavigation from "../components/navigation/InAppNavigation";
import SupportChatbot from "../components/driver/SupportChatbot";
import { toast } from "sonner";
import { filterRidesByProximityAndPreferences } from "../components/utils/distanceCalculator";
import { calculateSurgeMultiplier } from "../components/utils/surgeCalculator";
import { api } from "@/api";
import { normalizeRide, normalizeDriverProfile } from "@/api/normalizers";

export default function DriverDashboard() {
  const [showChat, setShowChat] = useState(false);
  const [showAlertSettings, setShowAlertSettings] = useState(false);
  const [showNavigation, setShowNavigation] = useState(false);
  const [showSupportChat, setShowSupportChat] = useState(false);
  const [alertRide, setAlertRide] = useState(null);
  const [lastSurgeMultiplier, setLastSurgeMultiplier] = useState(1.0);
  const shownRideIdsRef = useRef(new Set());
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  // Driver profile
  const { data: rawProfile } = useQuery({
    queryKey: ["my-driver-profile", user?.email],
    queryFn: () => api.drivers.getProfile(),
    enabled: !!user?.email,
  });
  const driverProfile = normalizeDriverProfile(rawProfile);

  // Redirect to onboarding if no profile
  useEffect(() => {
    if (user?.role === "driver" && rawProfile === null) {
      const timer = setTimeout(() => {
        window.location.href = createPageUrl("DriverOnboarding");
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [user, rawProfile]);

  // Stop alert sound on unmount
  useEffect(() => () => stopAlertSound(), []);

  // Available ride requests — poll every 5s when online
  const { data: rawRideRequests = [] } = useQuery({
    queryKey: ["ride-requests"],
    queryFn: () => api.rides.available(),
    enabled: !!driverProfile?.is_available,
    refetchInterval: 5000,
  });

  // Active ride — poll every 5s; keep previous data visible during refetch
  const { data: rawActiveRide } = useQuery({
    queryKey: ["my-active-ride", user?.email],
    queryFn: () => api.rides.driverActive(),
    enabled: !!user?.email,
    refetchInterval: 5000,
    placeholderData: (prev) => prev,
  });
  const activeRide = normalizeRide(rawActiveRide);

  // All rides for earnings
  const { data: rawAllRides = [] } = useQuery({
    queryKey: ["my-all-rides", user?.email],
    queryFn: () => api.rides.history({ role: "driver" }),
    enabled: !!user?.email,
  });
  const allRides = rawAllRides.map(normalizeRide);

  // Filter requests by proximity & preferences
  const rideRequests = filterRidesByProximityAndPreferences(
    rawRideRequests.map(normalizeRide),
    driverProfile
  );

  const surgeMultiplier = calculateSurgeMultiplier(rawRideRequests.length, 3);

  const alertSettings = driverProfile?.alert_settings || {
    sound_enabled: true,
    vibration_enabled: true,
    min_fare: 0,
    max_pickup_distance_km: 15,
    priority_ride_types: [],
    surge_notifications: true,
  };

  // Surge notifications
  useEffect(() => {
    if (!driverProfile?.is_available || !alertSettings.surge_notifications) return;
    if (lastSurgeMultiplier < 1.5 && surgeMultiplier >= 1.5) {
      toast.info("Surge Pricing Active!", {
        description: `${surgeMultiplier.toFixed(1)}x multiplier — Higher fares available now!`,
        duration: 8000,
      });
      if (alertSettings.vibration_enabled && "vibrate" in navigator) navigator.vibrate([200, 100, 200]);
    }
    setLastSurgeMultiplier(surgeMultiplier);
  }, [surgeMultiplier]);

  // Alert on new ride request
  useEffect(() => {
    if (!driverProfile?.is_available) return;
    rideRequests.forEach((ride) => {
      if (shownRideIdsRef.current.has(ride.id)) return;
      shownRideIdsRef.current.add(ride.id);

      const fare = ride.estimated_fare || 0;
      if (fare < (alertSettings.min_fare || 0)) return;

      setAlertRide(ride);
      if (alertSettings.sound_enabled) startAlertSound();
      if (alertSettings.vibration_enabled && "vibrate" in navigator) navigator.vibrate([300, 100, 300]);
      toast.success("New ride request!", {
        description: `$${fare.toFixed(2)} · ${ride.pickup_address}`,
        duration: 4000,
      });
    });
  }, [rideRequests]);

  // Mutations
  const toggleAvailability = useMutation({
    mutationFn: () => api.drivers.toggleAvailability(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-driver-profile"] });
      queryClient.invalidateQueries({ queryKey: ["ride-requests"] });
    },
  });

  const acceptRide = useMutation({
    mutationFn: (rideId) => api.rides.accept(rideId),
    onSuccess: (_, rideId) => {
      const ride = rideRequests.find((r) => r.id === rideId) || alertRide;
      setAlertRide(null);
      stopAlertSound();
      toast.success("Ride accepted!", { description: `Pickup: ${ride?.pickup_address}` });
      queryClient.invalidateQueries({ queryKey: ["ride-requests"] });
      queryClient.invalidateQueries({ queryKey: ["my-active-ride"] });
    },
    onError: (error) => {
      toast.error("Failed to accept ride", { description: error.message });
    },
  });

  const rejectRide = useMutation({
    mutationFn: async (rideId) => {
      shownRideIdsRef.current.add(rideId);
    },
    onSuccess: () => {
      setAlertRide(null);
      stopAlertSound();
      queryClient.invalidateQueries({ queryKey: ["ride-requests"] });
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ rideId, status }) => api.rides.updateStatus(rideId, status),
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["my-active-ride"] });
      queryClient.invalidateQueries({ queryKey: ["my-all-rides"] });
      if (status === "completed") toast.success("Ride completed! Great job.");
      if (status === "arriving") toast.info("Marked as arrived at pickup.");
      if (status === "in_progress") toast.info("Ride started!");
    },
    onError: (error) => {
      toast.error("Failed to update ride status", { description: error.message });
    },
  });

  const cancelRide = useMutation({
    mutationFn: ({ reason, penalty }) =>
      api.rides.cancel(activeRide?.id, { reason, cancellationFee: penalty }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-active-ride"] });
      queryClient.invalidateQueries({ queryKey: ["my-all-rides"] });
      toast.info("Ride cancelled.");
    },
    onError: (error) => {
      toast.error("Failed to cancel ride", { description: error.message });
    },
  });

  const saveAlertSettings = useMutation({
    mutationFn: (settings) => api.drivers.updateAlertSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-driver-profile"] });
      toast.success("Alert settings saved");
    },
  });

  // GPS tracking — push location every 10s when online or on an active ride
  useEffect(() => {
    const isTracking = driverProfile?.is_available || !!activeRide;
    if (!isTracking) return;

    const pushLocation = async () => {
      try {
        const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 });
        api.drivers.updateLocation(pos.coords.latitude, pos.coords.longitude);
      } catch (_) {}
    };

    pushLocation();
    const interval = setInterval(pushLocation, 10000);
    return () => clearInterval(interval);
  }, [driverProfile?.is_available, !!activeRide]);

  // Map data
  const mapPickup = activeRide
    ? { lat: activeRide.pickup_lat, lng: activeRide.pickup_lng, address: activeRide.pickup_address }
    : null;
  const mapDest = activeRide
    ? { lat: activeRide.destination_lat, lng: activeRide.destination_lng, address: activeRide.destination_address }
    : null;
  const route =
    mapPickup && mapDest
      ? [
          [mapPickup.lat, mapPickup.lng],
          [mapPickup.lat + (mapDest.lat - mapPickup.lat) * 0.3, mapPickup.lng + (mapDest.lng - mapPickup.lng) * 0.5 + 0.003],
          [mapPickup.lat + (mapDest.lat - mapPickup.lat) * 0.7, mapPickup.lng + (mapDest.lng - mapPickup.lng) * 0.5 - 0.002],
          [mapDest.lat, mapDest.lng],
        ]
      : null;

  // Quick stats for header
  const completedRides = allRides.filter((r) => r.status === "completed");
  const todayRides = completedRides.filter(
    (r) => new Date(r.created_date).toDateString() === new Date().toDateString()
  );
  const todayEarnings = todayRides.reduce((sum, r) => sum + (r.estimated_fare || 0), 0);

  if (!user) return null;

  const driverFirstName = driverProfile?.full_name?.split(" ")[0] || user?.fullName?.split(" ")[0] || "Driver";

  // Active ride: plain scrollable layout — no map overlay, no absolute positioning
  if (activeRide) {
    return (
      <div className="flex-1 overflow-y-auto bg-gray-50 pb-24">
        <div className="max-w-2xl mx-auto px-4 pt-4">
          <ActiveRideCard
            ride={activeRide}
            isUpdating={updateStatus.isPending}
            onUpdateStatus={(id, status) => updateStatus.mutate({ rideId: id, status })}
            onMessage={() => setShowChat(true)}
            onCancel={(reason, penalty) => cancelRide.mutate({ reason, penalty })}
            preferredNavApp={driverProfile?.preferred_navigation_app || "google"}
          />
        </div>

        <AnimatePresence>
          {showChat && (
            <ChatPanel
              rideId={activeRide.id}
              otherUserName={activeRide.rider_name}
              onClose={() => setShowChat(false)}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-5">

          {/* Driver header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-gray-400 font-medium">Good {getTimeGreeting()}</p>
              <h1 className="text-xl font-bold text-gray-900">{driverFirstName}</h1>
            </div>
            <div className="flex items-center gap-2">
              {todayEarnings > 0 && (
                <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 rounded-full px-3 py-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-green-600" />
                  <span className="text-sm font-semibold text-green-700">${todayEarnings.toFixed(2)} today</span>
                </div>
              )}
              <Button variant="outline" size="icon" onClick={() => setShowSupportChat(true)} className="h-10 w-10 rounded-xl bg-blue-50 hover:bg-blue-100 border-blue-200">
                <Bot className="w-4 h-4 text-blue-600" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => setShowAlertSettings(true)} className="h-10 w-10 rounded-xl">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <AvailabilityToggle
            isAvailable={driverProfile?.is_available || false}
            onToggle={() => toggleAvailability.mutate()}
            isUpdating={toggleAvailability.isPending}
          />

          {driverProfile?.is_available ? (
            <>
              <SurgeEarningsCard surgeMultiplier={surgeMultiplier} />
              <div className="mt-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-bold text-gray-900">Ride Requests</h2>
                  {rideRequests.length > 0 && (
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                      {rideRequests.length} new
                    </span>
                  )}
                </div>
                <AnimatePresence>
                  {rideRequests.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-10 bg-white rounded-2xl border border-gray-100">
                      <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Car className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="font-medium text-gray-600 mb-1">No requests yet</p>
                      <p className="text-sm text-gray-400">Waiting for nearby riders…</p>
                    </motion.div>
                  ) : (
                    rideRequests.map((ride) => (
                      <RideRequestCard key={ride.id} ride={ride} onAccept={(id) => acceptRide.mutate(id)} onReject={(id) => rejectRide.mutate(id)} isProcessing={acceptRide.isPending} />
                    ))
                  )}
                </AnimatePresence>
              </div>
              <div className="mt-5">
                <h2 className="text-base font-bold text-gray-900 mb-3">Earnings Summary</h2>
                <EarningsSummary rides={allRides} />
              </div>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-4">
              <div className="bg-gray-50 rounded-2xl p-5 text-center border border-gray-100">
                <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Car className="w-7 h-7 text-gray-400" />
                </div>
                <p className="font-semibold text-gray-700 mb-1">You're offline</p>
                <p className="text-sm text-gray-400">Toggle online above to start receiving ride requests</p>
              </div>
              {completedRides.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  <StatCard label="Today" value={`$${todayEarnings.toFixed(0)}`} sub={`${todayRides.length} rides`} color="text-green-600" bg="bg-green-50" />
                  <StatCard label="Total rides" value={completedRides.length} sub="completed" color="text-blue-600" bg="bg-blue-50" />
                  <StatCard label="Avg fare" value={`$${(completedRides.reduce((s, r) => s + (r.estimated_fare || 0), 0) / completedRides.length).toFixed(0)}`} sub="per ride" color="text-purple-600" bg="bg-purple-50" />
                </div>
              )}
              {completedRides.length > 0 && (
                <div className="mt-1">
                  <h2 className="text-base font-bold text-gray-900 mb-3">Earnings Summary</h2>
                  <EarningsSummary rides={allRides} />
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Ride Request Alert */}
      <AnimatePresence>
        {alertRide && (
          <RideRequestAlert
            ride={alertRide}
            driverLocation={
              driverProfile?.current_lat && driverProfile?.current_lng
                ? { lat: driverProfile.current_lat, lng: driverProfile.current_lng }
                : null
            }
            onAccept={(id) => acceptRide.mutate(id)}
            onDismiss={() => setAlertRide(null)}
            playSound={alertSettings.sound_enabled}
          />
        )}
      </AnimatePresence>

      {/* Alert Settings */}
      {showAlertSettings && (
        <AlertSettingsModal
          settings={alertSettings}
          onSave={(settings) => saveAlertSettings.mutate(settings)}
          onClose={() => setShowAlertSettings(false)}
        />
      )}

      {/* Support Chatbot */}
      <AnimatePresence>
        {showSupportChat && <SupportChatbot onClose={() => setShowSupportChat(false)} />}
      </AnimatePresence>
    </div>
  );
}

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

function StatCard({ label, value, sub, color, bg }) {
  return (
    <div className={`rounded-2xl p-4 ${bg} border border-white`}>
      <p className="text-xs text-gray-500 font-medium mb-1">{label}</p>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </div>
  );
}
