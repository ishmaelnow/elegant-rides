import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import {
  TrendingUp, DollarSign, Star, Clock,
  CheckCircle, XCircle, Zap, Calendar,
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts";
import { api } from "@/api";
import { normalizeRide } from "@/api/normalizers";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function DriverAnalytics() {
  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  const { data: rawRides = [] } = useQuery({
    queryKey: ["driver-all-rides"],
    queryFn: () => api.rides.history({ role: "driver", limit: 1000 }),
    enabled: !!user,
  });

  const { data: rawProfile } = useQuery({
    queryKey: ["driver-profile"],
    queryFn: () => api.drivers.getProfile(),
    enabled: !!user,
  });

  const rides = rawRides.map(normalizeRide);

  const analytics = useMemo(() => {
    const completed       = rides.filter((r) => r.status === "completed");
    const cancelledByMe   = rides.filter((r) => r.status === "cancelled" && r.cancelled_by === user?.id);
    const totalAssigned   = rides.filter((r) => r.driver_id === user?.id || r.driver_email === user?.email).length;

    const acceptanceRate  = totalAssigned > 0 ? (completed.length / totalAssigned) * 100 : 0;
    const cancellationRate = totalAssigned > 0 ? (cancelledByMe.length / totalAssigned) * 100 : 0;

    const totalEarnings   = completed.reduce((s, r) => s + (r.final_fare  ?? r.estimated_fare  ?? 0), 0);
    const totalDistance   = completed.reduce((s, r) => s + (r.distance_km ?? r.distanceKm ?? 0), 0);
    const totalTime       = completed.reduce((s, r) => s + (r.duration_min ?? r.durationMin ?? 0), 0);

    const rated = completed.filter((r) => r.driver_rating ?? r.driverRating);
    const avgRating = rated.length > 0
      ? rated.reduce((s, r) => s + (r.driver_rating ?? r.driverRating ?? 0), 0) / rated.length
      : (rawProfile?.rating ?? 5.0);

    const avgEarningsPerRide = completed.length > 0 ? totalEarnings / completed.length : 0;
    const avgEarningsPerHour = totalTime > 0 ? (totalEarnings / totalTime) * 60 : 0;

    // Earnings last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split("T")[0];
    }).reverse();

    const earningsByDay = last7Days.map((date) => {
      const dayRides = completed.filter((r) => (r.created_at || r.created_date || "").startsWith(date));
      return {
        date: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
        earnings: parseFloat(dayRides.reduce((s, r) => s + (r.final_fare ?? r.estimated_fare ?? 0), 0).toFixed(2)),
        rides: dayRides.length,
      };
    });

    // Rides by type
    const ridesByType = ["standard", "comfort", "xl"].map((type) => ({
      name: type,
      value: completed.filter((r) => (r.ride_type || r.rideType) === type).length,
    })).filter((t) => t.value > 0);

    // Peak hours
    const hourlyMap = {};
    completed.forEach((r) => {
      const ts = r.created_at || r.created_date;
      if (!ts) return;
      const hour = new Date(ts).getHours();
      if (!hourlyMap[hour]) hourlyMap[hour] = { rides: 0, earnings: 0 };
      hourlyMap[hour].rides++;
      hourlyMap[hour].earnings += r.final_fare ?? r.estimated_fare ?? 0;
    });
    const hourlyData = Object.entries(hourlyMap)
      .map(([hour, data]) => ({ hour: `${hour}:00`, ...data }))
      .sort((a, b) => parseInt(a.hour) - parseInt(b.hour));

    return {
      completed: completed.length,
      cancelledByMe: cancelledByMe.length,
      acceptanceRate,
      cancellationRate,
      totalEarnings,
      totalDistance,
      totalTime,
      avgRating,
      avgEarningsPerRide,
      avgEarningsPerHour,
      earningsByDay,
      ridesByType,
      hourlyData,
    };
  }, [rides, user, rawProfile]);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">Performance Analytics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Your driving stats and earnings breakdown</p>
        </div>

        {/* Key metrics */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            { icon: DollarSign, color: "text-green-600 bg-green-50", label: "Total Earnings",   value: `$${analytics.totalEarnings.toFixed(2)}` },
            { icon: CheckCircle, color: "text-blue-600 bg-blue-50",  label: "Completed Rides",  value: analytics.completed },
            { icon: Star,        color: "text-yellow-600 bg-yellow-50", label: "Avg Rating",    value: analytics.avgRating.toFixed(2) },
            { icon: Clock,       color: "text-purple-600 bg-purple-50", label: "$/Hour",         value: `$${analytics.avgEarningsPerHour.toFixed(2)}` },
          ].map(({ icon: Icon, color, label, value }) => (
            <Card key={label} className="p-4">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </Card>
          ))}
        </div>

        {/* Earnings trend */}
        <Card className="p-5 mb-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" /> Earnings — Last 7 Days
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={analytics.earningsByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" stroke="#9ca3af" tick={{ fontSize: 11 }} />
              <YAxis stroke="#9ca3af" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="earnings" stroke="#3b82f6" strokeWidth={2} name="Earnings ($)" dot={false} />
              <Line type="monotone" dataKey="rides"    stroke="#10b981" strokeWidth={2} name="Rides" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Peak hours + ride types side by side */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <Card className="p-4">
            <h3 className="text-xs font-semibold text-gray-700 mb-3">Peak Hours</h3>
            {analytics.hourlyData.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={analytics.hourlyData}>
                  <XAxis dataKey="hour" stroke="#9ca3af" tick={{ fontSize: 9 }} />
                  <YAxis stroke="#9ca3af" tick={{ fontSize: 9 }} />
                  <Tooltip />
                  <Bar dataKey="rides" fill="#3b82f6" radius={[3, 3, 0, 0]} name="Rides" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card className="p-4">
            <h3 className="text-xs font-semibold text-gray-700 mb-3">Ride Types</h3>
            {analytics.ridesByType.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie
                    data={analytics.ridesByType}
                    cx="50%" cy="50%"
                    outerRadius={55}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {analytics.ridesByType.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        {/* Rate metrics */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: CheckCircle, color: "bg-green-100 text-green-600", label: "Acceptance",    value: `${analytics.acceptanceRate.toFixed(1)}%` },
            { icon: XCircle,     color: "bg-red-100 text-red-600",     label: "Cancellation",  value: `${analytics.cancellationRate.toFixed(1)}%` },
            { icon: Zap,         color: "bg-blue-100 text-blue-600",   label: "Avg / Ride",     value: `$${analytics.avgEarningsPerRide.toFixed(2)}` },
          ].map(({ icon: Icon, color, label, value }) => (
            <Card key={label} className="p-4 text-center">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-lg font-bold text-gray-900">{value}</p>
              <p className="text-[10px] text-gray-500 mt-0.5">{label}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
