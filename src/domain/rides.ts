// src/domain/rides.ts
import { Ride, RideStatus, Location, ID } from "./types";

export interface CreateRideInput {
  pickup: Location;
  destination: Location;
  rideType: "standard" | "comfort" | "xl";
  paymentMethod: "card" | "wallet";
  estimatedFare: number;
  distanceKm: number;
  durationMin: number;
  scheduledTime?: string;
  preferences?: {
    temperature?: string;
    music?: string;
    conversation?: string;
  };
}

export interface RateRideInput {
  rideId: ID;
  rating: number;
  tip: number;
  feedback?: string;
}

export interface RidesAPI {
  /**
   * Returns the active ride for the current rider (if any)
   */
  getActiveRide(): Promise<Ride | null>;

  /**
   * Creates a new ride request
   */
  createRide(input: CreateRideInput): Promise<Ride>;

  /**
   * Cancels an active ride
   */
  cancelRide(rideId: ID): Promise<void>;

  /**
   * Rates a completed ride
   */
  rateRide(input: RateRideInput): Promise<void>;
}