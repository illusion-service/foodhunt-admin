-- Create push_notifications table
-- Run this SQL in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS push_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  data JSONB DEFAULT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('ALL', 'SPECIFIC')),
  target_user_ids UUID[] DEFAULT ARRAY[]::UUID[],
  target_user_count INTEGER NOT NULL DEFAULT 0,
  sent_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENDING', 'COMPLETED', 'FAILED')),
  sent_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

-- Create indexes for better query performance
CREATE INDEX idx_push_notifications_status ON push_notifications(status);
CREATE INDEX idx_push_notifications_created_at ON push_notifications(created_at DESC);
CREATE INDEX idx_push_notifications_sent_by ON push_notifications(sent_by);
CREATE INDEX idx_push_notifications_target_type ON push_notifications(target_type);

-- Add Row Level Security (RLS) policies
ALTER TABLE push_notifications ENABLE ROW LEVEL SECURITY;

-- Policy: Allow admins to view all notifications
CREATE POLICY "Admins can view all notifications" ON push_notifications
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_admin = true
    )
  );

-- Policy: Allow admins to insert notifications
CREATE POLICY "Admins can insert notifications" ON push_notifications
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_admin = true
    )
  );

-- Policy: Allow admins to update notifications
CREATE POLICY "Admins can update notifications" ON push_notifications
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.is_admin = true
    )
  );

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON push_notifications TO authenticated;

-- Add comment to table
COMMENT ON TABLE push_notifications IS 'Stores push notification history and metadata';
COMMENT ON COLUMN push_notifications.target_type IS 'Type of targeting: ALL for all users, SPECIFIC for selected users';
COMMENT ON COLUMN push_notifications.target_user_ids IS 'Array of user IDs when target_type is SPECIFIC';
COMMENT ON COLUMN push_notifications.status IS 'Current status of the notification: PENDING, SENDING, COMPLETED, or FAILED';
