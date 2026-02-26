import { useState, useEffect } from "react";

/**
 * Simulates driver GPS movement for an active ride.
 * Extracted verbatim from Home.jsx — same interpolation logic and intervals.
 *
 * @param {object|null} activeRide - The current active ride entity
 * @returns {{ lat: number, lng: number }|null} Simulated driver position
 */
export function useDriverLocation(activeRide) {
  const [driverLocation, setDriverLocation] = useState(null);

  useEffect(() => {
    if (
      activeRide &&
      activeRide.pickup_lat &&
      (activeRide.status === "assigned" || activeRide.status === "arriving")
    ) {
      const offset = () => (Math.random() - 0.5) * 0.01;
      setDriverLocation({
        lat: activeRide.pickup_lat + offset() + 0.005,
        lng: activeRide.pickup_lng + offset() + 0.005,
      });
      const interval = setInterval(() => {
        setDriverLocation((prev) =>
          prev
            ? {
                lat: prev.lat + (activeRide.pickup_lat - prev.lat) * 0.1 + offset() * 0.1,
                lng: prev.lng + (activeRide.pickup_lng - prev.lng) * 0.1 + offset() * 0.1,
              }
            : null
        );
      }, 3000);
      return () => clearInterval(interval);
    } else if (
      activeRide &&
      activeRide.status === "in_progress" &&
      activeRide.destination_lat
    ) {
      setDriverLocation({ lat: activeRide.pickup_lat, lng: activeRide.pickup_lng });
      const interval = setInterval(() => {
        setDriverLocation((prev) =>
          prev
            ? {
                lat: prev.lat + (activeRide.destination_lat - prev.lat) * 0.05,
                lng: prev.lng + (activeRide.destination_lng - prev.lng) * 0.05,
              }
            : null
        );
      }, 3000);
      return () => clearInterval(interval);
    } else {
      setDriverLocation(null);
    }
  }, [activeRide?.id, activeRide?.status]);

  return driverLocation;
}
