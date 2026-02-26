import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Car, Calendar, Star, Clock, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import moment from "moment";
import { api } from "@/api";
import { normalizeRide } from "@/api/normalizers";

const statusStyles = {
  requested: "bg-amber-50 text-amber-700",
  assigned: "bg-blue-50 text-blue-700",
  arriving: "bg-purple-50 text-purple-700",
  in_progress: "bg-indigo-50 text-indigo-700",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
  scheduled: "bg-blue-50 text-blue-700",
};

export default function MyRides() {
  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  const { data: rawRides = [], isLoading } = useQuery({
    queryKey: ["my-rides", user?.email],
    queryFn: () => api.rides.history({ role: "rider" }),
    enabled: !!user?.email,
  });
  const rides = rawRides.map(normalizeRide);

  const scheduledRides = rides.filter((r) => r.status === "scheduled");
  const otherRides = rides.filter((r) => r.status !== "scheduled");

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Your Rides</h1>
        <p className="text-sm text-gray-500 mt-1">{rides.length} total rides</p>
      </div>

      {/* Scheduled Rides */}
      {scheduledRides.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Scheduled</h2>
          </div>
          <div className="space-y-3">
            {scheduledRides.map((ride) => (
              <div
                key={ride.id}
                className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl border-2 border-blue-200 p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-semibold text-blue-900">
                      {moment(ride.scheduled_time).format("MMM D, YYYY · h:mm A")}
                    </span>
                  </div>
                  <Badge className="bg-blue-600 text-white">Scheduled</Badge>
                </div>
                <div className="space-y-2 mb-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-1.5 w-2.5 h-2.5 rounded-full bg-blue-600 ring-2 ring-blue-200 flex-shrink-0" />
                    <p className="text-sm text-gray-800 line-clamp-1">{ride.pickup?.address}</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="mt-1.5 w-2.5 h-2.5 rounded-full bg-green-600 ring-2 ring-green-200 flex-shrink-0" />
                    <p className="text-sm text-gray-800 line-clamp-1">{ride.destination?.address}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-blue-200">
                  <span className="text-xs text-blue-700 font-medium capitalize">
                    {ride.ride_type} ride
                  </span>
                  <span className="text-lg font-bold text-blue-900">
                    ${(ride.estimated_fare || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {otherRides.length > 0 && (
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Ride History</h2>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-50 rounded-2xl h-32 animate-pulse" />
          ))}
        </div>
      ) : otherRides.length === 0 && scheduledRides.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Car className="w-7 h-7 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-600 mb-1">No rides yet</h3>
          <p className="text-sm text-gray-400">Your ride history will appear here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {otherRides.map((ride) => (
            <div
              key={ride.id}
              className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-xs text-gray-500">
                    {moment(ride.created_at).format("MMM D, YYYY · h:mm A")}
                  </span>
                </div>
                <Badge className={cn("text-xs font-medium", statusStyles[ride.status])}>
                  {ride.status?.replace("_", " ")}
                </Badge>
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex items-start gap-3">
                  <div className="mt-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 ring-2 ring-blue-100 flex-shrink-0" />
                  <p className="text-sm text-gray-700 line-clamp-1">{ride.pickup?.address}</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1.5 w-2.5 h-2.5 rounded-full bg-green-500 ring-2 ring-green-100 flex-shrink-0" />
                  <p className="text-sm text-gray-700 line-clamp-1">{ride.destination?.address}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <div className="flex items-center gap-4">
                  {ride.driver_name && (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600">
                        {ride.driver_name.charAt(0)}
                      </div>
                      <span className="text-xs text-gray-500">{ride.driver_name}</span>
                    </div>
                  )}
                  {ride.rider_rating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span className="text-xs text-gray-500">{ride.rider_rating}</span>
                    </div>
                  )}
                  {ride.distance_km && (
                    <span className="text-xs text-gray-400">{ride.distance_km} km</span>
                  )}
                </div>
                <span className="text-lg font-bold text-gray-800">
                  ${(ride.final_fare || ride.estimated_fare || 0).toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
