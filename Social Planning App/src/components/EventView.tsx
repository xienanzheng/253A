import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, MapPin, Users, CheckCircle2, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { PollCard } from './PollCard';
import { SuggestionsPanel } from './SuggestionsPanel';
import { AvailabilityPanel } from './AvailabilityPanel';
import { eventApi, groupApi, pollApi } from '../lib/api';
import { Event, Group, Poll } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

interface EventViewProps {
  eventId: string;
  navigateHome: () => void;
}

export function EventView({ eventId, navigateHome }: EventViewProps) {
  const { getAccessToken } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [eventId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const eventData = await eventApi.getById(eventId);
      setEvent(eventData);
      
      const [groupData, eventPolls] = await Promise.all([
        groupApi.getById(eventData.groupId),
        pollApi.getByEvent(eventId),
      ]);
      
      setGroup(groupData);
      setPolls(eventPolls);
    } catch (error) {
      console.error('Failed to load event data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (!event) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-600 mb-4">Event not found</p>
            <Button onClick={navigateHome}>Go Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const eventDate = new Date(event.date);
  const activePolls = polls.filter(poll => poll.status === 'open');

  const handleMarkComplete = async () => {
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('No access token');

      await eventApi.markComplete(eventId, token);
      
      toast.success('Event marked as complete!', {
        description: 'Hope you had a great time!'
      });
      
      loadData();
    } catch (error: any) {
      console.error('Failed to mark event complete:', error);
      toast.error('Failed to mark event complete', {
        description: error.message
      });
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={navigateHome}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl">Event Details</h1>
          </div>
          <Button variant="outline" size="sm" onClick={loadData} className="gap-1">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {/* Event Info Card */}
        <Card className="bg-white/80 backdrop-blur-sm border-2">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-xl">{event.name}</CardTitle>
                <CardDescription className="mt-2">{event.description}</CardDescription>
              </div>
              {event.completed ? (
                <Badge variant="secondary" className="gap-1 shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  Completed
                </Badge>
              ) : (
                <Badge className="bg-green-500 shrink-0">Upcoming</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Date & Time</p>
                  <p>
                    {eventDate.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      month: 'long', 
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                  <p className="text-sm">
                    {eventDate.toLocaleTimeString('en-US', { 
                      hour: 'numeric', 
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>

              {event.location && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-pink-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p>{event.location}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  <span>{event.attendees.length} Attendees</span>
                </div>
                {group && (
                  <Badge variant="outline">{group.name}</Badge>
                )}
              </div>
              
              <div className="text-sm text-gray-600">
                {event.attendees.length} {event.attendees.length === 1 ? 'person' : 'people'} attending
              </div>
            </div>

            {!event.completed && (
              <div className="pt-4 border-t">
                <Button 
                  onClick={handleMarkComplete}
                  className="w-full gap-2"
                  variant="outline"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark as Complete
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tabs for different sections */}
        <Tabs defaultValue="polls" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="polls">Polls ({activePolls.length})</TabsTrigger>
            <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
            <TabsTrigger value="availability">Availability</TabsTrigger>
          </TabsList>

          <TabsContent value="polls" className="space-y-4 mt-6">
            {eventPolls.length === 0 ? (
              <Card className="bg-white/60 backdrop-blur-sm">
                <CardContent className="p-12 text-center">
                  <p className="text-gray-600">No polls for this event yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {polls.map(poll => (
                  <PollCard key={poll.id} poll={poll} detailed onVoteSuccess={loadData} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="suggestions" className="space-y-4">
            <SuggestionsPanel eventId={eventId} />
          </TabsContent>

          <TabsContent value="availability" className="space-y-4">
            <AvailabilityPanel eventId={eventId} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
