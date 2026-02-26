// src/domain/types.ts

export type ID = string;

export type RideStatus =
  | "requested"
  | "assigned"
  | "arriving"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface User {
  id: ID;
  email: string;
  fullName: string;
  role: "rider" | "driver" | "admin";
}

export interface Ride {
  id: ID;
  riderEmail: string;
  riderName: string;
  driverEmail?: string;
  driverName?: string;

  pickup: Location;
  destination: Location;

  status: RideStatus;

  estimatedFare: number;
  finalFare?: number;

  distanceKm: number;
  durationMin: number;

  createdAt: string;
}