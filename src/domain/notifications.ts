// src/domain/notifications.ts
import { ID } from "./types";

export type NotificationType = "ride_update" | "payment" | "system";

export interface CreateNotificationInput {
  userEmail: string;
  title: string;
  message: string;
  type: NotificationType;
  rideId?: ID;
}

export interface NotificationsAPI {
  createNotification(input: CreateNotificationInput): Promise<void>;
}