# Google Calendar Integration Setup Guide

This guide will walk you through setting up Google Calendar integration for your Social Planning App.

## Overview

The app now supports connecting users' Google Calendar accounts, allowing them to:
- View their upcoming Google Calendar events in the app
- Share availability with group members
- See potential scheduling conflicts when planning events

## Prerequisites

- A Google Cloud Project
- Supabase project with backend deployed
- Access to Supabase environment variables

## Step 1: Create Google Cloud Project & OAuth Credentials

### 1.1 Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Create Project"
3. Name your project (e.g., "Social Planning App")
4. Click "Create"

### 1.2 Enable Google Calendar API

1. In your project, go to "APIs & Services" > "Library"
2. Search for "Google Calendar API"
3. Click on it and click "Enable"

### 1.3 Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. If prompted, configure the OAuth consent screen:
   - Choose "External" user type
   - Fill in app name: "Social Planning App"
   - Add your email as support email
   - Add authorized domains (your app domain)
   - Add scopes:
     - `https://www.googleapis.com/auth/calendar.readonly`
     - `https://www.googleapis.com/auth/calendar.events`
   - Save and continue
4. Back in Credentials, click "Create Credentials" > "OAuth client ID"
5. Choose "Web application"
6. Name it (e.g., "Social Planning Web Client")
7. Add Authorized redirect URIs:
   - For development: `http://localhost:3000/oauth/callback`
   - For production: `https://your-app-domain.com/oauth/callback`
8. Click "Create"
9. **Save your Client ID and Client Secret** - you'll need these!

## Step 2: Configure Supabase Environment Variables

You need to add three environment variables to your Supabase project:

1. Go to your Supabase Dashboard
2. Navigate to "Project Settings" > "Edge Functions"
3. Add the following environment variables:

```
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REDIRECT_URI=https://your-app-domain.com/oauth/callback
```

**For local development:**
- Use `http://localhost:3000/oauth/callback` as the redirect URI
- Make sure this matches exactly what you added in Google Cloud Console

**For production:**
- Use your actual app URL: `https://your-domain.com/oauth/callback`

## Step 3: Update Database Fields

The necessary database fields have already been added to the User type:
- `googleAccessToken` - Stores the access token (expires after ~1 hour)
- `googleRefreshToken` - Stores the refresh token (long-lived)
- `googleTokenExpiry` - Timestamp for when the access token expires
- `googleCalendarConnected` - Boolean flag indicating connection status

These are automatically created when a user connects their calendar.

## Step 4: Test the Integration

### Local Testing

1. Start your development server
2. Sign in to your app
3. On the homepage, click "Connect Google Calendar"
4. You should see a Google OAuth popup
5. Select your Google account
6. Grant calendar permissions
7. The popup should close and show "Calendar Connected"
8. Your calendar events should appear in a new section on the homepage

### Troubleshooting

**"Redirect URI mismatch" error:**
- Ensure the redirect URI in Google Cloud Console exactly matches the one in your environment variables
- Check for trailing slashes - they must match exactly

**"Invalid client" error:**
- Double-check your Client ID and Client Secret
- Ensure they're correctly set in Supabase environment variables

**No events showing:**
- Check browser console for errors
- Verify the token isn't expired
- Ensure the Google Calendar API is enabled in your Google Cloud project

**Token refresh issues:**
- The app automatically refreshes expired tokens
- If issues persist, disconnect and reconnect the calendar

## How It Works

### OAuth Flow

1. User clicks "Connect Google Calendar"
2. App requests OAuth URL from backend
3. Backend generates URL with appropriate scopes
4. User authorizes in popup window
5. Google redirects to `/oauth/callback` with authorization code
6. Frontend sends code to backend
7. Backend exchanges code for access & refresh tokens
8. Tokens are stored in user profile
9. User can now view their calendar events

### Token Management

- **Access tokens** expire after ~1 hour
- **Refresh tokens** are long-lived and used to get new access tokens
- The backend automatically refreshes tokens when fetching calendar events
- Tokens are securely stored in your Supabase KV store

### Security Considerations

- OAuth tokens are stored server-side only
- All API calls are authenticated with Supabase auth
- Users can only access their own calendar data
- Tokens are automatically cleaned up when disconnecting

## API Endpoints

The following endpoints have been added:

- `GET /calendar/auth-url` - Get Google OAuth authorization URL
- `POST /calendar/callback` - Exchange code for tokens
- `GET /calendar/events` - Fetch user's calendar events
- `POST /calendar/disconnect` - Remove calendar connection

## Features

### Current Features
- ✅ Connect/disconnect Google Calendar
- ✅ View upcoming events (next 30 days)
- ✅ Automatic token refresh
- ✅ Visual connection status indicator

### Future Enhancement Ideas
- Create Social Planning events directly on Google Calendar
- Sync event RSVPs with calendar
- Smart scheduling suggestions based on group availability
- Calendar conflict detection when voting on event times

## Need Help?

If you encounter issues:
1. Check the browser console for errors
2. Verify all environment variables are set correctly
3. Ensure Google Calendar API is enabled
4. Check that redirect URIs match exactly
5. Review Supabase Edge Function logs for backend errors

## Privacy & Data Usage

- The app only requests read access to calendar events
- Calendar data is fetched on-demand, not stored permanently
- OAuth tokens are stored securely and encrypted
- Users can disconnect at any time to revoke access
- This app is not intended for collecting PII or securing sensitive data
