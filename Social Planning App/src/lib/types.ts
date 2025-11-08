export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  createdAt: string;
  googleAccessToken?: string;
  googleRefreshToken?: string;
  googleTokenExpiry?: string;
  googleCalendarConnected?: boolean;
}

export interface Event {
  id: string;
  name: string;
  description: string;
  date: string;
  location?: string;
  groupId: string;
  createdBy: string;
  completed: boolean;
  attendees: string[];
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  members: string[];
  createdAt: string;
  avatar: string;
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  groupId: string;
  eventId?: string;
  createdBy: string;
  createdAt: string;
  endsAt: string;
  status: 'open' | 'closed';
}

export interface PollOption {
  id: string;
  text: string;
  votes: string[]; // user IDs who voted
  metadata?: {
    type?: 'restaurant' | 'movie' | 'venue';
    address?: string;
    rating?: number;
    imageUrl?: string;
  };
}

export interface Availability {
  userId: string;
  eventId: string;
  date: string;
  available: boolean;
  timeSlots?: string[];
}

export interface Suggestion {
  id: string;
  type: 'restaurant' | 'movie' | 'venue';
  name: string;
  description: string;
  address?: string;
  rating?: number;
  imageUrl: string;
  price?: string;
  category?: string;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  start: string;
  end: string;
  description?: string;
  location?: string;
}