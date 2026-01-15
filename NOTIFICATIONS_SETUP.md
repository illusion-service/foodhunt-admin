# Push Notification System - Setup Guide

## Database Setup

1. **Create the database table**
   - Open your Supabase dashboard
   - Navigate to SQL Editor
   - Run the SQL script from `database/push_notifications_schema.sql`
   - This will create the `push_notifications` table with RLS policies

## Testing the System

1. **Start the development server**

   ```bash
   npm run dev
   ```

2. **Access the notifications page**

   - Navigate to http://localhost:1925/notifications
   - You should see the notifications dashboard

3. **Send a test notification**
   - Click "Send Notification" tab
   - Fill in title and message
   - Select "All Users" or "Specific Users"
   - Preview the notification
   - Click "Send Notification"

## Integration with Push Service (FCM)

To integrate with Firebase Cloud Messaging:

1. **Install Firebase Admin SDK**

   ```bash
   npm install firebase-admin
   ```

2. **Set up Firebase credentials**

   - Add your Firebase service account JSON to `.env`:
     ```
     FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
     ```

3. **Update the send API**
   - Open `src/app/api/admin/notifications/send/route.ts`
   - Replace the TODO comment section with actual FCM integration code

## Optional: Device Token Table

If you want to track user device tokens for push notifications:

```sql
CREATE TABLE user_device_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  platform TEXT CHECK (platform IN ('ios', 'android', 'web')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_device_tokens_user_id ON user_device_tokens(user_id);
```
