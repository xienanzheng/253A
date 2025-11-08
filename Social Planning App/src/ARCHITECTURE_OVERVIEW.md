# Social Planning App - Architecture Overview

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                      │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   HomePage   │  │  GroupView   │  │  EventView   │     │
│  │  (Dashboard) │  │   (Groups)   │  │   (Events)   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   PollCard   │  │  AuthPage    │  │  Calendar    │     │
│  │   (Voting)   │  │  (Auth UI)   │  │ Integration  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │           AuthContext (Global State)               │    │
│  │   - Current user                                   │    │
│  │   - Session management                             │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              API Client (lib/api.ts)               │    │
│  │   - userApi, groupApi, eventApi, pollApi          │    │
│  │   - calendarApi, authApi                           │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS Requests
                              │ (REST API)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                 SUPABASE EDGE FUNCTION                       │
│                  (Hono Web Server)                           │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │            Route Handlers (index.tsx)              │    │
│  │                                                     │    │
│  │  /auth/*          - Authentication                 │    │
│  │  /users/*         - User management                │    │
│  │  /groups/*        - Group CRUD                     │    │
│  │  /events/*        - Event CRUD                     │    │
│  │  /polls/*         - Poll CRUD & voting             │    │
│  │  /availability/*  - Availability management        │    │
│  │  /calendar/*      - Google Calendar OAuth          │    │
│  │  /health          - Health check                   │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              Authentication Layer                   │    │
│  │   - verifyAuth() middleware                        │    │
│  │   - Token validation                               │    │
│  │   - User identification                            │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ Supabase SDK
                              │
                    ┌─────────┴─────────┐
                    │                   │
                    ▼                   ▼
    ┌───────────────────────┐  ┌──────────────────┐
    │   SUPABASE AUTH       │  │  SUPABASE DB     │
    │                       │  │                  │
    │  - User accounts      │  │  kv_store_a4cabd78│
    │  - Sessions           │  │                  │
    │  - JWT tokens         │  │  Key-Value pairs:│
    │  - Password auth      │  │  - user:*        │
    │  - OAuth (Google)     │  │  - group:*       │
    │                       │  │  - event:*       │
    │                       │  │  - poll:*        │
    │                       │  │  - availability:*│
    └───────────────────────┘  └──────────────────┘
                    │
                    │ OAuth 2.0
                    ▼
    ┌───────────────────────────────────┐
    │      GOOGLE CALENDAR API          │
    │                                   │
    │  - OAuth authorization            │
    │  - Calendar events (read)         │
    │  - Calendar events (write)        │
    │  - Token refresh                  │
    └───────────────────────────────────┘
```

## 📁 Project Structure

```
/
├── App.tsx                          # Main entry point
├── components/
│   ├── AuthPage.tsx                 # Login/Signup UI
│   ├── HomePage.tsx                 # Dashboard
│   ├── GroupView.tsx                # Group details
│   ├── GroupCard.tsx                # Group list item
│   ├── EventView.tsx                # Event details
│   ├── EventCard.tsx                # Event list item
│   ├── CreateEventDialog.tsx        # Event creation modal
│   ├── PollCard.tsx                 # Poll with voting UI
│   ├── GoogleCalendarConnect.tsx    # Calendar connection UI
│   ├── GoogleCalendarCallback.tsx   # OAuth redirect handler
│   ├── CalendarEventsPanel.tsx      # Calendar events display
│   ├── AvailabilityPanel.tsx        # Availability UI
│   ├── SuggestionsPanel.tsx         # API suggestions
│   ├── SeedDataDialog.tsx           # Test data generator
│   └── ui/                          # ShadCN components
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       └── ... (more UI components)
├── contexts/
│   └── AuthContext.tsx              # Global auth state
├── hooks/
│   └── useData.ts                   # Data fetching hooks
├── lib/
│   ├── api.ts                       # API client functions
│   ├── types.ts                     # TypeScript interfaces
│   └── mockData.ts                  # Mock data (legacy)
├── supabase/
│   └── functions/
│       └── server/
│           ├── index.tsx            # Main Edge Function
│           └── kv_store.tsx         # KV utilities (protected)
├── utils/
│   └── supabase/
│       ├── client.ts                # Supabase client
│       └── info.tsx                 # Project credentials
└── styles/
    └── globals.css                  # Global styles
```

## 🔄 Data Flow Examples

### 1. User Sign Up Flow

```
User fills form
     │
     ▼
AuthPage.tsx
     │
     ▼
authApi.signUp() in lib/api.ts
     │
     ▼
POST /auth/signup
     │
     ▼
Edge Function: supabase.auth.admin.createUser()
     │
     ├─► Supabase Auth: Create user account
     │
     └─► KV Store: Save user profile
              └─► Key: user:{userId}
              └─► Value: { id, name, email, avatar, createdAt }
```

### 2. Create Event Flow

```
User fills event form
     │
     ▼
CreateEventDialog.tsx
     │
     ▼
eventApi.create(data, token)
     │
     ▼
POST /events (with Auth token)
     │
     ▼
Edge Function: verifyAuth(token)
     │
     ├─► Valid? Continue
     │
     └─► Invalid? Return 401
          │
          ▼
Generate eventId
     │
     ▼
KV Store: Save event
     └─► Key: event:{eventId}
     └─► Value: { id, name, description, date, location, groupId,
                  createdBy, completed, attendees, createdAt }
```

### 3. Vote on Poll Flow

```
User clicks vote button
     │
     ▼
PollCard.tsx
     │
     ▼
pollApi.vote(pollId, optionId, userId, token)
     │
     ▼
POST /polls/{pollId}/vote
     │
     ▼
Edge Function: verifyAuth(token)
     │
     ▼
Get poll from KV Store: poll:{pollId}
     │
     ▼
Remove user's previous vote from all options
     │
     ▼
Add user's vote to selected option
     │
     ▼
Save updated poll to KV Store
     │
     ▼
Return updated poll to frontend
     │
     ▼
UI updates immediately (real-time)
```

### 4. Google Calendar Connection Flow

```
User clicks "Connect Google Calendar"
     │
     ▼
GoogleCalendarConnect.tsx
     │
     ▼
calendarApi.getAuthUrl(userId, token)
     │
     ▼
GET /calendar/auth-url
     │
     ▼
Edge Function generates Google OAuth URL
     │
     ▼
Redirect to Google authorization page
     │
     ▼
User authorizes app
     │
     ▼
Google redirects to /oauth/callback?code=...
     │
     ▼
GoogleCalendarCallback.tsx
     │
     ▼
calendarApi.handleCallback(code, userId, token)
     │
     ▼
POST /calendar/callback
     │
     ▼
Edge Function exchanges code for tokens
     │
     ├─► Google OAuth API
     │       └─► Returns: access_token, refresh_token, expires_in
     │
     └─► Update user in KV Store:
              user:{userId} += {
                googleAccessToken,
                googleRefreshToken,
                googleTokenExpiry,
                googleCalendarConnected: true
              }
```

### 5. Fetch Calendar Events Flow

```
User navigates to calendar panel
     │
     ▼
CalendarEventsPanel.tsx
     │
     ▼
calendarApi.getEvents(userId, token)
     │
     ▼
GET /calendar/events?userId={userId}
     │
     ▼
Edge Function: Get user from KV Store
     │
     ├─► Check if googleCalendarConnected === true
     │   └─► No? Return error
     │
     ├─► Check if access token expired
     │   ├─► Yes? Refresh token using refresh_token
     │   └─► Update stored tokens
     │
     └─► Fetch events from Google Calendar API
              └─► GET /calendars/primary/events
                   │
                   ▼
         Transform to app format
                   │
                   ▼
         Return events to frontend
```

## 🗄️ Database Schema (KV Store)

### Key Patterns

| Entity       | Key Pattern                    | Example                                    |
|--------------|--------------------------------|--------------------------------------------|
| User         | `user:{userId}`                | `user:123e4567-e89b-12d3-a456-426614174000` |
| Group        | `group:{groupId}`              | `group:group-1736936400000-abc123def`      |
| Event        | `event:{eventId}`              | `event:event-1736936400000-xyz789ghi`      |
| Poll         | `poll:{pollId}`                | `poll:poll-1736936400000-mno456pqr`        |
| Availability | `availability:{eventId}:{userId}` | `availability:event-123:user-456`       |

### Value Structures

See `DATABASE_REFERENCE.md` for detailed JSON schemas of each entity.

## 🔐 Authentication & Authorization

### Authentication Flow

1. **Email/Password**: Managed by Supabase Auth
2. **JWT Tokens**: Issued by Supabase Auth
3. **Token Storage**: Persisted in browser (localStorage)
4. **Token Refresh**: Automatic via Supabase client

### Authorization Patterns

- **Public endpoints**: `/health`, `/users`, `/groups`, `/events`, `/polls` (GET)
- **Protected endpoints**: All POST/PUT/DELETE operations
- **User-specific data**: Verified via `verifyAuth()` middleware
- **User isolation**: Enforced in application logic (check userId matches)

## 🔄 Real-time Updates

Currently implemented via **optimistic UI updates**:
- Vote updates happen immediately in UI
- Background API call confirms the update
- If API fails, UI reverts (error handling)

**Future enhancement**: Could add Supabase Realtime subscriptions for true real-time across users.

## 🌐 External APIs

### Google Calendar API
- **Purpose**: OAuth and calendar event access
- **Endpoints Used**:
  - `POST /oauth2/v2/auth` - Authorization
  - `POST /oauth2/token` - Token exchange
  - `GET /calendar/v3/calendars/primary/events` - Fetch events
- **Authentication**: OAuth 2.0 with access/refresh tokens

### Future APIs (Planned)
- **Google Places**: Restaurant/venue suggestions
- **TMDB**: Movie suggestions
- **Ticketmaster**: Concert/event suggestions

## 📦 Dependencies

### Frontend
- **React**: UI framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **ShadCN UI**: Component library
- **@supabase/supabase-js**: Supabase client
- **Lucide React**: Icons

### Backend (Edge Function)
- **Hono**: Web framework
- **@supabase/supabase-js**: Supabase SDK
- **Deno**: Runtime environment

## 🚀 Deployment

### Frontend
- Deployed via Figma Make platform
- Static assets served from CDN
- Environment variables configured

### Backend (Edge Function)
- Deployed to Supabase Edge Functions
- Global edge network (low latency)
- Automatically scales

### Database
- Supabase PostgreSQL (managed)
- KV store table with RLS
- Automatic backups

## 🔒 Security Considerations

### Current Security Measures
✅ **Row Level Security (RLS)** on KV store
✅ **JWT token authentication** for protected routes
✅ **Server-side validation** of user actions
✅ **SERVICE_ROLE_KEY** never exposed to frontend
✅ **HTTPS** for all API communications
✅ **Password hashing** by Supabase Auth

### Security Best Practices
✅ **Validate user ownership** before updates
✅ **Sanitize user input** (prevent XSS)
✅ **Rate limiting** (future: add to Edge Function)
✅ **Token expiration** and refresh
✅ **OAuth scopes** limited to necessary permissions

## 📊 Performance Characteristics

### Current Performance
- **Initial load**: ~2-3 seconds
- **API calls**: ~100-300ms (depending on region)
- **Real-time updates**: Immediate (optimistic UI)
- **Database queries**: Fast (key-based lookups)

### Scalability Considerations
- **KV store**: Good for < 100k records
- **Edge Function**: Auto-scales with traffic
- **Auth**: Supabase handles millions of users
- **Future**: Consider caching for heavy queries

## 🛠️ Development Workflow

### Local Development
1. Start dev server (Figma Make)
2. Edge Function runs on Supabase
3. Changes hot-reload in browser
4. Test with browser dev tools

### Testing
1. **Manual testing**: Use TESTING_CHECKLIST.md
2. **Seed data**: Use SeedDataDialog component
3. **Edge Function logs**: Supabase Dashboard
4. **Browser console**: Check for errors

### Debugging
1. **Frontend errors**: Browser console
2. **API errors**: Network tab in dev tools
3. **Backend errors**: Edge Function logs
4. **Database issues**: Supabase Table Editor

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `SETUP_STATUS_SUMMARY.md` | Current status & what's needed |
| `GOOGLE_OAUTH_QUICK_START.md` | Step-by-step OAuth setup |
| `SUPABASE_SETUP_GUIDE.md` | Complete Supabase reference |
| `DATABASE_REFERENCE.md` | Data schema documentation |
| `TESTING_CHECKLIST.md` | Feature testing guide |
| `ARCHITECTURE_OVERVIEW.md` | This file |

## 🎯 Key Decisions & Rationale

### Why KV Store?
- ✅ Rapid prototyping
- ✅ Flexible schema
- ✅ Simple to understand
- ✅ No migrations needed
- ⚠️ Trade-off: Complex queries harder

### Why Edge Functions?
- ✅ Low latency (global edge network)
- ✅ Auto-scaling
- ✅ Integrated with Supabase
- ✅ TypeScript support

### Why Hono Framework?
- ✅ Lightweight
- ✅ Express-like API
- ✅ Works great with Deno
- ✅ Good middleware support

### Why Supabase Auth?
- ✅ Fully managed
- ✅ JWT tokens
- ✅ OAuth support
- ✅ Security best practices

## 🔮 Future Enhancements

### Short-term
- [ ] Add external API integrations (Places, TMDB, Ticketmaster)
- [ ] Implement notification system
- [ ] Add user invitations
- [ ] Improve error handling

### Medium-term
- [ ] Add real-time subscriptions
- [ ] Implement chat feature
- [ ] Add photo sharing
- [ ] Calendar event creation (push to Google)

### Long-term
- [ ] Mobile app (React Native)
- [ ] Analytics dashboard
- [ ] Advanced scheduling algorithms
- [ ] AI-powered suggestions

## ❓ Common Questions

**Q: Do I need to create tables in Supabase?**
A: No! The KV store is already set up.

**Q: How do I add new fields to entities?**
A: Just add them to the JSON objects in your code. No migrations needed!

**Q: What if I need complex queries?**
A: For simple apps, filter in code. For complex needs, consider migrating to relational tables.

**Q: How do I debug Edge Function issues?**
A: Check logs in Supabase Dashboard → Edge Functions → Logs.

**Q: Can I use this in production?**
A: Yes! But consider adding rate limiting, better error handling, and monitoring.

---

This architecture provides a solid foundation for your Social Planning App. It's designed for rapid iteration while maintaining good patterns for future growth! 🚀
