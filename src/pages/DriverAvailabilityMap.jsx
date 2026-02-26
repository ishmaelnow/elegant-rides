import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import LiveMap from "../components/map/LiveMap";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { Users, MapPin, TrendingUp, Clock } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { api } from "@/api";

const driverIcon = new L.DivIcon({
  html: `<div style="font-size:22px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));">🚗</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  className: "",
});

export default function DriverAvailabilityMap() {
  const [mapCenter, setMapCenter] = useState([40.7128, -74.006]);

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  // Available drivers — any authenticated user can read driver_profiles (RLS allows it)
  const { data: availableDrivers = [] } = useQuery({
    queryKey: ["available-drivers-map"],
    queryFn: async () => {
      const { data } = await supabase
        .from("driver_profiles")
        .select("id, email, vehicle_make, vehicle_model, vehicle_color, vehicle_type, rating, total_rides, current_lat, current_lng")
        .eq("is_available", true);
      return data || [];
    },
    enabled: !!user,
    refetchInterval: 10000,
  });

  // Active rides count (only what the current user can see via RLS)
  const { data: activeRides = [] } = useQuery({
    queryKey: ["active-rides-map"],
    queryFn: async () => {
      const { data } = await supabase
        .from("rides")
        .select("id, status, driver_id")
        .in("status", ["assigned", "arriving", "in_progress"]);
      return data || [];
    },
    enabled: !!user,
    refetchInterval: 10000,
  });

  const driversWithLocation = availableDrivers.filter((d) => d.current_lat && d.current_lng);
  const driversInRide = activeRides.length;
  const totalActive = availableDrivers.length + driversInRide;
  const utilization = totalActive > 0 ? Math.round((driversInRide / totalActive) * 100) : 0;

  // Centre map on available drivers
  useEffect(() => {
    if (driversWithLocation.length > 0) {
      const avgLat = driversWithLocation.reduce((s, d) => s + d.current_lat, 0) / driversWithLocation.length;
      const avgLng = driversWithLocation.reduce((s, d) => s + d.current_lng, 0) / driversWithLocation.length;
      if (avgLat && avgLng) setMapCenter([avgLat, avgLng]);
    }
  }, [driversWithLocation]);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-5">
          <h1 className="text-xl font-bold text-gray-900">Driver Availability Map</h1>
          <p className="text-sm text-gray-500 mt-0.5">Live driver positions · refreshes every 10s</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {[
            { icon: Users,     color: "bg-green-100 text-green-600",  label: "Available",  value: availableDrivers.length },
            { icon: TrendingUp, color: "bg-blue-100 text-blue-600",   label: "In Ride",    value: driversInRide },
            { icon: MapPin,    color: "bg-purple-100 text-purple-600", label: "Total Active", value: totalActive },
            { icon: Clock,     color: "bg-orange-100 text-orange-600", label: "Utilization", value: `${utilization}%` },
          ].map(({ icon: Icon, color, label, value }) => (
            <Card key={label} className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="text-xl font-bold text-gray-900">{value}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Map */}
        <Card className="overflow-hidden mb-4">
          <div className="h-[45vh] min-h-[280px]">
            <LiveMap center={mapCenter} zoom={12}>
              {driversWithLocation.map((driver) => (
                <Marker
                  key={driver.id}
                  position={[driver.current_lat, driver.current_lng]}
                  icon={driverIcon}
                >
                  <Popup>
                    <div className="text-center p-1 min-w-[120px]">
                      <p className="font-bold text-sm">
                        {driver.vehicle_make} {driver.vehicle_model}
                      </p>
                      {driver.vehicle_color && (
                        <p className="text-xs text-gray-500">{driver.vehicle_color}</p>
                      )}
                      <Badge className="bg-green-100 text-green-800 text-xs mt-1 mx-auto">
                        Available
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">
                        ⭐ {driver.rating?.toFixed(1) ?? "5.0"} · {driver.total_rides ?? 0} rides
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </LiveMap>
          </div>
        </Card>

        {/* Legend */}
        <Card className="p-4">
          <div className="flex items-center gap-5 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span className="text-xl">🚗</span>
              <span>Available driver</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <span>Online &amp; ready</span>
            </div>
          </div>
          {driversWithLocation.length === 0 && availableDrivers.length > 0 && (
            <p className="text-xs text-amber-600 mt-2">
              {availableDrivers.length} driver(s) online but haven't shared their location yet.
            </p>
          )}
          {availableDrivers.length === 0 && (
            <p className="text-xs text-gray-400 mt-2">No drivers online right now.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
