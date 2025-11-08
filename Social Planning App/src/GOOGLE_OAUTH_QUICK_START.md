# Google OAuth Quick Start Guide

This guide will help you set up Google Calendar OAuth in **under 10 minutes**.

## Prerequisites

- A Google account
- Your Supabase project URL: `https://lxdeilzwbynnzaobtwdb.supabase.co`

## Step-by-Step Setup

### 1️⃣ Create Google Cloud Project (2 minutes)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click the project dropdown at the top → **NEW PROJECT**
3. Enter project name: `Social Planning App`
4. Click **CREATE**
5. Wait for project creation (about 10 seconds)

### 2️⃣ Enable Google Calendar API (1 minute)

1. Make sure your new project is selected (check top dropdown)
2. Go to **Navigation Menu** (☰) → **APIs & Services** → **Library**
3. Search for: `Google Calendar API`
4. Click on **Google Calendar API**
5. Click **ENABLE**

### 3️⃣ Configure OAuth Consent Screen (3 minutes)

1. Go to **Navigation Menu** (☰) → **APIs & Services** → **OAuth consent screen**
2. Select **External** → Click **CREATE**
3. Fill in the required fields:
   - **App name**: `Social Planning App`
   - **User support email**: Select your email from dropdown
   - **Developer contact information**: Enter your email
4. Click **SAVE AND CONTINUE**
5. On "Scopes" page, click **ADD OR REMOVE SCOPES**
6. Scroll down and manually add these scopes:
   ```
   https://www.googleapis.com/auth/calendar.readonly
   https://www.googleapis.com/auth/calendar.events
   ```
7. Click **UPDATE** → **SAVE AND CONTINUE**
8. On "Test users" page, click **ADD USERS**
9. Add your email address (and any other test user emails)
10. Click **ADD** → **SAVE AND CONTINUE**
11. Review and click **BACK TO DASHBOARD**

### 4️⃣ Create OAuth Credentials (2 minutes)

1. Go to **Navigation Menu** (☰) → **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. If you see "To create an OAuth client ID, you must first set product name on the consent screen":
   - Click **CONFIGURE CONSENT SCREEN**
   - Follow Step 3 above
   - Come back to this step
4. Select **Application type**: `Web application`
5. **Name**: `Social Planning Web Client`
6. Under **Authorized redirect URIs**, click **+ ADD URI**
7. Add your redirect URIs:
   - For production: `https://your-app-domain.com/oauth/callback`
   - For local testing: `http://localhost:3000/oauth/callback`
   - Note: You can add multiple URIs
8. Click **CREATE**
9. A popup will show your credentials:
   - **Copy the Client ID** (looks like: `123456789-abcdef.apps.googleusercontent.com`)
   - **Copy the Client Secret** (looks like: `GOCSPX-abc123def456`)
   - Keep this popup open or save these values!

### 5️⃣ Add Secrets to Supabase (2 minutes)

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project (lxdeilzwbynnzaobtwdb)
3. Click **Settings** (gear icon) → **Edge Functions**
4. Scroll down to **Secrets** section
5. Add these three secrets by clicking **Add new secret**:

   **Secret 1:**
   - Name: `GOOGLE_CLIENT_ID`
   - Value: `[paste your Client ID from step 4]`
   - Click **Save**

   **Secret 2:**
   - Name: `GOOGLE_CLIENT_SECRET`
   - Value: `[paste your Client Secret from step 4]`
   - Click **Save**

   **Secret 3:**
   - Name: `GOOGLE_REDIRECT_URI`
   - Value: `http://localhost:3000/oauth/callback` (for local testing)
   - Or: `https://your-deployed-app-url.com/oauth/callback` (for production)
   - Click **Save**

6. **Important**: After adding secrets, you need to **redeploy** your Edge Function:
   - The Edge Function will automatically pick up the new environment variables
   - If changes don't reflect, go to **Edge Functions** → **server** → **Redeploy**

### 6️⃣ Test the Integration (1 minute)

1. Open your Social Planning App
2. Sign up or log in with email/password
3. Look for the "Connect Google Calendar" button (usually in profile/settings)
4. Click "Connect Google Calendar"
5. You should be redirected to Google's authorization page
6. Select your Google account
7. Click **Allow** to grant permissions
8. You should be redirected back to your app
9. Your calendar should now show as connected! 🎉

## Troubleshooting

### Error: "Access blocked: This app's request is invalid"

**Solution**: Your OAuth consent screen isn't properly configured.
- Go back to Step 3
- Make sure you saved the consent screen
- Add the required scopes
- Add your email as a test user

### Error: "redirect_uri_mismatch"

**Solution**: Your redirect URI doesn't match exactly.
- Go to Google Cloud Console → Credentials
- Click on your OAuth client ID
- Check the **Authorized redirect URIs**
- Make sure it **exactly** matches the URL in your app
- Remember: `http://localhost:3000` ≠ `http://localhost:3000/`
- No trailing slashes!

### Error: "Invalid client"

**Solution**: Your Client ID or Client Secret is incorrect.
- Double-check the values in Supabase Secrets
- Make sure there are no extra spaces before/after
- Copy them again from Google Cloud Console if needed

### Error: "Calendar not connected" in the app

**Solution**: Check Supabase Edge Function logs
- Go to Supabase Dashboard → **Edge Functions** → **server** → **Logs**
- Look for errors related to Google OAuth
- Common issues:
  - Missing secrets
  - Incorrect secret values
  - Edge function needs redeployment

### Calendar events not showing

**Solution**: 
1. Check that you authorized the correct scopes
2. Make sure you have events in your Google Calendar
3. Check Edge Function logs for API errors
4. Verify your access token hasn't expired

## Environment-Specific Setup

### Local Development

Use `http://localhost:3000/oauth/callback` as your redirect URI.

**Supabase Secret:**
```
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth/callback
```

**Google Cloud Console:**
- Add `http://localhost:3000/oauth/callback` to Authorized redirect URIs

### Production Deployment

Use your actual domain as the redirect URI.

**Supabase Secret:**
```
GOOGLE_REDIRECT_URI=https://your-app.com/oauth/callback
```

**Google Cloud Console:**
- Add `https://your-app.com/oauth/callback` to Authorized redirect URIs

**Note**: You can have both URIs configured at the same time!

## Publishing Your App (Optional)

Your app is currently in **Testing mode**, which means:
- ✅ Only test users can connect their calendar
- ✅ Perfect for development and testing
- ❌ Other users will see "This app hasn't been verified"

To allow any user to connect:

1. Go to Google Cloud Console → **OAuth consent screen**
2. Click **PUBLISH APP**
3. Click **CONFIRM**
4. Google will review your app (can take 1-7 days)
5. Once approved, any user can connect their calendar

**For now**: Just add your friends' emails as test users in Step 3!

## Quick Reference

### Google Cloud Console URLs

- **Dashboard**: https://console.cloud.google.com/
- **APIs Library**: https://console.cloud.google.com/apis/library
- **Credentials**: https://console.cloud.google.com/apis/credentials
- **OAuth Consent**: https://console.cloud.google.com/apis/credentials/consent

### Supabase Dashboard URLs

- **Dashboard**: https://supabase.com/dashboard/project/lxdeilzwbynnzaobtwdb
- **Edge Functions**: https://supabase.com/dashboard/project/lxdeilzwbynnzaobtwdb/functions
- **Edge Function Logs**: https://supabase.com/dashboard/project/lxdeilzwbynnzaobtwdb/functions/logs

### Required OAuth Scopes

```
https://www.googleapis.com/auth/calendar.readonly
https://www.googleapis.com/auth/calendar.events
```

### Environment Variables to Set

```
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-secret-here
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth/callback
```

## Next Steps

After completing this setup:

1. ✅ Test the OAuth flow with your account
2. ✅ Add your friends as test users if they want to try
3. ✅ Test calendar event display
4. ✅ Test calendar sync
5. 📝 Consider publishing the app for public use (optional)

## Support Resources

- [Google Calendar API Docs](https://developers.google.com/calendar/api/guides/overview)
- [OAuth 2.0 Docs](https://developers.google.com/identity/protocols/oauth2)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)

## Checklist

- [ ] Google Cloud Project created
- [ ] Google Calendar API enabled
- [ ] OAuth consent screen configured
- [ ] Test users added
- [ ] OAuth client ID created
- [ ] Client ID copied
- [ ] Client Secret copied
- [ ] Redirect URI added to Google Console
- [ ] GOOGLE_CLIENT_ID added to Supabase
- [ ] GOOGLE_CLIENT_SECRET added to Supabase
- [ ] GOOGLE_REDIRECT_URI added to Supabase
- [ ] Edge Function redeployed (if needed)
- [ ] Tested OAuth flow
- [ ] Calendar connected successfully

🎉 **You're done!** Your Social Planning App now has Google Calendar integration!
