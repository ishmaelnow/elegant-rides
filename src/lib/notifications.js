import { base44 } from "@/api/base44Client";

/**
 * Creates a notification with a consistent shape.
 * Wraps base44.entities.Notification.create.
 */
export function createNotification({ user_email, title, message, type, ride_id }) {
  return base44.entities.Notification.create({
    user_email,
    title,
    message,
    type,
    ride_id,
  });
}
