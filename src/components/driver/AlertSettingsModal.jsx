import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, Volume2, Vibrate, DollarSign, Navigation, Zap, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";

const rideTypes = [
  { id: "economy", label: "Economy", icon: "🚗" },
  { id: "comfort", label: "Comfort", icon: "🚙" },
  { id: "premium", label: "Premium", icon: "✨" },
  { id: "xl", label: "XL", icon: "🚐" },
];

export default function AlertSettingsModal({ settings, onSave, onClose }) {
  const [formData, setFormData] = useState({
    sound_enabled: settings?.sound_enabled ?? true,
    vibration_enabled: settings?.vibration_enabled ?? true,
    min_fare: settings?.min_fare ?? 0,
    max_pickup_distance_km: settings?.max_pickup_distance_km ?? 15,
    priority_ride_types: settings?.priority_ride_types ?? [],
    surge_notifications: settings?.surge_notifications ?? true,
    high_demand_notifications: settings?.high_demand_notifications ?? true,
  });

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Bell className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold">Alert Settings</h2>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* Alert Types */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-blue-600" />
                Alert Types
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="sound" className="text-sm">Sound Alerts</Label>
                  <Switch
                    id="sound"
                    checked={formData.sound_enabled}
                    onCheckedChange={(checked) => setFormData({ ...formData, sound_enabled: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="vibration" className="text-sm">Vibration</Label>
                  <Switch
                    id="vibration"
                    checked={formData.vibration_enabled}
                    onCheckedChange={(checked) => setFormData({ ...formData, vibration_enabled: checked })}
                  />
                </div>
              </div>
            </Card>

            {/* Fare Filter */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-green-600" />
                Minimum Fare
              </h3>
              <div>
                <Label htmlFor="min-fare" className="text-sm text-gray-600">
                  Only alert for rides above
                </Label>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-lg font-semibold text-gray-700">$</span>
                  <Input
                    id="min-fare"
                    type="number"
                    min="0"
                    step="1"
                    value={formData.min_fare}
                    onChange={(e) => setFormData({ ...formData, min_fare: parseFloat(e.target.value) || 0 })}
                    className="flex-1"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Set to $0 to receive all ride alerts
                </p>
              </div>
            </Card>

            {/* Distance Filter */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-blue-600" />
                Maximum Pickup Distance
              </h3>
              <div>
                <Label htmlFor="max-distance" className="text-sm text-gray-600">
                  Only alert for pickups within
                </Label>
                <div className="flex items-center gap-2 mt-2">
                  <Input
                    id="max-distance"
                    type="number"
                    min="1"
                    max="50"
                    value={formData.max_pickup_distance_km}
                    onChange={(e) => setFormData({ ...formData, max_pickup_distance_km: parseInt(e.target.value) || 15 })}
                    className="flex-1"
                  />
                  <span className="text-sm font-semibold text-gray-700">km</span>
                </div>
              </div>
            </Card>

            {/* Priority Ride Types */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-orange-600" />
                Priority Ride Types
              </h3>
              <p className="text-xs text-gray-500 mb-3">
                Get louder alerts for these ride types
              </p>
              <div className="space-y-2">
                {rideTypes.map((type) => (
                  <div key={type.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`priority-${type.id}`}
                      checked={formData.priority_ride_types.includes(type.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setFormData({
                            ...formData,
                            priority_ride_types: [...formData.priority_ride_types, type.id]
                          });
                        } else {
                          setFormData({
                            ...formData,
                            priority_ride_types: formData.priority_ride_types.filter(t => t !== type.id)
                          });
                        }
                      }}
                    />
                    <label
                      htmlFor={`priority-${type.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {type.icon} {type.label}
                    </label>
                  </div>
                ))}
              </div>
            </Card>

            {/* Push Notifications */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-purple-600" />
                Push Notifications
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="surge-notif" className="text-sm">Surge Pricing Alerts</Label>
                    <p className="text-xs text-gray-500 mt-0.5">Get notified when surge pricing starts</p>
                  </div>
                  <Switch
                    id="surge-notif"
                    checked={formData.surge_notifications}
                    onCheckedChange={(checked) => setFormData({ ...formData, surge_notifications: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="demand-notif" className="text-sm">High Demand Areas</Label>
                    <p className="text-xs text-gray-500 mt-0.5">Alerts for nearby high-demand zones</p>
                  </div>
                  <Switch
                    id="demand-notif"
                    checked={formData.high_demand_notifications}
                    onCheckedChange={(checked) => setFormData({ ...formData, high_demand_notifications: checked })}
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* Footer */}
          <div className="p-6 pt-0 flex gap-3 border-t border-gray-100">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1 bg-blue-600 hover:bg-blue-700">
              Save Settings
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}