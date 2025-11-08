# Supabase Setup Guide for Social Planning App

## ✅ Already Configured

Your app is already connected to Supabase with the following credentials:

- **Project URL**: `https://lxdeilzwbynnzaobtwdb.supabase.co`
- **Anon Key**: Already configured in `/utils/supabase/info.tsx`

## 📊 Database Architecture

Your app uses a **Key-Value Store** pattern with the `kv_store_a4cabd78` table that's already created in your Supabase database. This is a flexible approach that doesn't require additional table migrations.

### How Data is Stored

All data is stored in the KV table with prefixed keys:

- **Users**: `user:{userId}`
- **Groups**: `group:{groupId}`
- **Events**: `event:{eventId}`
- **Polls**: `poll:{pollId}`
- **Availability**: `availability:{eventId}:{userId}`

## 🔐 Row Level Security (RLS) Status

The `kv_store_a4cabd78` table already has RLS configured by the Make system. No additional policies are needed for basic functionality.

## 🚀 Required Environment Variables Setup

You need to set up the following environment variables in your Supabase project for Google Calendar integration:

### Step 1: Navigate to Supabase Dashboard

1. Go to https://supabase.com/dashboard
2. Select your project: `lxdeilzwbynnzaobtwdb`
3. Click on **Settings** (gear icon in the left sidebar)
4. Select **Edge Functions**
5. Scroll down to **Secrets**

### Step 2: Set Required Secrets

Add the following secrets (these are already provided by the system):

✅ **SUPABASE_URL** - Already set
✅ **SUPABASE_ANON_KEY** - Already set
✅ **SUPABASE_SERVICE_ROLE_KEY** - Already set
✅ **SUPABASE_DB_URL** - Already set

### Step 3: Set Google Calendar OAuth Secrets

You need to add these three new secrets for Google Calendar integration:

#### 🔑 GOOGLE_CLIENT_ID
Get this from Google Cloud Console (instructions below)

#### 🔑 GOOGLE_CLIENT_SECRET
Get this from Google Cloud Console (instructions below)

#### 🔑 GOOGLE_REDIRECT_URI
Set this to your app's OAuth callback URL:
```
https://your-app-domain.com/oauth/callback
```

For local development, you might use:
```
http://localhost:3000/oauth/callback
```

## 📝 Google Cloud Console Setup

To get your Google OAuth credentials:

### Step 1: Create a Google Cloud Project

1. Go to https://console.cloud.google.com/
2. Click **Select a project** → **New Project**
3. Name it "Social Planning App" and click **Create**

### Step 2: Enable Google Calendar API

1. In the Google Cloud Console, go to **APIs & Services** → **Library**
2. Search for "Google Calendar API"
3. Click on it and click **Enable**

### Step 3: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. If prompted, configure the OAuth consent screen first:
   - User Type: **External**
   - App name: "Social Planning App"
   - User support email: Your email
   - Developer contact: Your email
   - Add scopes:
     - `https://www.googleapis.com/auth/calendar.readonly`
     - `https://www.googleapis.com/auth/calendar.events`
   - Add test users (your email) if in testing mode
   - Click **Save and Continue**

4. Back to **Create OAuth client ID**:
   - Application type: **Web application**
   - Name: "Social Planning App Web Client"
   - Authorized redirect URIs:
     - Add your production URL: `https://your-app-domain.com/oauth/callback`
     - Add localhost for testing: `http://localhost:3000/oauth/callback`
   - Click **Create**

5. Copy the **Client ID** and **Client Secret**

### Step 4: Add Credentials to Supabase

1. Go back to Supabase Dashboard → Settings → Edge Functions → Secrets
2. Add the following secrets:

```
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
GOOGLE_REDIRECT_URI=https://your-app-domain.com/oauth/callback
```

3. Click **Save** after adding each secret

## 🧪 Testing the Setup

After setting up the environment variables:

1. **Test Authentication**:
   - Sign up a new user
   - Verify they can log in
   - Check that user data persists

2. **Test Data Persistence**:
   - Create a group
   - Create an event
   - Create a poll
   - Verify all data persists after page refresh

3. **Test Google Calendar** (after OAuth setup):
   - Go to your profile or settings
   - Click "Connect Google Calendar"
   - Authorize the app
   - Verify calendar events display

## 🔍 Verifying Database Tables

To check if the KV table exists:

1. Go to Supabase Dashboard
2. Click **Table Editor** in the left sidebar
3. You should see a table named `kv_store_a4cabd78`
4. This table has columns:
   - `key` (text, primary key)
   - `value` (jsonb)
   - `created_at` (timestamp)
   - `updated_at` (timestamp)

## ⚠️ Important Notes

1. **No SQL Migrations Needed**: Your app uses the KV store pattern, which is already set up. You don't need to run any SQL migrations or create additional tables.

2. **Service Role Key Security**: The `SUPABASE_SERVICE_ROLE_KEY` is already configured and should NEVER be exposed to the frontend. It's only used in the server-side Edge Function.

3. **OAuth Callback Route**: Make sure your frontend handles the `/oauth/callback` route properly. This is already implemented in your `GoogleCalendarCallback.tsx` component.

4. **Testing Mode**: When your Google OAuth app is in testing mode, only test users you've added in the Google Cloud Console can sign in with Google Calendar.

5. **Publishing OAuth App**: To allow any user to connect their calendar:
   - Go to Google Cloud Console → OAuth consent screen
   - Click **Publish App**
   - Your app will be reviewed by Google (may take a few days)

## 📚 Additional Resources

- [Google Calendar API Documentation](https://developers.google.com/calendar/api/guides/overview)
- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Supabase Edge Functions Documentation](https://supabase.com/docs/guides/functions)
- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)

## 🐛 Troubleshooting

### Authentication Issues
- Check that SUPABASE_URL and SUPABASE_ANON_KEY are correctly set
- Verify user exists in Supabase Auth (Dashboard → Authentication → Users)

### Calendar Connection Issues
- Verify all three Google OAuth secrets are set correctly
- Check that redirect URI matches exactly in both Google Console and Supabase
- Ensure Google Calendar API is enabled in Google Cloud Console
- Check Edge Function logs: Supabase Dashboard → Edge Functions → Logs

### Data Not Persisting
- Check Edge Function logs for errors
- Verify the KV store table exists and has proper RLS policies
- Test the health endpoint: `https://lxdeilzwbynnzaobtwdb.supabase.co/functions/v1/make-server-a4cabd78/health`

## ✅ Quick Checklist

Before your app is fully functional:

- [x] Supabase project created
- [x] Basic environment variables configured (URL, Anon Key, Service Role Key)
- [x] KV store table exists
- [x] Edge Function deployed
- [ ] Google Cloud project created
- [ ] Google Calendar API enabled
- [ ] OAuth credentials created
- [ ] OAuth secrets added to Supabase
- [ ] Test users added (if in testing mode)
- [ ] OAuth consent screen configured

## 🎉 You're Almost There!

Once you complete the Google OAuth setup, your Social Planning App will be fully functional with:
- ✅ User authentication with email/password
- ✅ Data persistence for users, groups, events, and polls
- ✅ Real-time voting
- ✅ Seed data for testing
- ⚠️ Google Calendar integration (needs OAuth setup)

Good luck! 🚀
