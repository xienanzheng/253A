# 📅 Google Calendar Integration Feature

## Overview

Your Social Planning App now includes **optional** Google Calendar integration! Users can connect their Google Calendar to see their upcoming events alongside their social plans.

## 🎯 Why This Feature?

When planning hangouts with friends, it's helpful to see your existing calendar commitments. This feature lets users:
- View their upcoming Google Calendar events
- Check for scheduling conflicts before voting on event times
- Keep all their social and personal commitments in one view
- Make better decisions about when they're actually available

## ✨ Key Benefits

- **Hybrid Authentication:** Works alongside your existing email/password system
- **Optional:** Users can use the app without connecting their calendar
- **Secure:** OAuth tokens stored server-side only
- **Automatic:** Token refresh happens behind the scenes
- **Privacy-First:** Calendar data is fetched on-demand, not stored permanently

## 🚀 Quick Start

### For Developers

1. **Set up Google OAuth** (5 minutes)
   - See `GOOGLE_CALENDAR_SETUP.md` for detailed instructions

2. **Configure environment variables** (2 minutes)
   - See `ENV_VARIABLES_REFERENCE.md` for exact variables needed

3. **Deploy and test** (3 minutes)
   - The code is ready to go!
   - Just add credentials and test the connection

### For Users

1. Sign in to your account
2. Look for "Connect Google Calendar" button on your profile
3. Click and authorize with Google
4. Your calendar events appear automatically
5. Disconnect anytime with the X button

## 📁 What Was Added

### New Components
- `GoogleCalendarConnect` - Connection button and status
- `CalendarEventsPanel` - Display upcoming events
- `GoogleCalendarCallback` - OAuth callback handler

### New API Endpoints
- `GET /calendar/auth-url` - Start OAuth flow
- `POST /calendar/callback` - Complete OAuth flow
- `GET /calendar/events` - Fetch calendar events
- `POST /calendar/disconnect` - Remove connection

### Database Fields
- User now includes optional Google OAuth tokens
- Connection status tracked per user

## 🔐 Security

- ✅ OAuth 2.0 standard authentication
- ✅ Server-side token storage only
- ✅ Automatic token refresh
- ✅ User-specific access controls
- ✅ Tokens cleared on disconnect
- ✅ No PII or sensitive data stored long-term

## 🎨 User Experience

### Connected State
```
┌─────────────────────────────────────┐
│ 👤 John Doe                         │
│    john@example.com                 │
│                                     │
│    📅 3 Active Events               │
│    👥 5 Groups                      │
│    📊 2 Active Polls                │
│                                     │
│    ✅ Calendar Connected  ❌        │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ 📅 Your Google Calendar             │
│ Upcoming events from your calendar  │
├─────────────────────────────────────┤
│ Team Meeting                        │
│ 🕐 Mon, Jan 15, 2:00 PM            │
│ 📍 Conference Room A                │
├─────────────────────────────────────┤
│ Dentist Appointment                 │
│ 🕐 Tue, Jan 16, 10:00 AM           │
│ 📍 123 Main St                      │
└─────────────────────────────────────┘
```

### Disconnected State
```
┌─────────────────────────────────────┐
│ 👤 John Doe                         │
│    john@example.com                 │
│                                     │
│    📅 3 Active Events               │
│    👥 5 Groups                      │
│    📊 2 Active Polls                │
│                                     │
│    [Connect Google Calendar]        │
└─────────────────────────────────────┘
```

## 🔧 Technical Details

### OAuth Scopes Used
- `calendar.readonly` - Read calendar events
- `calendar.events` - Future: Create/update events

### Token Lifecycle
1. User connects → Get access + refresh tokens
2. Access token expires after ~1 hour
3. Backend auto-refreshes using refresh token
4. Refresh token is long-lived (until revoked)
5. User disconnects → All tokens deleted

### API Rate Limits
- Google Calendar API: 1,000,000 queries/day
- Per-user quota: 10,000 queries/day
- This is more than sufficient for typical usage

## 📊 Future Enhancement Ideas

### Phase 2 (Potential)
- **Two-way sync:** Create Social Planning events on Google Calendar
- **Smart scheduling:** Suggest times when all group members are free
- **Conflict detection:** Warn about calendar conflicts when voting
- **Multiple calendars:** Choose which calendar to sync

### Phase 3 (Potential)
- **Calendar invites:** Send Google Calendar invites to attendees
- **Availability matrix:** Visual grid of group availability
- **Timezone support:** Handle events across timezones
- **Recurring events:** Smart handling of repeating calendar events

## 🐛 Troubleshooting

### Connection fails
1. Check Google Cloud Console credentials are correct
2. Verify environment variables are set in Supabase
3. Ensure redirect URI matches exactly
4. Check browser console for specific errors

### Events don't load
1. Check browser network tab for API errors
2. Verify Calendar API is enabled in Google Cloud
3. Check Supabase Edge Function logs
4. Try disconnecting and reconnecting

### Token refresh issues
1. This should happen automatically
2. Check Edge Function logs for refresh errors
3. If persistent, disconnect and reconnect calendar

See `GOOGLE_CALENDAR_SETUP.md` for detailed troubleshooting.

## 📝 Documentation Files

- `GOOGLE_CALENDAR_SETUP.md` - Complete setup instructions
- `ENV_VARIABLES_REFERENCE.md` - Environment variable guide
- `CALENDAR_IMPLEMENTATION_SUMMARY.md` - Technical implementation details
- `CALENDAR_FEATURE_README.md` - This file

## 🎉 You're All Set!

The code is complete and ready to use. Just:
1. Set up Google OAuth credentials
2. Add environment variables to Supabase
3. Test the connection

Your users will love having their calendar integrated with their social plans!

## 💬 Questions?

Refer to the setup guide for step-by-step instructions, or check the implementation summary for technical details about how it all works.

Happy planning! 🎊
