import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  User, Mail, Phone, MapPin, Briefcase, Shield, LogOut, Camera,
  ChevronRight, Star, Car, ArrowLeftRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createPageUrl } from "../utils";
import { api } from "@/api";

export default function Profile() {
  const [editing, setEditing] = useState(false);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  const { data: rides = [] } = useQuery({
    queryKey: ["my-rides-count", user?.email],
    queryFn: () => api.rides.history({ role: "rider", status: "completed" }),
    enabled: !!user?.email,
  });

  const [formData, setFormData] = useState({});

  React.useEffect(() => {
    if (user) {
      setFormData({
        phone: user.phone || "",
        homeAddress: user.homeAddress || "",
        workAddress: user.workAddress || "",
      });
    }
  }, [user]);

  const updateProfile = useMutation({
    mutationFn: (data) => api.auth.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      setEditing(false);
      toast.success("Profile updated");
    },
    onError: () => toast.error("Failed to update profile"),
  });

  const switchRole = useMutation({
    mutationFn: async (newRole) => {
      return api.auth.updateProfile({ role: newRole });
    },
    onSuccess: (_, newRole) => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success(
        newRole === "driver"
          ? "Switched to Driver mode"
          : "Switched to Rider mode"
      );
      // Navigate to the correct home after role switch
      setTimeout(() => {
        window.location.href = createPageUrl(newRole === "driver" ? "DriverDashboard" : "Home");
      }, 800);
    },
    onError: () => toast.error("Failed to switch mode"),
  });

  const handleLogout = () => {
    api.auth.logout();
    queryClient.clear();
    window.location.reload();
  };

  const completedRides = rides.filter((r) => r.status === "completed");
  const avgRating =
    completedRides.filter((r) => r.rating).length > 0
      ? (
          completedRides.filter((r) => r.rating).reduce((s, r) => s + r.rating, 0) /
          completedRides.filter((r) => r.rating).length
        ).toFixed(1)
      : null;

  const isDriver = user?.role === "driver";

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
      {/* Profile Header */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex flex-col items-center mb-8"
      >
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
            {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <button className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center border border-gray-200 hover:bg-gray-50 transition-colors">
            <Camera className="w-3.5 h-3.5 text-gray-500" />
          </button>
        </div>
        <h2 className="text-xl font-bold text-gray-900">{user?.fullName}</h2>
        <p className="text-sm text-gray-500 mb-1">{user?.email}</p>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
          isDriver ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-600"
        }`}>
          {isDriver ? "Driver" : "Rider"} Account
        </span>

        {/* Stats */}
        <div className="flex gap-6 mt-5">
          <div className="text-center">
            <p className="text-lg font-bold text-gray-800">{rides.length}</p>
            <p className="text-xs text-gray-400">Rides</p>
          </div>
          {avgRating && (
            <>
              <div className="w-px h-10 bg-gray-200" />
              <div className="text-center">
                <div className="flex items-center gap-1 justify-center">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <p className="text-lg font-bold text-gray-800">{avgRating}</p>
                </div>
                <p className="text-xs text-gray-400">Rating</p>
              </div>
            </>
          )}
          <div className="w-px h-10 bg-gray-200" />
          <div className="text-center">
            <p className="text-lg font-bold text-gray-800">
              ${(user?.walletBalance || 0).toFixed(0)}
            </p>
            <p className="text-xs text-gray-400">Balance</p>
          </div>
        </div>
      </motion.div>

      {/* Profile Fields */}
      <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 mb-4">
        {editing ? (
          <div className="p-5 space-y-4">
            <div>
              <Label className="text-xs text-gray-500">Phone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className="rounded-xl mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-500">Home Address</Label>
              <Input
                value={formData.homeAddress}
                onChange={(e) => setFormData({ ...formData, homeAddress: e.target.value })}
                placeholder="Enter your home address"
                className="rounded-xl mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-500">Work Address</Label>
              <Input
                value={formData.workAddress}
                onChange={(e) => setFormData({ ...formData, workAddress: e.target.value })}
                placeholder="Enter your work address"
                className="rounded-xl mt-1"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="rounded-xl" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button
                className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700"
                onClick={() => updateProfile.mutate(formData)}
                disabled={updateProfile.isPending}
              >
                {updateProfile.isPending ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <ProfileRow icon={User} label="Name" value={user?.fullName} />
            <ProfileRow icon={Mail} label="Email" value={user?.email} />
            <ProfileRow icon={Phone} label="Phone" value={user?.phone || "Not set"} />
            <ProfileRow icon={MapPin} label="Home" value={user?.homeAddress || "Not set"} />
            <ProfileRow icon={Briefcase} label="Work" value={user?.workAddress || "Not set"} />
            <ProfileRow icon={Shield} label="Account" value={`${user?.role || "rider"} account`} />
          </>
        )}
      </div>

      {!editing && (
        <div className="space-y-2.5">
          {/* Edit Profile */}
          <Button
            variant="outline"
            className="w-full rounded-xl h-12 justify-between"
            onClick={() => setEditing(true)}
          >
            <span className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-500" />
              Edit Profile
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </Button>

          {/* Switch to Driver / Rider */}
          <Button
            variant="outline"
            className="w-full rounded-xl h-12 justify-between"
            onClick={() => switchRole.mutate(isDriver ? "rider" : "driver")}
            disabled={switchRole.isPending}
          >
            <span className="flex items-center gap-2">
              {isDriver ? (
                <User className="w-4 h-4 text-gray-500" />
              ) : (
                <Car className="w-4 h-4 text-gray-500" />
              )}
              {switchRole.isPending
                ? "Switching…"
                : isDriver
                ? "Switch to Rider Mode"
                : "Switch to Driver Mode"}
            </span>
            <ArrowLeftRight className="w-4 h-4 text-gray-400" />
          </Button>

          {/* Sign Out */}
          <Button
            variant="outline"
            className="w-full rounded-xl h-12 justify-between text-red-600 border-red-200 hover:bg-red-50"
            onClick={handleLogout}
          >
            <span className="flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Sign Out
            </span>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

function ProfileRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-gray-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-sm text-gray-700 truncate">{value}</p>
      </div>
    </div>
  );
}
