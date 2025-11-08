# 📊 Visual Guide - Social Planning App

## 🎯 Setup Status Dashboard

```
┌─────────────────────────────────────────────────────────┐
│         SOCIAL PLANNING APP - SETUP STATUS              │
│                                                          │
│  ✅ Supabase Project     [████████████████] 100%        │
│  ✅ Database (KV Store)  [████████████████] 100%        │
│  ✅ Edge Function        [████████████████] 100%        │
│  ✅ Authentication       [████████████████] 100%        │
│  ✅ Environment Vars     [████████████████] 100%  (7/7) │
│  ✅ Google OAuth         [████████████████] 100%        │
│                                                          │
│  OVERALL STATUS:  ✅ 100% COMPLETE - READY TO USE!      │
└─────────────────────────────────────────────────────────┘
```

---

## 🏗️ System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│                         🌐 FRONTEND                              │
│                      (React + TypeScript)                        │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │   Home   │  │  Groups  │  │  Events  │  │  Polls   │       │
│  │   Page   │  │   View   │  │   View   │  │   Vote   │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                  │
│  ┌──────────┐  ┌──────────┐                                    │
│  │   Auth   │  │ Calendar │                                    │
│  │   Page   │  │  Connect │                                    │
│  └──────────┘  └──────────┘                                    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐       │
│  │          AuthContext (Global State)                 │       │
│  │  • Current user                                     │       │
│  │  • JWT token                                        │       │
│  │  • Session management                               │       │
│  └─────────────────────────────────────────────────────┘       │
│                                                                  │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           │ HTTPS / REST API
                           │ Authorization: Bearer {token}
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                                                                  │
│               ⚡ SUPABASE EDGE FUNCTION                          │
│                  (Hono Web Server)                               │
│                 Global Edge Network                              │
│                                                                  │
│  Routes:                                                         │
│  ┌────────────────────────────────────────────────────┐         │
│  │  /auth/*         → Authentication                  │         │
│  │  /users/*        → User CRUD                       │         │
│  │  /groups/*       → Group CRUD                      │         │
│  │  /events/*       → Event CRUD                      │         │
│  │  /polls/*        → Poll CRUD + Voting              │         │
│  │  /availability/* → Availability                    │         │
│  │  /calendar/*     → Google Calendar OAuth           │         │
│  │  /health         → Health Check                    │         │
│  └────────────────────────────────────────────────────┘         │
│                                                                  │
│  Middleware:                                                     │
│  • CORS (allow all)                                              │
│  • Logger (console.log)                                          │
│  • Auth verification (JWT)                                       │
│                                                                  │
└───────────────┬──────────────────────────┬──────────────────────┘
                │                          │
                │                          │
        ┌───────▼────────┐        ┌───────▼────────┐
        │                │        │                │
        │  🔐 SUPABASE   │        │  🗄️ SUPABASE   │
        │     AUTH       │        │   DATABASE     │
        │                │        │                │
        │  • Email/Pass  │        │ kv_store_a4cabd78 │
        │  • JWT Tokens  │        │                │
        │  • Sessions    │        │  Key-Value     │
        │  • OAuth       │        │  Storage       │
        │                │        │                │
        └────────────────┘        └────────────────┘
                │
                │ OAuth 2.0
                │
        ┌───────▼────────────────┐
        │                        │
        │  📅 GOOGLE CALENDAR    │
        │         API            │
        │                        │
        │  • Authorization       │
        │  • Token Exchange      │
        │  • Calendar Events     │
        │  • Token Refresh       │
        │                        │
        └────────────────────────┘
```

---

## 🔄 User Journey Flows

### 1️⃣ Sign Up & Login Flow

```
👤 User
  │
  ├─► Opens app
  │
  ├─► Sees AuthPage
  │
  ├─► Clicks "Sign Up"
  │
  ├─► Enters:
  │    • Name: "Alex"
  │    • Email: "alex@example.com"
  │    • Password: "********"
  │
  ├─► Submits form
  │
  ▼
⚡ Edge Function
  │
  ├─► POST /auth/signup
  │
  ├─► Supabase Auth creates user
  │    • Generates UUID
  │    • Hashes password
  │    • Creates session
  │    • Returns JWT token
  │
  ├─► Saves profile to KV Store
  │    • Key: user:{userId}
  │    • Value: {name, email, avatar, ...}
  │
  ├─► Returns user + session
  │
  ▼
👤 User
  │
  ├─► Receives JWT token
  │
  ├─► AuthContext stores:
  │    • User object
  │    • JWT token
  │
  ├─► Redirected to HomePage
  │
  └─► ✅ Logged in!
```

---

### 2️⃣ Create Event Flow

```
👤 User (logged in)
  │
  ├─► Clicks "Create Event"
  │
  ├─► Opens dialog
  │
  ├─► Fills form:
  │    • Name: "Movie Night"
  │    • Description: "Marvel movie"
  │    • Date: "2025-01-20"
  │    • Location: "AMC Theater"
  │    • Group: "Weekend Warriors"
  │
  ├─► Clicks "Create"
  │
  ▼
⚡ Edge Function
  │
  ├─► POST /events
  │    Authorization: Bearer {jwt_token}
  │
  ├─► verifyAuth(token)
  │    • Validates JWT
  │    • Gets user ID
  │
  ├─► Generates event ID
  │    • event-1234567890-abc123
  │
  ├─► Creates event object:
  │    {
  │      id: "event-1234567890-abc123",
  │      name: "Movie Night",
  │      description: "Marvel movie",
  │      date: "2025-01-20T19:00:00Z",
  │      location: "AMC Theater",
  │      groupId: "group-...",
  │      createdBy: "{userId}",
  │      completed: false,
  │      attendees: ["{userId}"],
  │      createdAt: "2025-11-08T..."
  │    }
  │
  ├─► Saves to KV Store
  │    • Key: event:event-1234567890-abc123
  │    • Value: {event object}
  │
  ├─► Returns event
  │
  ▼
👤 User
  │
  ├─► Receives new event
  │
  ├─► Event appears in list
  │
  ├─► Dialog closes
  │
  └─► ✅ Event created!
```

---

### 3️⃣ Vote on Poll Flow

```
👤 User (logged in)
  │
  ├─► Sees poll: "Which movie?"
  │    • Option 1: "Guardians" (0 votes)
  │    • Option 2: "Spider-Man" (0 votes)
  │
  ├─► Clicks vote on "Guardians"
  │
  ▼
⚡ Edge Function
  │
  ├─► POST /polls/{pollId}/vote
  │    Body: {
  │      optionId: "opt-...-0",
  │      userId: "{userId}"
  │    }
  │
  ├─► verifyAuth(token)
  │
  ├─► Gets poll from KV Store
  │    • Key: poll:{pollId}
  │
  ├─► Removes previous vote (if any)
  │    • Loop through all options
  │    • Remove userId from votes array
  │
  ├─► Adds new vote
  │    • Find option by optionId
  │    • Add userId to votes array
  │
  ├─► Saves updated poll
  │    • Key: poll:{pollId}
  │    • Value: {updated poll}
  │
  ├─► Returns updated poll
  │
  ▼
👤 User
  │
  ├─► UI updates immediately
  │    • Option 1: "Guardians" (1 vote) ⬅ highlighted
  │    • Option 2: "Spider-Man" (0 votes)
  │
  └─► ✅ Vote counted!
```

---

### 4️⃣ Google Calendar Connection Flow

```
👤 User (logged in)
  │
  ├─► Clicks "Connect Google Calendar"
  │
  ▼
⚡ Edge Function
  │
  ├─► GET /calendar/auth-url
  │
  ├─► Generates OAuth URL:
  │    https://accounts.google.com/o/oauth2/v2/auth?
  │      client_id={GOOGLE_CLIENT_ID}
  │      redirect_uri={GOOGLE_REDIRECT_URI}
  │      scope=calendar.readonly+calendar.events
  │      state={userId}
  │
  ├─► Returns { authUrl }
  │
  ▼
👤 User
  │
  ├─► Redirected to Google
  │
  ├─► Sees authorization page
  │    "Social Planning App wants to:"
  │    ✓ View your calendar
  │    ✓ Create events
  │
  ├─► Clicks "Allow"
  │
  ▼
📅 Google
  │
  ├─► Generates authorization code
  │
  ├─► Redirects to callback:
  │    {app_url}/oauth/callback?code=abc123...
  │
  ▼
👤 User (at callback page)
  │
  ├─► GoogleCalendarCallback component loads
  │
  ├─► Extracts code from URL
  │
  ├─► Calls backend
  │
  ▼
⚡ Edge Function
  │
  ├─► POST /calendar/callback
  │    Body: { code, userId }
  │
  ├─► Exchanges code for tokens:
  │    POST https://oauth2.googleapis.com/token
  │
  ├─► Receives:
  │    • access_token
  │    • refresh_token
  │    • expires_in
  │
  ├─► Gets user from KV Store
  │
  ├─► Updates user:
  │    {
  │      ...user,
  │      googleAccessToken: "ya29...",
  │      googleRefreshToken: "1//...",
  │      googleTokenExpiry: "2025-11-09T...",
  │      googleCalendarConnected: true
  │    }
  │
  ├─► Saves to KV Store
  │
  ├─► Returns { success: true }
  │
  ▼
👤 User
  │
  ├─► Redirected to home
  │
  ├─► Sees "Calendar Connected ✓"
  │
  ├─► Calendar events appear
  │
  └─► ✅ Calendar synced!
```

---

## 🗄️ Database Structure Visual

### KV Store Table: `kv_store_a4cabd78`

```
┌────────────────────────────────────┬─────────────────────────────┐
│              KEY                   │           VALUE             │
├────────────────────────────────────┼─────────────────────────────┤
│ user:123e4567-e89b-...             │ {                           │
│                                    │   "id": "123e4567...",      │
│                                    │   "name": "Alex",           │
│                                    │   "email": "alex@...",      │
│                                    │   "avatar": "https://...",  │
│                                    │   "googleCalendar...": true │
│                                    │ }                           │
├────────────────────────────────────┼─────────────────────────────┤
│ group:group-1736936400000-abc123   │ {                           │
│                                    │   "id": "group-...",        │
│                                    │   "name": "Weekend...",     │
│                                    │   "members": ["123...", ...] │
│                                    │ }                           │
├────────────────────────────────────┼─────────────────────────────┤
│ event:event-1736936400000-xyz789   │ {                           │
│                                    │   "id": "event-...",        │
│                                    │   "name": "Movie Night",    │
│                                    │   "groupId": "group-...",   │
│                                    │   "attendees": ["123..."]   │
│                                    │ }                           │
├────────────────────────────────────┼─────────────────────────────┤
│ poll:poll-1736936400000-mno456     │ {                           │
│                                    │   "id": "poll-...",         │
│                                    │   "question": "Which...",   │
│                                    │   "options": [              │
│                                    │     {                       │
│                                    │       "id": "opt-...-0",    │
│                                    │       "text": "Option 1",   │
│                                    │       "votes": ["123..."]   │
│                                    │     }                       │
│                                    │   ]                         │
│                                    │ }                           │
├────────────────────────────────────┼─────────────────────────────┤
│ availability:event-123:user-456    │ {                           │
│                                    │   "userId": "user-456",     │
│                                    │   "eventId": "event-123",   │
│                                    │   "available": true,        │
│                                    │   "timeSlots": ["18:00..."] │
│                                    │ }                           │
└────────────────────────────────────┴─────────────────────────────┘
```

---

## 🔐 Authentication Flow Visual

```
┌─────────────────────────────────────────────────────────────────┐
│                      AUTHENTICATION                              │
└─────────────────────────────────────────────────────────────────┘

1. User Sign Up/Login
   │
   ▼
2. Supabase Auth validates credentials
   │
   ├─► Valid: Generate JWT token
   │   • Contains: user_id, email, exp, iat
   │   • Signed with: SUPABASE_JWT_SECRET
   │
   └─► Invalid: Return error
   │
   ▼
3. JWT token stored in browser
   │
   ├─► localStorage (persistent)
   └─► AuthContext (in-memory)
   │
   ▼
4. Subsequent API calls include token
   │
   POST /events
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   │
   ▼
5. Edge Function validates token
   │
   verifyAuth(token)
   ├─► Call: supabase.auth.getUser(token)
   ├─► Validates signature
   ├─► Checks expiration
   └─► Returns user object or null
   │
   ▼
6. Request processed (if valid)
   │
   └─► Response sent back to frontend


Auto-Refresh Flow:
   │
   Token expires in 60 minutes
   │
   ▼
   Supabase client detects expiration
   │
   ▼
   Automatically calls refresh endpoint
   │
   ▼
   New token issued
   │
   ▼
   Stored in browser
   │
   └─► User stays logged in ✅
```

---

## 📊 Data Relationships

```
┌─────────────┐
│    USER     │
│             │
│ • id        │
│ • name      │
│ • email     │
│ • avatar    │
└──────┬──────┘
       │
       │ created by
       │
       ├─────────────────┬─────────────────┐
       │                 │                 │
       ▼                 ▼                 ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│    GROUP    │   │    EVENT    │   │    POLL     │
│             │   │             │   │             │
│ • id        │   │ • id        │   │ • id        │
│ • name      │   │ • name      │   │ • question  │
│ • members   │◄──│ • groupId   │◄──│ • groupId   │
│             │   │ • attendees │   │ • eventId   │
└─────────────┘   │ • date      │   │ • options   │
                  │ • location  │   │   ├─ votes  │
                  └─────────────┘   └─────────────┘
                        │
                        │ has
                        │
                        ▼
                  ┌──────────────┐
                  │ AVAILABILITY │
                  │              │
                  │ • userId     │
                  │ • eventId    │
                  │ • available  │
                  │ • timeSlots  │
                  └──────────────┘
```

---

## 🎯 Feature Status Matrix

```
┌───────────────────────┬────────┬────────┬──────────┬──────────┐
│       Feature         │ Backend│Frontend│  Tested  │  Status  │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ User Authentication   │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ User Profiles         │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Create Groups         │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Add Group Members     │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Create Events         │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Update Events         │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Complete Events       │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Create Polls          │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Vote on Polls         │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Real-time Voting      │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Set Availability      │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Google Calendar OAuth │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ View Calendar Events  │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Token Auto-Refresh    │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Disconnect Calendar   │   ✅   │   ✅   │    ⏳    │  Ready   │
├───────────────────────┼────────┼────────┼──────────┼──────────┤
│ Seed Test Data        │   ✅   │   ✅   │    ⏳    │  Ready   │
└───────────────────────┴────────┴────────┴──────────┴──────────┘

Legend:
✅ = Implemented
⏳ = Ready to test (YOUR TURN!)
```

---

## 🚀 Deployment Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                                                                 │
│                    🌍 GLOBAL DISTRIBUTION                       │
│                                                                 │
│   ┌───────────┐      ┌───────────┐      ┌───────────┐        │
│   │  US-EAST  │      │   EUROPE  │      │  ASIA-PAC │        │
│   │   Edge    │      │    Edge   │      │   Edge    │        │
│   └─────┬─────┘      └─────┬─────┘      └─────┬─────┘        │
│         │                   │                   │              │
│         └───────────────────┼───────────────────┘              │
│                             │                                   │
│                             ▼                                   │
│                  ┌──────────────────────┐                      │
│                  │  SUPABASE PLATFORM   │                      │
│                  │                      │                      │
│                  │  ┌────────────────┐ │                      │
│                  │  │  Edge Functions │ │                      │
│                  │  │   (Your API)    │ │                      │
│                  │  └────────────────┘ │                      │
│                  │                      │                      │
│                  │  ┌────────────────┐ │                      │
│                  │  │   PostgreSQL   │ │                      │
│                  │  │   (Database)   │ │                      │
│                  │  └────────────────┘ │                      │
│                  │                      │                      │
│                  │  ┌────────────────┐ │                      │
│                  │  │      Auth      │ │                      │
│                  │  │  (Users/JWT)   │ │                      │
│                  │  └────────────────┘ │                      │
│                  └──────────────────────┘                      │
│                                                                 │
└────────────────────────────────────────────────────────────────┘

Benefits:
✅ Low latency (< 100ms globally)
✅ Auto-scaling (0 to ∞ requests)
✅ High availability (99.9% uptime)
✅ No server management needed
```

---

## 📱 User Interface Structure

```
┌─────────────────────────────────────────────────────────────┐
│  🎨 Social Planning App                                     │
└─────────────────────────────────────────────────────────────┘

NOT LOGGED IN:
┌─────────────────────────────────────────────────────────────┐
│                          AuthPage                            │
│                                                              │
│  ┌────────────────┐         ┌────────────────┐             │
│  │   Sign Up      │    OR   │     Login      │             │
│  │                │         │                │             │
│  │  Name: ____    │         │  Email: ____   │             │
│  │  Email: ____   │         │  Password: ___ │             │
│  │  Password: ___ │         │                │             │
│  │                │         │  [Login]       │             │
│  │  [Sign Up]     │         │                │             │
│  └────────────────┘         └────────────────┘             │
└─────────────────────────────────────────────────────────────┘

LOGGED IN - HOME PAGE:
┌─────────────────────────────────────────────────────────────┐
│  👤 Alex                                    [Logout]         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Profile                    [Connect Google Calendar]       │
│  📧 alex@example.com        Status: ✅ Connected            │
│                                                              │
│  ┌───────────────────────┐  ┌───────────────────────┐      │
│  │   Upcoming Events     │  │    Your Groups        │      │
│  │                       │  │                       │      │
│  │  📅 Movie Night       │  │  👥 Weekend Warriors  │      │
│  │     Jan 20, 7:00 PM   │  │     (5 members)       │      │
│  │                       │  │                       │      │
│  │  [Create Event]       │  │  [Create Group]       │      │
│  └───────────────────────┘  └───────────────────────┘      │
│                                                              │
│  ┌───────────────────────┐  ┌───────────────────────┐      │
│  │    Active Polls       │  │  Calendar Events      │      │
│  │                       │  │                       │      │
│  │  🗳️ Which movie?      │  │  📆 Team Meeting      │      │
│  │     Guardians: 3 ⭐   │  │     Nov 9, 10:00 AM   │      │
│  │     Spider-Man: 2     │  │                       │      │
│  │                       │  │  📆 Lunch with Sara   │      │
│  │  [Create Poll]        │  │     Nov 9, 12:30 PM   │      │
│  └───────────────────────┘  └───────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 What to Do Next

```
┌─────────────────────────────────────────────────────────────┐
│                     ACTION PLAN                              │
└─────────────────────────────────────────────────────────────┘

RIGHT NOW (5 minutes):
  1. ✅ Read SETUP_COMPLETE.md
  2. ✅ Open your app
  3. ✅ Sign up / Login
  4. ✅ Create a group
  5. ✅ Create an event

TODAY (30 minutes):
  1. ✅ Follow TESTING_CHECKLIST.md
  2. ✅ Test all features
  3. ✅ Connect Google Calendar
  4. ✅ Verify everything works

THIS WEEK:
  1. 📱 Invite friends as test users
  2. 🎨 Customize (optional)
  3. 🚀 Share with friends
  4. 💡 Gather feedback

┌─────────────────────────────────────────────────────────────┐
│              YOUR APP IS 100% READY! 🎉                     │
│                                                              │
│  All environment variables: ✅ Configured                   │
│  Database setup: ✅ Complete                                │
│  Backend API: ✅ Running                                    │
│  Google OAuth: ✅ Ready                                     │
│                                                              │
│  👉 NEXT: Start testing!                                    │
└─────────────────────────────────────────────────────────────┘
```

---

*This visual guide complements the written documentation.  
Refer to other `.md` files for detailed information.*

**Last Updated**: November 8, 2025  
**Status**: ✅ All Systems Operational
