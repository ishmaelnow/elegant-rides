import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Car, CheckCircle, Loader2, Navigation, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/api";
import { normalizeDriverProfile } from "@/api/normalizers";
import { createPageUrl } from "../utils";

const vehicleTypes = [
  { id: "standard", name: "Standard", desc: "Everyday rides" },
  { id: "comfort",  name: "Comfort",  desc: "Extra legroom" },
  { id: "xl",       name: "XL",       desc: "For groups" },
];

const navApps = [
  { value: "google", label: "🗺️ Google Maps" },
  { value: "waze",   label: "🚗 Waze" },
  { value: "apple",  label: "🍎 Apple Maps" },
];

export default function DriverProfileEdit() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  const { data: rawProfile, isLoading } = useQuery({
    queryKey: ["driver-profile"],
    queryFn: () => api.drivers.getProfile(),
    enabled: !!user,
  });

  const profile = normalizeDriverProfile(rawProfile);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    vehicleMake: "",
    vehicleModel: "",
    vehicleYear: new Date().getFullYear(),
    vehicleColor: "",
    licensePlate: "",
    vehicleType: "standard",
    preferredNavApp: "google",
  });

  useEffect(() => {
    if (user || profile) {
      setForm({
        fullName:       user?.fullName          || profile?.full_name       || "",
        phone:          user?.phone             || profile?.phone           || "",
        vehicleMake:    profile?.vehicle_make   || "",
        vehicleModel:   profile?.vehicle_model  || "",
        vehicleYear:    profile?.vehicle_year   || new Date().getFullYear(),
        vehicleColor:   profile?.vehicle_color  || "",
        licensePlate:   profile?.license_plate  || "",
        vehicleType:    profile?.vehicle_type   || "standard",
        preferredNavApp: profile?.preferred_navigation_app || "google",
      });
    }
  }, [user, profile]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const save = useMutation({
    mutationFn: async () => {
      await Promise.all([
        api.auth.updateProfile({ fullName: form.fullName, phone: form.phone }),
        api.drivers.updateProfile({
          vehicleMake:    form.vehicleMake,
          vehicleModel:   form.vehicleModel,
          vehicleYear:    Number(form.vehicleYear),
          vehicleColor:   form.vehicleColor,
          licensePlate:   form.licensePlate,
          vehicleType:    form.vehicleType,
          preferredNavApp: form.preferredNavApp,
        }),
      ]);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driver-profile"] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Profile saved");
    },
    onError: (e) => toast.error("Save failed", { description: String(e.message || e) }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(createPageUrl("Profile"))}
            className="w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Edit Driver Profile</h1>
        </div>

        <div className="space-y-4">
          {/* Personal Info */}
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Personal Information</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="name" className="text-xs text-gray-500 mb-1 block">Full Name</Label>
                <Input
                  id="name"
                  value={form.fullName}
                  onChange={(e) => set("fullName", e.target.value)}
                  placeholder="Your full name"
                  className="h-11 rounded-xl"
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-xs text-gray-500 mb-1 block">Phone Number</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  type="tel"
                  className="h-11 rounded-xl"
                />
              </div>
            </div>
          </Card>

          {/* Vehicle Info */}
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">
              <span className="flex items-center gap-2"><Car className="w-4 h-4" /> Vehicle Information</span>
            </h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-gray-500 mb-1 block">Make</Label>
                  <Input value={form.vehicleMake} onChange={(e) => set("vehicleMake", e.target.value)} placeholder="Toyota" className="h-11 rounded-xl" />
                </div>
                <div>
                  <Label className="text-xs text-gray-500 mb-1 block">Model</Label>
                  <Input value={form.vehicleModel} onChange={(e) => set("vehicleModel", e.target.value)} placeholder="Camry" className="h-11 rounded-xl" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-gray-500 mb-1 block">Year</Label>
                  <Input value={form.vehicleYear} onChange={(e) => set("vehicleYear", e.target.value)} type="number" placeholder="2020" className="h-11 rounded-xl" />
                </div>
                <div>
                  <Label className="text-xs text-gray-500 mb-1 block">Color</Label>
                  <Input value={form.vehicleColor} onChange={(e) => set("vehicleColor", e.target.value)} placeholder="Silver" className="h-11 rounded-xl" />
                </div>
              </div>

              <div>
                <Label className="text-xs text-gray-500 mb-1 block">License Plate</Label>
                <Input value={form.licensePlate} onChange={(e) => set("licensePlate", e.target.value)} placeholder="ABC-1234" className="h-11 rounded-xl" />
              </div>

              <div>
                <Label className="text-xs text-gray-500 mb-1 block">Vehicle Type</Label>
                <Select value={form.vehicleType} onValueChange={(v) => set("vehicleType", v)}>
                  <SelectTrigger className="h-11 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicleTypes.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name} — {t.desc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          {/* Navigation preference */}
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <Navigation className="w-4 h-4" /> Navigation App
            </h3>
            <Select value={form.preferredNavApp} onValueChange={(v) => set("preferredNavApp", v)}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {navApps.map((app) => (
                  <SelectItem key={app.value} value={app.value}>{app.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-400 mt-2">Used for turn-by-turn navigation when you accept rides</p>
          </Card>

          {/* Save */}
          <Button
            className="w-full h-13 rounded-2xl bg-gray-900 hover:bg-gray-800 text-white text-base font-semibold"
            onClick={() => save.mutate()}
            disabled={save.isPending}
          >
            {save.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <><CheckCircle className="w-5 h-5 mr-2" /> Save Changes</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
