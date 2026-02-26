-- ============================================================
-- MESSAGES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ride_id UUID NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id),
  sender_name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read messages for their rides" ON messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM rides
      WHERE rides.id = messages.ride_id
        AND (rides.rider_id = auth.uid() OR rides.driver_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages for their rides" ON messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM rides
      WHERE rides.id = messages.ride_id
        AND (rides.rider_id = auth.uid() OR rides.driver_id = auth.uid())
    )
  );

-- ============================================================
-- NOTIFICATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  ride_id UUID REFERENCES rides(id) ON DELETE SET NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own notifications" ON notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Anyone can insert notifications" ON notifications
  FOR INSERT WITH CHECK (true);

-- ============================================================
-- TRIGGER: auto-create notifications on ride status change
-- ============================================================
CREATE OR REPLACE FUNCTION notify_ride_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status = NEW.status THEN RETURN NEW; END IF;

  IF NEW.status = 'assigned' AND NEW.rider_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, type, title, body, ride_id)
    VALUES (NEW.rider_id, 'ride_assigned', 'Driver Found!',
      COALESCE(NEW.driver_name, 'Your driver') || ' is on the way to pick you up.', NEW.id);
  END IF;

  IF NEW.status = 'arriving' AND NEW.rider_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, type, title, body, ride_id)
    VALUES (NEW.rider_id, 'driver_arriving', 'Driver Arriving',
      'Your driver has arrived at the pickup location.', NEW.id);
  END IF;

  IF NEW.status = 'in_progress' AND NEW.rider_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, type, title, body, ride_id)
    VALUES (NEW.rider_id, 'ride_started', 'Ride Started',
      'Your ride is now in progress. Enjoy the trip!', NEW.id);
  END IF;

  IF NEW.status = 'completed' THEN
    IF NEW.rider_id IS NOT NULL THEN
      INSERT INTO notifications (user_id, type, title, body, ride_id)
      VALUES (NEW.rider_id, 'ride_completed', 'Ride Completed',
        'You have arrived! Please take a moment to rate your driver.', NEW.id);
    END IF;
    IF NEW.driver_id IS NOT NULL THEN
      INSERT INTO notifications (user_id, type, title, body, ride_id)
      VALUES (NEW.driver_id, 'ride_completed', 'Ride Completed',
        'Great job! The ride has been completed successfully.', NEW.id);
    END IF;
  END IF;

  IF NEW.status = 'cancelled' THEN
    IF NEW.rider_id IS NOT NULL THEN
      INSERT INTO notifications (user_id, type, title, body, ride_id)
      VALUES (NEW.rider_id, 'ride_cancelled', 'Ride Cancelled',
        'Your ride has been cancelled.', NEW.id);
    END IF;
    IF NEW.driver_id IS NOT NULL THEN
      INSERT INTO notifications (user_id, type, title, body, ride_id)
      VALUES (NEW.driver_id, 'ride_cancelled', 'Ride Cancelled',
        'The ride has been cancelled.', NEW.id);
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_ride_status_change ON rides;
CREATE TRIGGER on_ride_status_change
  AFTER UPDATE OF status ON rides
  FOR EACH ROW EXECUTE FUNCTION notify_ride_status_change();

-- ============================================================
-- ENABLE REALTIME
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
