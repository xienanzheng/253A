import { useState } from 'react';
import { Database, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { useAuth } from '../contexts/AuthContext';
import { groupApi, eventApi, pollApi } from '../lib/api';
import { toast } from 'sonner';

interface SeedDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function SeedDataDialog({ open, onOpenChange, onSuccess }: SeedDataDialogProps) {
  const { user, getAccessToken } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSeedData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('No access token');

      // Create groups
      const group1 = await groupApi.create({
        name: 'Weekend Warriors',
        description: 'Friends who love weekend adventures',
        members: [user.id],
        avatar: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&h=400&fit=crop'
      }, token);

      const group2 = await groupApi.create({
        name: 'Foodie Squad',
        description: 'Always hunting for the best eats',
        members: [user.id],
        avatar: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=400&fit=crop'
      }, token);

      const group3 = await groupApi.create({
        name: 'Movie Night Crew',
        description: 'Weekly movie marathons',
        members: [user.id],
        avatar: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=400&fit=crop'
      }, token);

      // Create events
      const event1 = await eventApi.create({
        name: 'Brunch & Gallery Hopping',
        description: 'Let\'s check out the new art district and grab brunch!',
        date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        location: 'Arts District, Downtown',
        groupId: group1.id,
        attendees: [user.id],
      }, token);

      const event2 = await eventApi.create({
        name: 'Pizza Tour',
        description: 'Trying the top 3 pizza places in the city',
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        location: 'TBD - Poll in progress',
        groupId: group2.id,
        attendees: [user.id],
      }, token);

      const event3 = await eventApi.create({
        name: 'Movie Night: Sci-Fi Marathon',
        description: 'Back-to-back sci-fi classics at the indie theater',
        date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
        location: 'Regal Cinema',
        groupId: group3.id,
        attendees: [user.id],
      }, token);

      // Create polls
      await pollApi.create({
        question: 'Where should we have brunch?',
        options: [
          {
            text: 'The Breakfast Club',
            metadata: {
              type: 'restaurant',
              address: '123 Main St',
              rating: 4.5,
              imageUrl: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400&h=300&fit=crop'
            }
          },
          {
            text: 'Sunny Side Cafe',
            metadata: {
              type: 'restaurant',
              address: '456 Oak Ave',
              rating: 4.2,
              imageUrl: 'https://images.unsplash.com/photo-1550507992-eb63ffee0847?w=400&h=300&fit=crop'
            }
          },
          {
            text: 'Brunch Box',
            metadata: {
              type: 'restaurant',
              address: '789 Pine Rd',
              rating: 4.7,
              imageUrl: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&h=300&fit=crop'
            }
          }
        ],
        groupId: group1.id,
        eventId: event1.id,
        endsAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
      }, token);

      await pollApi.create({
        question: 'Which pizza place first?',
        options: [
          {
            text: 'Joe\'s Pizza',
            metadata: {
              type: 'restaurant',
              address: '321 Broadway',
              rating: 4.8,
              imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop'
            }
          },
          {
            text: 'Pizza Paradise',
            metadata: {
              type: 'restaurant',
              address: '654 Center St',
              rating: 4.6,
              imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop'
            }
          }
        ],
        groupId: group2.id,
        eventId: event2.id,
        endsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      }, token);

      await pollApi.create({
        question: 'What movie should we watch?',
        options: [
          {
            text: 'Blade Runner 2049',
            metadata: {
              type: 'movie',
              imageUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&h=300&fit=crop'
            }
          },
          {
            text: 'Interstellar',
            metadata: {
              type: 'movie',
              imageUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=300&fit=crop'
            }
          },
          {
            text: 'The Matrix',
            metadata: {
              type: 'movie',
              imageUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=300&fit=crop'
            }
          }
        ],
        groupId: group3.id,
        eventId: event3.id,
        endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      }, token);

      toast.success('Sample data loaded!', {
        description: '3 groups, 3 events, and 3 polls have been created'
      });
      
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      console.error('Failed to seed data:', error);
      toast.error('Failed to load sample data', {
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Load Sample Data</DialogTitle>
          <DialogDescription>
            This will create sample groups, events, and polls to help you get started with the app.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-600"></div>
              <span>3 sample groups</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-pink-600"></div>
              <span>3 upcoming events</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-600"></div>
              <span>3 active polls</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => onOpenChange(false)} 
            className="flex-1"
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSeedData} 
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                <Database className="w-4 h-4 mr-2" />
                Load Data
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
