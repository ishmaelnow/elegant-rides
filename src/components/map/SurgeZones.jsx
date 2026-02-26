import React, { useEffect, useState } from "react";
import { Circle, Popup } from "react-leaflet";
import { Zap } from "lucide-react";

// Generate surge zones based on current demand/supply
export function generateSurgeZones(center, pendingRides = 0, availableDrivers = 0) {
  const zones = [];
  
  // High demand areas (downtown, airport, etc.)
  const hotspots = [
    { lat: center[0] + 0.015, lng: center[1] - 0.01, name: "Downtown" },
    { lat: center[0] - 0.02, lng: center[1] + 0.015, name: "Business District" },
    { lat: center[0] + 0.025, lng: center[1] + 0.02, name: "Entertainment District" },
    { lat: center[0] - 0.015, lng: center[1] - 0.025, name: "Shopping Area" },
  ];

  hotspots.forEach((spot, idx) => {
    // Simulate varying demand
    const demandFactor = 1 + (Math.sin(Date.now() / 10000 + idx) * 0.5 + 0.5);
    const baseSurge = pendingRides > availableDrivers ? 1.2 : 1.0;
    const surge = Math.min(3.0, baseSurge * demandFactor);
    
    zones.push({
      id: `zone-${idx}`,
      center: [spot.lat, spot.lng],
      radius: 800 + Math.random() * 400,
      surge: parseFloat(surge.toFixed(1)),
      name: spot.name,
      activeRides: Math.floor(3 + Math.random() * 8)
    });
  });

  return zones;
}

export default function SurgeZones({ zones }) {
  if (!zones || zones.length === 0) return null;

  const getSurgeColor = (surge) => {
    if (surge >= 2.5) return { color: '#dc2626', label: 'Very High' };
    if (surge >= 1.8) return { color: '#ea580c', label: 'High' };
    if (surge >= 1.3) return { color: '#f59e0b', label: 'Moderate' };
    return { color: '#10b981', label: 'Normal' };
  };

  return (
    <>
      {zones.map((zone) => {
        const { color, label } = getSurgeColor(zone.surge);
        return (
          <Circle
            key={zone.id}
            center={zone.center}
            radius={zone.radius}
            pathOptions={{
              fillColor: color,
              fillOpacity: 0.25,
              color: color,
              weight: 2,
              opacity: 0.6,
            }}
          >
            <Popup>
              <div className="text-center p-1">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Zap className="w-4 h-4 text-orange-600" />
                  <span className="font-bold text-lg">{zone.surge}x</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">{zone.name}</p>
                <p className="text-xs text-gray-600">{label} Demand</p>
                <p className="text-xs text-gray-500 mt-1">{zone.activeRides} active rides</p>
              </div>
            </Popup>
          </Circle>
        );
      })}
    </>
  );
}