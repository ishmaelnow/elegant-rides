// src/domain/drivers.ts
import { ID } from "./types";

export interface DriverProfile {
  id: ID;
  email: string;
  fullName: string;
  rating: number;
  isAvailable: boolean;
}

export interface DriversAPI {
  /**
   * Invite a new driver to the platform
   */
  inviteDriver(email: string): Promise<void>;

  /**
   * Returns driver profile by email
   */
  getDriverByEmail(email: string): Promise<DriverProfile | null>;
}