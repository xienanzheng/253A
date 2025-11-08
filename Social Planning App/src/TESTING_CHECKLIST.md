# Testing Checklist for Social Planning App

Use this checklist to verify that all features are working correctly.

## ✅ Pre-Google OAuth Tests (Should Work Now)

### 1. Authentication Tests

#### Sign Up
- [ ] Open your app
- [ ] Click "Sign Up" or navigate to signup
- [ ] Enter name: `Test User`
- [ ] Enter email: `test@example.com`
- [ ] Enter password: `password123`
- [ ] Click submit
- [ ] **Expected**: Successfully signed up and logged in
- [ ] **Check**: User profile shows with avatar

#### Login
- [ ] Sign out (if logged in)
- [ ] Click "Login"
- [ ] Enter the credentials you just created
- [ ] Click submit
- [ ] **Expected**: Successfully logged in
- [ ] **Check**: Redirected to home page with your profile

#### Session Persistence
- [ ] Make sure you're logged in
- [ ] Refresh the page
- [ ] **Expected**: Still logged in
- [ ] **Check**: Profile still visible

---

### 2. User Profile Tests

#### View Profile
- [ ] Navigate to home page or profile section
- [ ] **Expected**: See your user information:
  - Name
  - Email
  - Avatar (Dicebear avatar)

#### Update Profile (if implemented)
- [ ] Try to update your name or other details
- [ ] Save changes
- [ ] Refresh the page
- [ ] **Expected**: Changes persist

---

### 3. Group Tests

#### Create Group
- [ ] Find "Create Group" button
- [ ] Click it
- [ ] Enter group name: `Weekend Warriors`
- [ ] Enter description: `Friends who hang on weekends`
- [ ] Click submit/create
- [ ] **Expected**: Group created and visible
- [ ] **Check**: Group appears in groups list

#### View Group
- [ ] Click on the group you just created
- [ ] **Expected**: See group details:
  - Name
  - Description
  - Members list (you should be listed)
  - Avatar

#### Group Persistence
- [ ] Refresh the page
- [ ] Navigate back to groups
- [ ] **Expected**: Group still exists
- [ ] **Check**: All group details preserved

---

### 4. Event Tests

#### Create Event
- [ ] Find "Create Event" button or dialog
- [ ] Click it
- [ ] Fill in event details:
  - Name: `Movie Night`
  - Description: `Let's watch a Marvel movie`
  - Date: Select a future date
  - Location: `AMC Theater Downtown`
  - Group: Select the group you created
- [ ] Click submit/create
- [ ] **Expected**: Event created successfully
- [ ] **Check**: Event appears in events list

#### View Event
- [ ] Click on the event you created
- [ ] **Expected**: See event details:
  - Name, description, date, location
  - Attendees list (you should be there)
  - Associated group

#### Update Event
- [ ] Open the event details
- [ ] Try to edit event (if UI allows)
- [ ] Change something (e.g., location)
- [ ] Save changes
- [ ] **Expected**: Changes saved
- [ ] **Check**: Updated info displays

#### Complete Event
- [ ] Find "Mark as Complete" or similar button
- [ ] Click it
- [ ] **Expected**: Event marked as completed
- [ ] **Check**: Event status updates (maybe moves to "Past Events")

#### Event Persistence
- [ ] Refresh the page
- [ ] Navigate to events
- [ ] **Expected**: All events still there
- [ ] **Check**: Event data intact

---

### 5. Poll Tests

#### Create Poll
- [ ] Find "Create Poll" button
- [ ] Click it
- [ ] Fill in poll details:
  - Question: `Which movie should we watch?`
  - Option 1: `Guardians of the Galaxy Vol. 3`
  - Option 2: `Spider-Man: Across the Spider-Verse`
  - Option 3: `The Marvels`
  - Select group: The group you created
- [ ] Click submit/create
- [ ] **Expected**: Poll created successfully
- [ ] **Check**: Poll appears in polls list

#### View Poll
- [ ] Click on the poll you created
- [ ] **Expected**: See:
  - Question
  - All options
  - Vote counts (should be 0 for all)
  - Voting buttons

#### Vote on Poll
- [ ] Click vote button for one option (e.g., Option 1)
- [ ] **Expected**: Vote registered immediately
- [ ] **Check**: Vote count increases for that option
- [ ] **Check**: Your vote is highlighted/indicated

#### Change Vote
- [ ] Click vote button for a different option
- [ ] **Expected**: Your vote moves to the new option
- [ ] **Check**: Previous option decreases by 1
- [ ] **Check**: New option increases by 1
- [ ] **Check**: Total votes remain = 1 (your vote)

#### Poll Persistence
- [ ] Refresh the page
- [ ] Navigate to polls
- [ ] **Expected**: Your vote is still there
- [ ] **Check**: Same option still shows your vote

#### Test with Multiple Users (Optional)
- [ ] Open app in incognito/private window
- [ ] Sign up as a different user
- [ ] Join the same group (if possible)
- [ ] Vote on the same poll
- [ ] **Expected**: Both votes visible
- [ ] **Check**: Vote counts accurate

---

### 6. Seed Data Tests (if implemented)

#### Generate Seed Data
- [ ] Find "Seed Data" button or dialog
- [ ] Click it
- [ ] Select what to generate:
  - [ ] Users
  - [ ] Groups
  - [ ] Events
  - [ ] Polls
- [ ] Click generate/submit
- [ ] **Expected**: Sample data created
- [ ] **Check**: Multiple users/groups/events/polls appear

#### Verify Seed Data
- [ ] Navigate through different sections
- [ ] **Expected**: See realistic test data:
  - Multiple groups with different names
  - Multiple events with various dates
  - Multiple polls with options
  - Multiple users as members

---

### 7. Data Persistence Tests

#### Create Multiple Items
- [ ] Create 2-3 groups
- [ ] Create 3-4 events in different groups
- [ ] Create 2-3 polls
- [ ] Vote on all polls

#### Test Refresh
- [ ] Refresh the page
- [ ] **Expected**: Everything still there
- [ ] **Check**: All data intact

#### Test Logout/Login
- [ ] Log out
- [ ] Log back in
- [ ] **Expected**: All your data still visible
- [ ] **Check**: Groups, events, polls all present

#### Test Close/Reopen Browser
- [ ] Close the browser tab/window completely
- [ ] Open the app again in a new tab
- [ ] **Expected**: Still logged in (session persisted)
- [ ] **Check**: All data still there

---

## ⚠️ Google Calendar Tests (After OAuth Setup)

Complete these tests AFTER you've set up Google OAuth credentials.

### 8. Google Calendar Connection

#### Connect Calendar
- [ ] Navigate to profile/settings
- [ ] Find "Connect Google Calendar" button
- [ ] Click it
- [ ] **Expected**: Redirected to Google authorization page
- [ ] **Check**: Correct Google account selection page

#### Authorize
- [ ] Select your Google account
- [ ] Review permissions requested:
  - [ ] Read calendar events
  - [ ] Create calendar events
- [ ] Click "Allow"
- [ ] **Expected**: Redirected back to app
- [ ] **Check**: Success message or indicator

#### Verify Connection
- [ ] Check profile/settings
- [ ] **Expected**: Calendar shows as "Connected"
- [ ] **Check**: "Disconnect" button now available

---

### 9. Calendar Events Display

#### View Calendar Events
- [ ] Navigate to calendar section/panel
- [ ] **Expected**: See your Google Calendar events
- [ ] **Check**: Events display with:
  - Event title/summary
  - Date and time
  - Location (if available)
  - Description (if available)

#### Verify Event Data
- [ ] Compare with your actual Google Calendar
- [ ] **Expected**: Events match your calendar
- [ ] **Check**: At least some upcoming events show

#### No Events Case
- [ ] If you have no calendar events:
  - **Expected**: Message like "No upcoming events"
  - **Check**: No errors, graceful handling

---

### 10. Availability Features (if implemented)

#### Set Availability
- [ ] Navigate to an event
- [ ] Find availability section
- [ ] Mark yourself as available/unavailable
- [ ] **Expected**: Availability saved
- [ ] **Check**: Shows your availability status

#### View Group Availability
- [ ] Check availability of other group members
- [ ] **Expected**: See who's available/unavailable
- [ ] **Check**: Visual indicators (colors, icons)

---

### 11. Calendar Disconnect

#### Disconnect Calendar
- [ ] Navigate to profile/settings
- [ ] Find "Disconnect Google Calendar" button
- [ ] Click it
- [ ] Confirm if asked
- [ ] **Expected**: Calendar disconnected
- [ ] **Check**: 
  - Status changes to "Not Connected"
  - "Connect" button now available
  - Calendar events no longer visible

#### Reconnect
- [ ] Try connecting again
- [ ] **Expected**: Can reconnect successfully
- [ ] **Check**: Events display again after reconnection

---

## 🐛 Error Scenarios to Test

### API Error Handling

#### Network Error
- [ ] Disconnect from internet
- [ ] Try to create a group/event/poll
- [ ] **Expected**: Error message displayed
- [ ] **Check**: App doesn't crash

#### Invalid Data
- [ ] Try to create event with missing required fields
- [ ] **Expected**: Validation error
- [ ] **Check**: Helpful error message

---

### Authentication Errors

#### Invalid Login
- [ ] Try logging in with wrong password
- [ ] **Expected**: "Invalid credentials" or similar error
- [ ] **Check**: Specific error message

#### Duplicate Email
- [ ] Try signing up with email that already exists
- [ ] **Expected**: "Email already in use" error
- [ ] **Check**: Clear error message

---

### OAuth Errors (After Setup)

#### Denied Authorization
- [ ] Try connecting calendar
- [ ] Click "Deny" on Google authorization page
- [ ] **Expected**: Error message in app
- [ ] **Check**: App handles denial gracefully

#### Expired Token
- [ ] Connect calendar
- [ ] Wait for token to expire (or manually expire it)
- [ ] Try to view calendar events
- [ ] **Expected**: Token refreshes automatically
- [ ] **Check**: Events still display OR prompt to reconnect

---

## 📊 Performance Tests

### Load Time
- [ ] Measure initial load time
- [ ] **Expected**: App loads in < 3 seconds
- [ ] **Check**: No significant delays

### Data Fetching
- [ ] Navigate between sections (groups, events, polls)
- [ ] **Expected**: Data loads quickly
- [ ] **Check**: Loading states display (spinners, skeletons)

### Real-time Updates
- [ ] Vote on a poll
- [ ] **Expected**: Vote updates immediately
- [ ] **Check**: No page refresh needed

---

## 📱 Responsive Design Tests (Optional)

### Mobile View
- [ ] Open app on mobile device or resize browser
- [ ] **Expected**: Layout adjusts for small screens
- [ ] **Check**: All features accessible

### Tablet View
- [ ] Test on tablet or medium screen size
- [ ] **Expected**: Layout optimized for medium screens
- [ ] **Check**: Good use of space

---

## ✅ Final Verification

### All Core Features Work
- [ ] Authentication (signup, login, logout)
- [ ] Groups (create, view, persist)
- [ ] Events (create, view, update, complete)
- [ ] Polls (create, vote, real-time updates)
- [ ] Data persistence (survives refresh, logout/login)

### Google Calendar Features Work (After OAuth Setup)
- [ ] Connect Google Calendar
- [ ] View calendar events
- [ ] Disconnect calendar

### No Critical Bugs
- [ ] No app crashes
- [ ] No data loss
- [ ] No broken features
- [ ] Error messages are clear and helpful

---

## 🎉 Success!

If you've checked all the boxes (except Google Calendar if not set up yet), congratulations! Your Social Planning App is working correctly!

### What to Do If Tests Fail

1. **Check Browser Console**: Look for error messages
2. **Check Edge Function Logs**: Supabase Dashboard → Edge Functions → Logs
3. **Verify Environment Variables**: Make sure all secrets are set
4. **Review Network Tab**: Check if API calls are succeeding
5. **Test in Incognito**: Rule out browser cache issues
6. **Check Supabase Dashboard**: Verify data in the KV store table

### Common Issues

**Authentication not working**:
- Check SUPABASE_URL and SUPABASE_ANON_KEY
- Verify Edge Function is deployed

**Data not persisting**:
- Check KV store table exists
- Look at Edge Function logs for errors
- Verify RLS policies are correct

**Google Calendar not connecting** (after setup):
- Verify all 3 OAuth secrets are set correctly
- Check redirect URI matches exactly
- Make sure you're added as a test user
- Check Edge Function logs for specific error

---

## 📝 Bug Report Template

If you find issues, document them like this:

**Bug Description**: [What went wrong]
**Steps to Reproduce**: [How to recreate the bug]
**Expected Behavior**: [What should happen]
**Actual Behavior**: [What actually happened]
**Screenshots**: [If applicable]
**Console Errors**: [Any error messages]
**Edge Function Logs**: [Relevant log entries]

---

## Next Steps After Testing

1. ✅ Fix any bugs found during testing
2. ✅ Complete Google OAuth setup (if not done)
3. ✅ Test with real users (friends/family)
4. ✅ Gather feedback
5. ✅ Add more features based on feedback
6. 🚀 Launch publicly!

Good luck with testing! 🎉
