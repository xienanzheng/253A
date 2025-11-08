import { useState, useEffect } from 'react';
import { ArrowLeft, Users, Calendar, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { PollCard } from './PollCard';
import { EventCard } from './EventCard';
import { ViewState } from '../App';
import { groupApi, eventApi, pollApi } from '../lib/api';
import { Group, Event, Poll } from '../lib/types';

interface GroupViewProps {
  groupId: string;
  navigateHome: () => void;
  navigateTo: (state: ViewState) => void;
}

export function GroupView({ groupId, navigateHome, navigateTo }: GroupViewProps) {
  const [group, setGroup] = useState<Group | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [groupId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [groupData, groupPolls] = await Promise.all([
        groupApi.getById(groupId),
        pollApi.getByGroup(groupId),
      ]);
      
      setGroup(groupData);
      setPolls(groupPolls);
      
      // Get all events and filter for this group
      const allEvents = await eventApi.getAll(groupData.members[0]);
      const groupEvents = allEvents.filter((e: Event) => e.groupId === groupId);
      setEvents(groupEvents);
    } catch (error) {
      console.error('Failed to load group data:', error);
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

  if (!group) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-600 mb-4">Group not found</p>
            <Button onClick={navigateHome}>Go Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const upcomingEvents = events.filter(event => !event.completed);
  const pastEvents = events.filter(event => event.completed);
  const activePolls = polls.filter(poll => poll.status === 'open');
  const closedPolls = polls.filter(poll => poll.status === 'closed');

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={navigateHome}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl">Group Details</h1>
          </div>
          <Button variant="outline" size="sm" onClick={loadData} className="gap-1">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {/* Group Info Card */}
        <Card className="bg-white/80 backdrop-blur-sm border-2">
          <CardHeader>
            <div className="flex items-start gap-4">
              <Avatar className="w-16 h-16 border-4 border-blue-200">
                <AvatarImage src={group.avatar} alt={group.name} />
                <AvatarFallback>{group.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <CardTitle className="text-xl">{group.name}</CardTitle>
                <CardDescription className="mt-1">{group.description}</CardDescription>
                <div className="flex gap-4 mt-3">
                  <Badge variant="secondary" className="gap-1">
                    <Users className="w-3 h-3" />
                    {group.members.length} members
                  </Badge>
                  <Badge variant="secondary" className="gap-1">
                    <Calendar className="w-3 h-3" />
                    {upcomingEvents.length} upcoming events
                  </Badge>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <h3 className="text-sm">Members</h3>
              <div className="text-sm text-gray-600">
                {group.members.length} {group.members.length === 1 ? 'member' : 'members'} in this group
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs for Events and Polls */}
        <Tabs defaultValue="polls" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="polls">Polls ({activePolls.length})</TabsTrigger>
            <TabsTrigger value="events">Events ({upcomingEvents.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="polls" className="space-y-4 mt-6">
            {activePolls.length === 0 && closedPolls.length === 0 ? (
              <Card className="bg-white/60 backdrop-blur-sm">
                <CardContent className="p-12 text-center">
                  <p className="text-gray-600">No polls yet</p>
                </CardContent>
              </Card>
            ) : (
              <>
                {activePolls.length > 0 && (
                  <div className="space-y-4">
                    <h3>Active Polls</h3>
                    <div className="grid gap-4">
                      {activePolls.map(poll => (
                        <PollCard key={poll.id} poll={poll} detailed onVoteSuccess={loadData} />
                      ))}
                    </div>
                  </div>
                )}

                {closedPolls.length > 0 && (
                  <div className="space-y-4 mt-6">
                    <h3>Closed Polls</h3>
                    <div className="grid gap-4">
                      {closedPolls.map(poll => (
                        <PollCard key={poll.id} poll={poll} detailed onVoteSuccess={loadData} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="events" className="space-y-4 mt-6">
            {upcomingEvents.length === 0 && pastEvents.length === 0 ? (
              <Card className="bg-white/60 backdrop-blur-sm">
                <CardContent className="p-12 text-center">
                  <p className="text-gray-600">No events yet</p>
                </CardContent>
              </Card>
            ) : (
              <>
                {upcomingEvents.length > 0 && (
                  <div className="space-y-4">
                    <h3>Upcoming Events</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      {upcomingEvents.map(event => (
                        <EventCard
                          key={event.id}
                          event={event}
                          onClick={() => navigateTo({ view: 'event', eventId: event.id })}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {pastEvents.length > 0 && (
                  <div className="space-y-4 mt-6">
                    <h3>Past Events</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      {pastEvents.map(event => (
                        <EventCard
                          key={event.id}
                          event={event}
                          onClick={() => navigateTo({ view: 'event', eventId: event.id })}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
