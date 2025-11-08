import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js';
import * as kv from './kv_store.tsx';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger(console.log));

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Helper function to verify user authentication
async function verifyAuth(authHeader: string | null) {
  if (!authHeader) return null;
  
  const token = authHeader.split(' ')[1];
  if (!token) return null;
  
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  
  return user;
}

// ==================== AUTH ROUTES ====================

app.post('/make-server-a4cabd78/auth/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    if (!email || !password || !name) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true, // Auto-confirm since email server isn't configured
    });

    if (error) {
      console.log('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    // Store user profile in KV store
    const userProfile = {
      id: data.user.id,
      name,
      email,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      createdAt: new Date().toISOString(),
    };
    
    await kv.set(`user:${data.user.id}`, userProfile);

    return c.json({ user: userProfile, session: data.session });
  } catch (error) {
    console.log('Signup error:', error);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

app.get('/make-server-a4cabd78/auth/me', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const profile = await kv.get(`user:${user.id}`);
    return c.json({ user: profile || { id: user.id, email: user.email } });
  } catch (error) {
    console.log('Get current user error:', error);
    return c.json({ error: 'Failed to get user' }, 500);
  }
});

// ==================== USER ROUTES ====================

app.get('/make-server-a4cabd78/users/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    const user = await kv.get(`user:${userId}`);
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    return c.json(user);
  } catch (error) {
    console.log('Get user error:', error);
    return c.json({ error: 'Failed to get user' }, 500);
  }
});

app.get('/make-server-a4cabd78/users', async (c) => {
  try {
    const users = await kv.getByPrefix('user:');
    return c.json(users);
  } catch (error) {
    console.log('Get users error:', error);
    return c.json({ error: 'Failed to get users' }, 500);
  }
});

app.put('/make-server-a4cabd78/users/:userId', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userId = c.req.param('userId');
    if (user.id !== userId) {
      return c.json({ error: 'Forbidden' }, 403);
    }

    const updates = await c.req.json();
    const currentUser = await kv.get(`user:${userId}`);
    
    if (!currentUser) {
      return c.json({ error: 'User not found' }, 404);
    }

    const updatedUser = { ...currentUser, ...updates };
    await kv.set(`user:${userId}`, updatedUser);
    
    return c.json(updatedUser);
  } catch (error) {
    console.log('Update user error:', error);
    return c.json({ error: 'Failed to update user' }, 500);
  }
});

// ==================== GROUP ROUTES ====================

app.get('/make-server-a4cabd78/groups', async (c) => {
  try {
    const userId = c.req.query('userId');
    const allGroups = await kv.getByPrefix('group:');
    
    if (userId) {
      // Filter groups where user is a member
      const userGroups = allGroups.filter((group: any) => 
        group.members && group.members.includes(userId)
      );
      return c.json(userGroups);
    }
    
    return c.json(allGroups);
  } catch (error) {
    console.log('Get groups error:', error);
    return c.json({ error: 'Failed to get groups' }, 500);
  }
});

app.get('/make-server-a4cabd78/groups/:groupId', async (c) => {
  try {
    const groupId = c.req.param('groupId');
    const group = await kv.get(`group:${groupId}`);
    
    if (!group) {
      return c.json({ error: 'Group not found' }, 404);
    }
    
    return c.json(group);
  } catch (error) {
    console.log('Get group error:', error);
    return c.json({ error: 'Failed to get group' }, 500);
  }
});

app.post('/make-server-a4cabd78/groups', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { name, description, members, avatar } = await c.req.json();
    
    const groupId = `group-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const group = {
      id: groupId,
      name,
      description,
      members: members || [user.id],
      avatar: avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${name}`,
      createdAt: new Date().toISOString(),
    };
    
    await kv.set(`group:${groupId}`, group);
    return c.json(group);
  } catch (error) {
    console.log('Create group error:', error);
    return c.json({ error: 'Failed to create group' }, 500);
  }
});

app.post('/make-server-a4cabd78/groups/:groupId/members', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const groupId = c.req.param('groupId');
    const { userId } = await c.req.json();
    
    const group = await kv.get(`group:${groupId}`);
    if (!group) {
      return c.json({ error: 'Group not found' }, 404);
    }

    if (!group.members.includes(userId)) {
      group.members.push(userId);
      await kv.set(`group:${groupId}`, group);
    }
    
    return c.json(group);
  } catch (error) {
    console.log('Add group member error:', error);
    return c.json({ error: 'Failed to add member' }, 500);
  }
});

// ==================== EVENT ROUTES ====================

app.get('/make-server-a4cabd78/events', async (c) => {
  try {
    const userId = c.req.query('userId');
    const allEvents = await kv.getByPrefix('event:');
    
    if (userId) {
      // Filter events where user is an attendee
      const userEvents = allEvents.filter((event: any) => 
        event.attendees && event.attendees.includes(userId)
      );
      return c.json(userEvents);
    }
    
    return c.json(allEvents);
  } catch (error) {
    console.log('Get events error:', error);
    return c.json({ error: 'Failed to get events' }, 500);
  }
});

app.get('/make-server-a4cabd78/events/:eventId', async (c) => {
  try {
    const eventId = c.req.param('eventId');
    const event = await kv.get(`event:${eventId}`);
    
    if (!event) {
      return c.json({ error: 'Event not found' }, 404);
    }
    
    return c.json(event);
  } catch (error) {
    console.log('Get event error:', error);
    return c.json({ error: 'Failed to get event' }, 500);
  }
});

app.post('/make-server-a4cabd78/events', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { name, description, date, location, groupId, attendees } = await c.req.json();
    
    const eventId = `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const event = {
      id: eventId,
      name,
      description,
      date,
      location,
      groupId,
      createdBy: user.id,
      completed: false,
      attendees: attendees || [user.id],
      createdAt: new Date().toISOString(),
    };
    
    await kv.set(`event:${eventId}`, event);
    return c.json(event);
  } catch (error) {
    console.log('Create event error:', error);
    return c.json({ error: 'Failed to create event' }, 500);
  }
});

app.put('/make-server-a4cabd78/events/:eventId', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const eventId = c.req.param('eventId');
    const updates = await c.req.json();
    
    const event = await kv.get(`event:${eventId}`);
    if (!event) {
      return c.json({ error: 'Event not found' }, 404);
    }

    const updatedEvent = { ...event, ...updates };
    await kv.set(`event:${eventId}`, updatedEvent);
    
    return c.json(updatedEvent);
  } catch (error) {
    console.log('Update event error:', error);
    return c.json({ error: 'Failed to update event' }, 500);
  }
});

app.post('/make-server-a4cabd78/events/:eventId/complete', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const eventId = c.req.param('eventId');
    const event = await kv.get(`event:${eventId}`);
    
    if (!event) {
      return c.json({ error: 'Event not found' }, 404);
    }

    event.completed = true;
    await kv.set(`event:${eventId}`, event);
    
    return c.json(event);
  } catch (error) {
    console.log('Complete event error:', error);
    return c.json({ error: 'Failed to complete event' }, 500);
  }
});

// ==================== POLL ROUTES ====================

app.get('/make-server-a4cabd78/polls', async (c) => {
  try {
    const groupId = c.req.query('groupId');
    const eventId = c.req.query('eventId');
    
    let polls = await kv.getByPrefix('poll:');
    
    if (groupId) {
      polls = polls.filter((poll: any) => poll.groupId === groupId);
    }
    
    if (eventId) {
      polls = polls.filter((poll: any) => poll.eventId === eventId);
    }
    
    return c.json(polls);
  } catch (error) {
    console.log('Get polls error:', error);
    return c.json({ error: 'Failed to get polls' }, 500);
  }
});

app.get('/make-server-a4cabd78/polls/:pollId', async (c) => {
  try {
    const pollId = c.req.param('pollId');
    const poll = await kv.get(`poll:${pollId}`);
    
    if (!poll) {
      return c.json({ error: 'Poll not found' }, 404);
    }
    
    return c.json(poll);
  } catch (error) {
    console.log('Get poll error:', error);
    return c.json({ error: 'Failed to get poll' }, 500);
  }
});

app.post('/make-server-a4cabd78/polls', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { question, options, groupId, eventId, endsAt } = await c.req.json();
    
    const pollId = `poll-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const poll = {
      id: pollId,
      question,
      options: options.map((opt: any, idx: number) => ({
        id: `opt-${pollId}-${idx}`,
        text: opt.text,
        votes: [],
        metadata: opt.metadata || {},
      })),
      groupId,
      eventId,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      endsAt: endsAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'open',
    };
    
    await kv.set(`poll:${pollId}`, poll);
    return c.json(poll);
  } catch (error) {
    console.log('Create poll error:', error);
    return c.json({ error: 'Failed to create poll' }, 500);
  }
});

app.post('/make-server-a4cabd78/polls/:pollId/vote', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const pollId = c.req.param('pollId');
    const { optionId, userId } = await c.req.json();
    
    const poll = await kv.get(`poll:${pollId}`);
    if (!poll) {
      return c.json({ error: 'Poll not found' }, 404);
    }

    if (poll.status !== 'open') {
      return c.json({ error: 'Poll is closed' }, 400);
    }

    // Remove user's previous vote if any
    poll.options.forEach((opt: any) => {
      opt.votes = opt.votes.filter((id: string) => id !== userId);
    });

    // Add new vote
    const option = poll.options.find((opt: any) => opt.id === optionId);
    if (!option) {
      return c.json({ error: 'Option not found' }, 404);
    }

    if (!option.votes.includes(userId)) {
      option.votes.push(userId);
    }

    await kv.set(`poll:${pollId}`, poll);
    return c.json(poll);
  } catch (error) {
    console.log('Vote error:', error);
    return c.json({ error: 'Failed to vote' }, 500);
  }
});

// ==================== AVAILABILITY ROUTES ====================

app.get('/make-server-a4cabd78/availability/:eventId', async (c) => {
  try {
    const eventId = c.req.param('eventId');
    const availabilities = await kv.getByPrefix(`availability:${eventId}:`);
    
    return c.json(availabilities);
  } catch (error) {
    console.log('Get availability error:', error);
    return c.json({ error: 'Failed to get availability' }, 500);
  }
});

app.post('/make-server-a4cabd78/availability/:eventId', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const eventId = c.req.param('eventId');
    const { userId, date, available, timeSlots } = await c.req.json();
    
    if (user.id !== userId) {
      return c.json({ error: 'Forbidden' }, 403);
    }

    const availability = {
      userId,
      eventId,
      date,
      available,
      timeSlots: timeSlots || [],
    };
    
    await kv.set(`availability:${eventId}:${userId}`, availability);
    return c.json(availability);
  } catch (error) {
    console.log('Update availability error:', error);
    return c.json({ error: 'Failed to update availability' }, 500);
  }
});

// Health check
app.get('/make-server-a4cabd78/health', (c) => {
  return c.json({ status: 'ok' });
});

// ==================== GOOGLE CALENDAR ROUTES ====================

// Google Calendar OAuth configuration
// IMPORTANT: You need to set these environment variables in your Supabase project:
// - GOOGLE_CLIENT_ID
// - GOOGLE_CLIENT_SECRET
// - GOOGLE_REDIRECT_URI (e.g., https://your-app-url.com/oauth/callback)

app.get('/make-server-a4cabd78/calendar/auth-url', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const clientId = Deno.env.get('GOOGLE_CLIENT_ID') || 'YOUR_GOOGLE_CLIENT_ID';
    const redirectUri = Deno.env.get('GOOGLE_REDIRECT_URI') || 'http://localhost:3000/oauth/callback';
    
    // Google OAuth scopes for calendar access
    const scopes = [
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/calendar.events',
    ];
    
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${encodeURIComponent(clientId)}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(scopes.join(' '))}&` +
      `access_type=offline&` +
      `prompt=consent&` +
      `state=${user.id}`;
    
    return c.json({ authUrl });
  } catch (error) {
    console.log('Get auth URL error:', error);
    return c.json({ error: 'Failed to generate auth URL' }, 500);
  }
});

app.post('/make-server-a4cabd78/calendar/callback', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      console.log('Calendar callback error: User not authenticated');
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { code, userId } = await c.req.json();
    
    if (user.id !== userId) {
      console.log('Calendar callback error: User ID mismatch');
      return c.json({ error: 'Forbidden' }, 403);
    }

    const clientId = Deno.env.get('GOOGLE_CLIENT_ID') || 'YOUR_GOOGLE_CLIENT_ID';
    const clientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET') || 'YOUR_GOOGLE_CLIENT_SECRET';
    const redirectUri = Deno.env.get('GOOGLE_REDIRECT_URI') || 'http://localhost:3000/oauth/callback';
    
    console.log('Exchanging authorization code for tokens...');
    console.log('Redirect URI:', redirectUri);
    
    // Exchange authorization code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      const error = await tokenResponse.text();
      console.log('Token exchange error:', error);
      return c.json({ error: 'Failed to exchange code for tokens' }, 400);
    }

    const tokens = await tokenResponse.json();
    console.log('Tokens received successfully');
    
    // Update user profile with Google tokens
    const userProfile = await kv.get(`user:${userId}`);
    if (!userProfile) {
      console.log('Calendar callback error: User profile not found');
      return c.json({ error: 'User not found' }, 404);
    }

    userProfile.googleAccessToken = tokens.access_token;
    userProfile.googleRefreshToken = tokens.refresh_token;
    userProfile.googleTokenExpiry = new Date(Date.now() + (tokens.expires_in * 1000)).toISOString();
    userProfile.googleCalendarConnected = true;
    
    await kv.set(`user:${userId}`, userProfile);
    
    console.log('User profile updated with calendar tokens for user:', userId);
    
    return c.json({ success: true });
  } catch (error) {
    console.log('Calendar callback error:', error);
    return c.json({ error: 'Failed to connect calendar' }, 500);
  }
});

app.get('/make-server-a4cabd78/calendar/events', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userId = c.req.query('userId');
    if (user.id !== userId) {
      return c.json({ error: 'Forbidden' }, 403);
    }

    const userProfile = await kv.get(`user:${userId}`);
    if (!userProfile || !userProfile.googleCalendarConnected) {
      return c.json({ error: 'Calendar not connected' }, 400);
    }

    // Check if token needs refresh
    let accessToken = userProfile.googleAccessToken;
    const tokenExpiry = new Date(userProfile.googleTokenExpiry);
    
    if (tokenExpiry < new Date()) {
      // Token expired, refresh it
      const clientId = Deno.env.get('GOOGLE_CLIENT_ID') || 'YOUR_GOOGLE_CLIENT_ID';
      const clientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET') || 'YOUR_GOOGLE_CLIENT_SECRET';
      
      const refreshResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          refresh_token: userProfile.googleRefreshToken,
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: 'refresh_token',
        }),
      });

      if (refreshResponse.ok) {
        const tokens = await refreshResponse.json();
        accessToken = tokens.access_token;
        
        // Update stored token
        userProfile.googleAccessToken = accessToken;
        userProfile.googleTokenExpiry = new Date(Date.now() + (tokens.expires_in * 1000)).toISOString();
        await kv.set(`user:${userId}`, userProfile);
      } else {
        return c.json({ error: 'Failed to refresh token' }, 401);
      }
    }

    // Fetch calendar events from Google Calendar API
    const timeMin = new Date().toISOString();
    const timeMax = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days ahead
    
    const calendarResponse = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
      `timeMin=${encodeURIComponent(timeMin)}&` +
      `timeMax=${encodeURIComponent(timeMax)}&` +
      `singleEvents=true&` +
      `orderBy=startTime&` +
      `maxResults=20`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!calendarResponse.ok) {
      const error = await calendarResponse.text();
      console.log('Calendar API error:', error);
      return c.json({ error: 'Failed to fetch calendar events' }, 400);
    }

    const calendarData = await calendarResponse.json();
    
    // Transform events to our format
    const events = calendarData.items?.map((event: any) => ({
      id: event.id,
      summary: event.summary || 'Untitled Event',
      start: event.start?.dateTime || event.start?.date,
      end: event.end?.dateTime || event.end?.date,
      description: event.description,
      location: event.location,
    })) || [];
    
    return c.json(events);
  } catch (error) {
    console.log('Get calendar events error:', error);
    return c.json({ error: 'Failed to get calendar events' }, 500);
  }
});

app.post('/make-server-a4cabd78/calendar/disconnect', async (c) => {
  try {
    const user = await verifyAuth(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { userId } = await c.req.json();
    if (user.id !== userId) {
      return c.json({ error: 'Forbidden' }, 403);
    }

    const userProfile = await kv.get(`user:${userId}`);
    if (!userProfile) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Remove Google calendar tokens
    delete userProfile.googleAccessToken;
    delete userProfile.googleRefreshToken;
    delete userProfile.googleTokenExpiry;
    userProfile.googleCalendarConnected = false;
    
    await kv.set(`user:${userId}`, userProfile);
    
    return c.json({ success: true });
  } catch (error) {
    console.log('Disconnect calendar error:', error);
    return c.json({ error: 'Failed to disconnect calendar' }, 500);
  }
});

Deno.serve(app.fetch);