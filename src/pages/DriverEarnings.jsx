import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DollarSign, TrendingUp, TrendingDown, Percent, Zap, Gift, AlertCircle, Building2, FileText,
} from "lucide-react";
import EarningsFilters from "../components/driver/EarningsFilters";
import EarningsRideCard from "../components/driver/EarningsRideCard";
import BankAccountSetup from "../components/driver/BankAccountSetup";
import { toast } from "sonner";
import { api } from "@/api";
import { normalizeRide } from "@/api/normalizers";

export default function DriverEarnings() {
  const [filters, setFilters] = useState({ status: "all", dateFrom: null, dateTo: null });
  const [showBankSetup, setShowBankSetup] = useState(false);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  const { data: rawRides = [] } = useQuery({
    queryKey: ["driver-earnings-rides", user?.email],
    queryFn: () => api.rides.history({ role: "driver" }),
    enabled: !!user?.email,
  });
  const rides = useMemo(() => rawRides.map(normalizeRide), [rawRides]);

  const { data: driverProfile } = useQuery({
    queryKey: ["driver-profile", user?.email],
    queryFn: () => api.drivers.getProfile(),
    enabled: !!user?.email,
  });

  const filteredRides = useMemo(() => {
    let filtered = [...rides];
    if (filters.status === "completed") filtered = filtered.filter((r) => r.status === "completed");
    else if (filters.status === "cancelled") filtered = filtered.filter((r) => r.status === "cancelled");
    if (filters.dateFrom) {
      const from = new Date(filters.dateFrom);
      from.setHours(0, 0, 0, 0);
      filtered = filtered.filter((r) => new Date(r.createdAt) >= from);
    }
    if (filters.dateTo) {
      const to = new Date(filters.dateTo);
      to.setHours(23, 59, 59, 999);
      filtered = filtered.filter((r) => new Date(r.createdAt) <= to);
    }
    return filtered;
  }, [rides, filters]);

  const earningsData = useMemo(() => {
    const completedRides = filteredRides.filter((r) => r.status === "completed");
    let totalGrossEarnings = 0;
    let totalTips = 0;
    let totalPenalties = 0;

    completedRides.forEach((ride) => {
      totalGrossEarnings += ride.finalFare || ride.estimatedFare || 0;
      totalTips += ride.tip || 0;
    });

    filteredRides.forEach((ride) => {
      if (ride.cancelledBy === user?.email && ride.cancellationFee > 0) {
        totalPenalties += ride.cancellationFee;
      }
    });

    const platformFee = totalGrossEarnings * 0.2;
    const netEarnings = totalGrossEarnings + totalTips - totalPenalties - platformFee;
    const avgEarningsPerRide = completedRides.length > 0 ? netEarnings / completedRides.length : 0;

    return {
      grossEarnings: totalGrossEarnings,
      tips: totalTips,
      penalties: totalPenalties,
      platformFee,
      netEarnings,
      avgEarningsPerRide,
      totalRides: completedRides.length,
    };
  }, [filteredRides, user?.email]);

  const updateBankAccount = useMutation({
    mutationFn: (bankData) => api.drivers.updateBankAccount(bankData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driver-profile"] });
      setShowBankSetup(false);
      toast.success("Bank account updated successfully");
    },
    onError: () => toast.error("Failed to update bank account"),
  });

  const requestPayout = useMutation({
    mutationFn: async () => {
      toast.info("Payout processing will be available in Phase 3 (Payments).");
    },
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Earnings</h1>
          {driverProfile?.bankAccount ? (
            <Button variant="outline" size="sm" onClick={() => setShowBankSetup(true)}>
              <Building2 className="w-4 h-4 mr-2" />
              ****{driverProfile.bankAccount.accountNumberLastFour}
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setShowBankSetup(true)}>
              <Building2 className="w-4 h-4 mr-2" />
              Add Bank Account
            </Button>
          )}
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="rides">Ride Details</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-green-600" />
                  </div>
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">${earningsData.netEarnings.toFixed(2)}</p>
                <p className="text-xs text-gray-500 mt-1">Net Earnings</p>
                <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-600">
                  ${earningsData.grossEarnings.toFixed(2)} gross
                </div>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Percent className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900">${earningsData.avgEarningsPerRide.toFixed(2)}</p>
                <p className="text-xs text-gray-500 mt-1">Avg Per Ride</p>
                <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-600">
                  {earningsData.totalRides} completed rides
                </div>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-red-600">
                  -${(earningsData.penalties + earningsData.platformFee).toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 mt-1">Total Deductions</p>
                <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-600">
                  20% platform fee + penalties
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center">
                    <Gift className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">+${earningsData.tips.toFixed(2)}</p>
                    <p className="text-xs text-gray-500">Tips Received</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">{earningsData.totalRides}</p>
                    <p className="text-xs text-gray-500">Completed Rides</p>
                  </div>
                </div>
              </Card>
            </div>

            {driverProfile?.bankAccount && earningsData.netEarnings > 0 && (
              <Card className="p-5">
                <h3 className="font-semibold text-gray-900 mb-3">Request Payout</h3>
                <div className="flex gap-3">
                  <Button onClick={() => requestPayout.mutate()} className="flex-1">
                    Weekly Payout
                  </Button>
                  <Button onClick={() => requestPayout.mutate()} variant="outline" className="flex-1">
                    Monthly Payout
                  </Button>
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="rides" className="space-y-4">
            <EarningsFilters filters={filters} onFilterChange={setFilters} />
            {filteredRides.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl">
                <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">No rides found</p>
              </div>
            ) : (
              filteredRides.map((ride) => (
                <EarningsRideCard key={ride.id} ride={ride} driverEmail={user?.email} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      <BankAccountSetup
        isOpen={showBankSetup}
        onClose={() => setShowBankSetup(false)}
        currentAccount={driverProfile?.bankAccount}
        onSave={(data) => updateBankAccount.mutate(data)}
        isSaving={updateBankAccount.isPending}
      />
    </div>
  );
}
