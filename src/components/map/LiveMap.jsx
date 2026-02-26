import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix leaflet default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const pickupIcon = new L.DivIcon({
  html: `<div style="width:20px;height:20px;background:#3b82f6;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  className: "",
});

const destinationIcon = new L.DivIcon({
  html: `<div style="width:20px;height:20px;background:#10b981;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  className: "",
});

const carIcon = new L.DivIcon({
  html: `<div style="font-size:28px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));">🚗</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  className: "",
});

function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && Array.isArray(center) && !isNaN(center[0]) && !isNaN(center[1])) {
      map.flyTo(center, zoom || 14, { duration: 1.5 });
    }
  }, [center, zoom, map]);
  return null;
}

export default function LiveMap({
  center = [40.7128, -74.006],
  zoom = 13,
  pickup,
  destination,
  driverLocation,
  route,
  surgeZones,
  className = "",
  interactive = true,
  children,
}) {
  // Ensure center is valid
  const validCenter = (center && Array.isArray(center) && !isNaN(center[0]) && !isNaN(center[1])) 
    ? center 
    : [40.7128, -74.006];
  
  const [mapCenter, setMapCenter] = useState(validCenter);

  useEffect(() => {
    if (pickup && !isNaN(pickup.lat) && !isNaN(pickup.lng)) {
      setMapCenter([pickup.lat, pickup.lng]);
    } else {
      setMapCenter(validCenter);
    }
  }, [pickup, validCenter]);

  return (
    <div className={`relative ${className}`}>
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={interactive}
        dragging={interactive}
        zoomControl={false}
        style={{ height: "100%", width: "100%" }}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <MapUpdater center={mapCenter} zoom={zoom} />

        {surgeZones}

        {pickup && (
          <Marker position={[pickup.lat, pickup.lng]} icon={pickupIcon}>
            <Popup>
              <span className="font-medium text-sm">Pickup</span>
              <br />
              <span className="text-xs text-gray-500">{pickup.address}</span>
            </Popup>
          </Marker>
        )}

        {destination && (
          <Marker position={[destination.lat, destination.lng]} icon={destinationIcon}>
            <Popup>
              <span className="font-medium text-sm">Destination</span>
              <br />
              <span className="text-xs text-gray-500">{destination.address}</span>
            </Popup>
          </Marker>
        )}

        {driverLocation && (
          <Marker position={[driverLocation.lat, driverLocation.lng]} icon={carIcon}>
            <Popup>
              <span className="font-medium text-sm">Driver</span>
            </Popup>
          </Marker>
        )}

        {route && route.length > 1 && (
          <Polyline
            positions={route}
            pathOptions={{ color: "#3b82f6", weight: 4, opacity: 0.8, dashArray: "10,6" }}
          />
        )}

        {children}
      </MapContainer>
    </div>
  );
}