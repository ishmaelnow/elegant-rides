import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Navigation, TrendingUp, AlertCircle, Clock, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function InAppNavigation({ 
  destination, 
  currentLocation, 
  onComplete,
  estimatedTime 
}) {
  const [eta, setEta] = useState(estimatedTime || 15);
  const [distance, setDistance] = useState(5.2);
  const [currentStep, setCurrentStep] = useState(0);
  const [trafficLevel, setTrafficLevel] = useState("moderate");

  const steps = [
    { instruction: "Head north on Main St", distance: "0.5 km" },
    { instruction: "Turn right onto Broadway Ave", distance: "1.2 km" },
    { instruction: "Continue straight for 2 km", distance: "2.0 km" },
    { instruction: "Turn left onto Park Rd", distance: "0.8 km" },
    { instruction: "Destination on your right", distance: "0.7 km" }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setEta(prev => Math.max(0, prev - 1));
      setDistance(prev => Math.max(0, prev - 0.1));
      if (currentStep < steps.length - 1 && Math.random() > 0.7) {
        setCurrentStep(prev => prev + 1);
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [currentStep, steps.length]);

  const trafficColors = {
    light: { bg: "bg-green-100", text: "text-green-700", badge: "bg-green-500" },
    moderate: { bg: "bg-yellow-100", text: "text-yellow-700", badge: "bg-yellow-500" },
    heavy: { bg: "bg-red-100", text: "text-red-700", badge: "bg-red-500" }
  };

  const traffic = trafficColors[trafficLevel];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      {/* Current Instruction */}
      <Card className="p-5 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <p className="text-sm opacity-90 mb-1">Next Turn</p>
            <p className="text-xl font-bold">{steps[currentStep]?.instruction}</p>
            <p className="text-sm opacity-75 mt-2">in {steps[currentStep]?.distance}</p>
          </div>
        </div>
      </Card>

      {/* ETA and Distance */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-gray-500">ETA</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{eta} min</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Navigation className="w-4 h-4 text-green-600" />
            <span className="text-xs text-gray-500">Distance</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{distance.toFixed(1)} km</p>
        </Card>
      </div>

      {/* Traffic Alert */}
      <Card className={`p-4 ${traffic.bg}`}>
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${traffic.badge} animate-pulse`} />
          <div className="flex-1">
            <p className={`text-sm font-semibold ${traffic.text}`}>
              {trafficLevel === "light" && "Light traffic ahead"}
              {trafficLevel === "moderate" && "Moderate traffic on route"}
              {trafficLevel === "heavy" && "Heavy traffic - consider alternate route"}
            </p>
          </div>
          {trafficLevel === "heavy" && (
            <AlertCircle className="w-5 h-5 text-red-600" />
          )}
        </div>
      </Card>

      {/* Upcoming Steps */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Upcoming Steps</h3>
        <div className="space-y-2">
          {steps.slice(currentStep + 1, currentStep + 3).map((step, idx) => (
            <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
              <span>{step.instruction}</span>
              <span className="text-xs text-gray-400 ml-auto">{step.distance}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Complete Navigation */}
      {eta <= 1 && (
        <Button 
          onClick={onComplete}
          className="w-full h-12 bg-green-600 hover:bg-green-700"
        >
          <Zap className="w-4 h-4 mr-2" />
          Mark as Arrived
        </Button>
      )}
    </motion.div>
  );
}