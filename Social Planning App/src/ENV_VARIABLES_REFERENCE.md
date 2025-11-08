# Environment Variables Reference

## Required Environment Variables for Google Calendar Integration

Add these to your Supabase project's Edge Functions environment variables:

### 1. GOOGLE_CLIENT_ID
**Description:** OAuth 2.0 Client ID from Google Cloud Console  
**Example:** `123456789-abcdefghijklmnop.apps.googleusercontent.com`  
**How to get:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Navigate to "APIs & Services" > "Credentials"
4. Find your OAuth 2.0 Client ID
5. Copy the Client ID value

### 2. GOOGLE_CLIENT_SECRET
**Description:** OAuth 2.0 Client Secret from Google Cloud Console  
**Example:** `GOCSPX-AbCdEfGhIjKlMnOpQrStUvWxYz`  
**How to get:**
1. Same location as Client ID
2. Click on the OAuth 2.0 Client ID name
3. Copy the Client Secret value
⚠️ **Keep this secret!** Never commit to version control

### 3. GOOGLE_REDIRECT_URI
**Description:** The callback URL for OAuth flow  
**Format:** `https://your-domain.com/oauth/callback`  
**Examples:**
- Development: `http://localhost:3000/oauth/callback`
- Production: `https://social-planning-app.com/oauth/callback`

⚠️ **Important:** This MUST exactly match one of the Authorized Redirect URIs in your Google Cloud Console OAuth configuration.

## How to Set Environment Variables in Supabase

### Via Supabase Dashboard:
1. Go to your project dashboard
2. Click "Project Settings" (gear icon)
3. Navigate to "Edge Functions" section
4. Click "Add secret" or "Manage secrets"
5. Add each variable:
   - Name: `GOOGLE_CLIENT_ID`
   - Value: `your-actual-client-id`
6. Repeat for all three variables
7. Click "Save"

### Via Supabase CLI:
```bash
# Set individual secrets
supabase secrets set GOOGLE_CLIENT_ID=your_client_id
supabase secrets set GOOGLE_CLIENT_SECRET=your_client_secret
supabase secrets set GOOGLE_REDIRECT_URI=https://your-domain.com/oauth/callback

# Or set all at once from .env file
supabase secrets set --env-file .env
```

## Environment-Specific Values

### Development Environment
```env
GOOGLE_CLIENT_ID=your_dev_client_id
GOOGLE_CLIENT_SECRET=your_dev_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth/callback
```

### Production Environment
```env
GOOGLE_CLIENT_ID=your_prod_client_id
GOOGLE_CLIENT_SECRET=your_prod_client_secret
GOOGLE_REDIRECT_URI=https://yourdomain.com/oauth/callback
```

💡 **Tip:** You can use the same Google OAuth credentials for both dev and prod, just make sure both redirect URIs are added in Google Cloud Console.

## Existing Supabase Environment Variables

Your project should already have these (don't modify):

- `SUPABASE_URL` - Your project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Backend service key
- `SUPABASE_ANON_KEY` - Public anonymous key

## Testing Your Configuration

To verify your environment variables are set correctly:

1. Go to Supabase Dashboard > Edge Functions
2. Check if all three Google variables appear in the list
3. Try connecting a calendar in your app
4. Check Edge Function logs for any "undefined" variable errors

## Troubleshooting

### "Invalid client" error
- ❌ Wrong Client ID or Client Secret
- ✅ Double-check values in Google Cloud Console
- ✅ Ensure no extra spaces in the values
- ✅ Verify variables are saved in Supabase

### "Redirect URI mismatch" error
- ❌ GOOGLE_REDIRECT_URI doesn't match Google Console
- ✅ Check for trailing slashes (must match exactly)
- ✅ Verify http vs https
- ✅ Check domain spelling

### "Environment variable undefined" in logs
- ❌ Variables not set in Supabase
- ✅ Set via dashboard or CLI
- ✅ Restart Edge Function after setting
- ✅ Check variable names match exactly (case-sensitive)

## Security Best Practices

✅ **DO:**
- Use different credentials for dev and prod
- Rotate credentials periodically
- Store credentials only in Supabase Edge Functions
- Use HTTPS in production redirect URIs

❌ **DON'T:**
- Commit credentials to Git
- Share credentials publicly
- Hardcode credentials in frontend
- Use HTTP in production (must be HTTPS)

## Quick Setup Checklist

- [ ] Created Google Cloud Project
- [ ] Enabled Google Calendar API
- [ ] Created OAuth 2.0 credentials
- [ ] Added redirect URI to Google Console
- [ ] Set GOOGLE_CLIENT_ID in Supabase
- [ ] Set GOOGLE_CLIENT_SECRET in Supabase
- [ ] Set GOOGLE_REDIRECT_URI in Supabase
- [ ] Verified all three variables are set
- [ ] Tested calendar connection in app
- [ ] Confirmed events load correctly

## Need the Setup Guide?

See `GOOGLE_CALENDAR_SETUP.md` for complete step-by-step instructions.
