import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { DollarSign, TrendingUp, Clock, Star, Navigation } from "lucide-react";
import { Card } from "@/components/ui/card";
import HistoryFilters from "../components/driver/HistoryFilters";
import DetailedRideCard from "../components/driver/DetailedRideCard";
import { api } from "@/api";
import { normalizeRide } from "@/api/normalizers";

export default function DriverHistory() {
  const [filters, setFilters] = useState({
    status: "all",
    dateFrom: null,
    dateTo: null,
    sortBy: "-created_date",
  });

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  const { data: rawRides = [] } = useQuery({
    queryKey: ["driver-rides", user?.email],
    queryFn: () => api.rides.history({ role: "driver" }),
    enabled: !!user?.email,
  });

  const rides = useMemo(() => rawRides.map(normalizeRide), [rawRides]);

  const filteredRides = useMemo(() => {
    let filtered = [...rides];

    if (filters.status !== "all") {
      filtered = filtered.filter((r) => r.status === filters.status);
    }
    if (filters.dateFrom) {
      const from = new Date(filters.dateFrom);
      from.setHours(0, 0, 0, 0);
      filtered = filtered.filter((r) => new Date(r.created_at) >= from);
    }
    if (filters.dateTo) {
      const to = new Date(filters.dateTo);
      to.setHours(23, 59, 59, 999);
      filtered = filtered.filter((r) => new Date(r.created_at) <= to);
    }

    filtered.sort((a, b) => {
      const getValue = (ride, field) => {
        if (field === "created_date") return new Date(ride.created_at).getTime();
        if (field === "final_fare") return ride.final_fare || ride.estimated_fare || 0;
        if (field === "distance_km") return ride.distance_km || 0;
        return 0;
      };
      const isDesc = filters.sortBy.startsWith("-");
      const field = isDesc ? filters.sortBy.slice(1) : filters.sortBy;
      return isDesc ? getValue(b, field) - getValue(a, field) : getValue(a, field) - getValue(b, field);
    });

    return filtered;
  }, [rides, filters]);

  const completedRides = rides.filter((r) => r.status === "completed");
  const totalEarnings = completedRides.reduce((sum, r) => sum + (r.final_fare || r.estimated_fare || 0), 0);
  const totalPenalties = rides
    .filter((r) => r.cancelled_by === user?.id && (r.cancellation_fee || 0) > 0)
    .reduce((sum, r) => sum + (r.cancellation_fee || 0), 0);
  const netEarnings = totalEarnings - totalPenalties;
  const avgRating =
    completedRides.filter((r) => r.rider_rating).length > 0
      ? completedRides.reduce((sum, r) => sum + (r.rider_rating || 0), 0) /
        completedRides.filter((r) => r.rider_rating).length
      : 0;
  const totalDistance = completedRides.reduce((sum, r) => sum + (r.distance_km || 0), 0);
  const today = new Date();
  const todayEarnings = completedRides
    .filter((r) => new Date(r.created_at).toDateString() === today.toDateString())
    .reduce((sum, r) => sum + (r.final_fare || r.estimated_fare || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Ride History & Earnings</h1>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Today</p>
                <p className="text-xl font-bold text-gray-900">${todayEarnings.toFixed(2)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Net Earnings</p>
                <p className="text-xl font-bold text-gray-900">${netEarnings.toFixed(2)}</p>
                {totalPenalties > 0 && (
                  <p className="text-xs text-red-600 mt-0.5">-${totalPenalties.toFixed(2)} penalties</p>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Trips</p>
                <p className="text-xl font-bold text-gray-900">{completedRides.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                <Star className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Avg Rating</p>
                <p className="text-xl font-bold text-gray-900">{avgRating.toFixed(1)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                <Navigation className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Distance</p>
                <p className="text-xl font-bold text-gray-900">{totalDistance.toFixed(1)} km</p>
              </div>
            </div>
          </Card>
        </div>

        <HistoryFilters filters={filters} onFilterChange={setFilters} />

        <div className="space-y-3">
          {filteredRides.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl">
              <p className="text-sm text-gray-500">
                {filters.status !== "all" || filters.dateFrom || filters.dateTo
                  ? "No rides found matching your filters"
                  : "No rides yet"}
              </p>
            </div>
          ) : (
            filteredRides.map((ride) => <DetailedRideCard key={ride.id} ride={ride} />)
          )}
        </div>
      </div>
    </div>
  );
}
