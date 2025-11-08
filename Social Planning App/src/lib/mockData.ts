export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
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

// Current user
export const currentUser: User = {
  id: 'user-1',
  name: 'Alex Morgan',
  email: 'alex.morgan@email.com',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop'
};

// Mock users
export const users: Record<string, User> = {
  'user-1': currentUser,
  'user-2': {
    id: 'user-2',
    name: 'Jamie Chen',
    email: 'jamie.chen@email.com',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop'
  },
  'user-3': {
    id: 'user-3',
    name: 'Sam Rivera',
    email: 'sam.rivera@email.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop'
  },
  'user-4': {
    id: 'user-4',
    name: 'Taylor Kim',
    email: 'taylor.kim@email.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop'
  },
  'user-5': {
    id: 'user-5',
    name: 'Jordan Lee',
    email: 'jordan.lee@email.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop'
  },
  'user-6': {
    id: 'user-6',
    name: 'Casey Park',
    email: 'casey.park@email.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop'
  }
};

// Mock groups
export const groups: Record<string, Group> = {
  'group-1': {
    id: 'group-1',
    name: 'Weekend Warriors',
    description: 'Friends who love weekend adventures',
    members: ['user-1', 'user-2', 'user-3', 'user-4'],
    createdAt: '2024-10-15',
    avatar: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&h=400&fit=crop'
  },
  'group-2': {
    id: 'group-2',
    name: 'Foodie Squad',
    description: 'Always hunting for the best eats',
    members: ['user-1', 'user-2', 'user-5'],
    createdAt: '2024-09-20',
    avatar: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=400&fit=crop'
  },
  'group-3': {
    id: 'group-3',
    name: 'Movie Night Crew',
    description: 'Weekly movie marathons',
    members: ['user-1', 'user-3', 'user-4', 'user-6'],
    createdAt: '2024-08-10',
    avatar: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=400&fit=crop'
  }
};

// Mock events
export const events: Record<string, Event> = {
  'event-1': {
    id: 'event-1',
    name: 'Brunch & Gallery Hopping',
    description: 'Let\'s check out the new art district and grab brunch!',
    date: '2025-11-08T11:00:00',
    location: 'Arts District, Downtown',
    groupId: 'group-1',
    createdBy: 'user-2',
    completed: false,
    attendees: ['user-1', 'user-2', 'user-3', 'user-4']
  },
  'event-2': {
    id: 'event-2',
    name: 'Pizza Tour',
    description: 'Trying the top 3 pizza places in the city',
    date: '2025-11-10T18:00:00',
    location: 'TBD - Poll in progress',
    groupId: 'group-2',
    createdBy: 'user-1',
    completed: false,
    attendees: ['user-1', 'user-2', 'user-5']
  },
  'event-3': {
    id: 'event-3',
    name: 'Movie Night: Sci-Fi Marathon',
    description: 'Back-to-back sci-fi classics at the indie theater',
    date: '2025-11-15T19:00:00',
    location: 'Regal Cinema',
    groupId: 'group-3',
    createdBy: 'user-3',
    completed: false,
    attendees: ['user-1', 'user-3', 'user-4', 'user-6']
  },
  'event-4': {
    id: 'event-4',
    name: 'Hiking Trip',
    description: 'Morning hike and picnic',
    date: '2025-10-28T08:00:00',
    location: 'Mountain Trail State Park',
    groupId: 'group-1',
    createdBy: 'user-1',
    completed: true,
    attendees: ['user-1', 'user-2', 'user-3']
  }
};

// Mock polls
export const polls: Record<string, Poll> = {
  'poll-1': {
    id: 'poll-1',
    question: 'Where should we have brunch?',
    options: [
      {
        id: 'opt-1',
        text: 'The Breakfast Club',
        votes: ['user-1', 'user-2', 'user-4'],
        metadata: {
          type: 'restaurant',
          address: '123 Main St',
          rating: 4.5,
          imageUrl: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400&h=300&fit=crop'
        }
      },
      {
        id: 'opt-2',
        text: 'Sunny Side Cafe',
        votes: ['user-3'],
        metadata: {
          type: 'restaurant',
          address: '456 Oak Ave',
          rating: 4.2,
          imageUrl: 'https://images.unsplash.com/photo-1550507992-eb63ffee0847?w=400&h=300&fit=crop'
        }
      },
      {
        id: 'opt-3',
        text: 'Brunch Box',
        votes: [],
        metadata: {
          type: 'restaurant',
          address: '789 Pine Rd',
          rating: 4.7,
          imageUrl: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&h=300&fit=crop'
        }
      }
    ],
    groupId: 'group-1',
    eventId: 'event-1',
    createdBy: 'user-2',
    createdAt: '2025-11-01T10:00:00',
    endsAt: '2025-11-07T23:59:59',
    status: 'open'
  },
  'poll-2': {
    id: 'poll-2',
    question: 'Which pizza place first?',
    options: [
      {
        id: 'opt-4',
        text: 'Joe\'s Pizza',
        votes: ['user-1', 'user-5'],
        metadata: {
          type: 'restaurant',
          address: '321 Broadway',
          rating: 4.8,
          imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop'
        }
      },
      {
        id: 'opt-5',
        text: 'Pizza Paradise',
        votes: ['user-2'],
        metadata: {
          type: 'restaurant',
          address: '654 Center St',
          rating: 4.6,
          imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop'
        }
      }
    ],
    groupId: 'group-2',
    eventId: 'event-2',
    createdBy: 'user-1',
    createdAt: '2025-11-02T14:00:00',
    endsAt: '2025-11-09T18:00:00',
    status: 'open'
  },
  'poll-3': {
    id: 'poll-3',
    question: 'What movie should we watch?',
    options: [
      {
        id: 'opt-6',
        text: 'Blade Runner 2049',
        votes: ['user-1', 'user-3'],
        metadata: {
          type: 'movie',
          imageUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&h=300&fit=crop'
        }
      },
      {
        id: 'opt-7',
        text: 'Interstellar',
        votes: ['user-4', 'user-6'],
        metadata: {
          type: 'movie',
          imageUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=300&fit=crop'
        }
      },
      {
        id: 'opt-8',
        text: 'The Matrix',
        votes: [],
        metadata: {
          type: 'movie',
          imageUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=300&fit=crop'
        }
      }
    ],
    groupId: 'group-3',
    eventId: 'event-3',
    createdBy: 'user-3',
    createdAt: '2025-11-01T09:00:00',
    endsAt: '2025-11-14T23:59:59',
    status: 'open'
  }
};

// Mock suggestions (from Google Places, TMDB, Ticketmaster APIs)
export const suggestions: Suggestion[] = [
  {
    id: 'sug-1',
    type: 'restaurant',
    name: 'The Daily Grind',
    description: 'Artisan coffee and fresh pastries',
    address: '101 Coffee Lane',
    rating: 4.6,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=300&fit=crop',
    price: '$$',
    category: 'Cafe'
  },
  {
    id: 'sug-2',
    type: 'movie',
    name: 'Dune: Part Three',
    description: 'The epic conclusion to the trilogy',
    rating: 4.8,
    imageUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400&h=300&fit=crop',
    category: 'Sci-Fi'
  },
  {
    id: 'sug-3',
    type: 'venue',
    name: 'Live Music at The Vault',
    description: 'Indie band showcase this Friday',
    address: '789 Music Row',
    rating: 4.4,
    imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=400&h=300&fit=crop',
    price: '$$$',
    category: 'Concert'
  },
  {
    id: 'sug-4',
    type: 'restaurant',
    name: 'Taco Fiesta',
    description: 'Authentic Mexican street food',
    address: '234 Fiesta Blvd',
    rating: 4.7,
    imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=400&h=300&fit=crop',
    price: '$',
    category: 'Mexican'
  }
];

// Availability data
export const availability: Record<string, Availability[]> = {
  'event-1': [
    { userId: 'user-1', date: '2025-11-08', available: true, timeSlots: ['11:00 AM', '12:00 PM', '1:00 PM'] },
    { userId: 'user-2', date: '2025-11-08', available: true, timeSlots: ['11:00 AM', '12:00 PM'] },
    { userId: 'user-3', date: '2025-11-08', available: true, timeSlots: ['11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM'] },
    { userId: 'user-4', date: '2025-11-08', available: false }
  ],
  'event-2': [
    { userId: 'user-1', date: '2025-11-10', available: true, timeSlots: ['6:00 PM', '7:00 PM', '8:00 PM'] },
    { userId: 'user-2', date: '2025-11-10', available: true, timeSlots: ['6:00 PM', '7:00 PM'] },
    { userId: 'user-5', date: '2025-11-10', available: true, timeSlots: ['7:00 PM', '8:00 PM'] }
  ]
};
