import { useState, useEffect } from 'react';
import { Plus, Calendar, Users, TrendingUp, LogOut, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { CreateEventDialog } from './CreateEventDialog';
import { EventCard } from './EventCard';
import { GroupCard } from './GroupCard';
import { PollCard } from './PollCard';
import { SeedDataDialog } from './SeedDataDialog';
import { GoogleCalendarConnect } from './GoogleCalendarConnect';
import { CalendarEventsPanel } from './CalendarEventsPanel';
import { ViewState } from '../App';
import { useAuth } from '../contexts/AuthContext';
import { useGroups, useEvents, usePolls } from '../hooks/useData';

interface HomePageProps {
  navigateTo: (state: ViewState) => void;
}

export function HomePage({ navigateTo }: HomePageProps) {
  const { user, signOut } = useAuth();
  const { groups, loading: groupsLoading, reload: reloadGroups } = useGroups();
  const { events, loading: eventsLoading, reload: reloadEvents } = useEvents();
  const { polls, loading: pollsLoading, reload: reloadPolls } = usePolls();
  
  const [createEventOpen, setCreateEventOpen] = useState(false);
  const [seedDataOpen, setSeedDataOpen] = useState(false);

  // Get user's active events
  const userEvents = events.filter(event => !event.completed);

  // Get active polls
  const activePolls = polls.filter(poll => poll.status === 'open');

  const handleRefresh = () => {
    reloadGroups();
    reloadEvents();
    reloadPolls();
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (!user) return null;

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Profile Section */}
        <Card className="bg-white/80 backdrop-blur-sm border-2">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Avatar className="w-20 h-20 border-4 border-purple-200">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h1 className="text-2xl mb-1">{user.name}</h1>
                <p className="text-gray-600 mb-3">{user.email}</p>
                <div className="flex gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-600" />
                    <span className="text-sm">{userEvents.length} Active Events</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-600" />
                    <span className="text-sm">{groups.length} Groups</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-pink-600" />
                    <span className="text-sm">{activePolls.length} Active Polls</span>
                  </div>
                </div>
                <GoogleCalendarConnect />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-1">
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </Button>
                <Button variant="outline" size="sm" onClick={handleSignOut} className="gap-1">
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          <Button
            size="lg"
            onClick={() => setCreateEventOpen(true)}
            className="gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all"
          >
            <Plus className="w-5 h-5" />
            Create New Event
          </Button>
          {groups.length === 0 && events.length === 0 && (
            <Button
              size="lg"
              variant="outline"
              onClick={() => setSeedDataOpen(true)}
              className="gap-2 shadow-lg hover:shadow-xl transition-all"
            >
              Load Sample Data
            </Button>
          )}
        </div>

        <CreateEventDialog open={createEventOpen} onOpenChange={setCreateEventOpen} onSuccess={handleRefresh} />
        <SeedDataDialog open={seedDataOpen} onOpenChange={setSeedDataOpen} onSuccess={handleRefresh} />

        {/* Google Calendar Events Panel */}
        {user.googleCalendarConnected && (
          <CalendarEventsPanel />
        )}

        {/* Active Polls Section */}
        {activePolls.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl">Active Polls</h2>
              <Badge variant="secondary">{activePolls.length} Open</Badge>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activePolls.map(poll => {
                const group = groups.find(g => g.id === poll.groupId);
                return (
                  <PollCard 
                    key={poll.id} 
                    poll={poll} 
                    groupName={group?.name}
                    onVoteSuccess={handleRefresh}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Current Events Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl">Upcoming Events</h2>
            <Badge variant="secondary">{userEvents.length} Active</Badge>
          </div>
          {eventsLoading ? (
            <Card className="bg-white/60 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </CardContent>
            </Card>
          ) : userEvents.length === 0 ? (
            <Card className="bg-white/60 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 mb-4">No upcoming events yet</p>
                <Button onClick={() => setCreateEventOpen(true)} variant="outline">
                  Create your first event
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {userEvents.map(event => {
                const group = groups.find(g => g.id === event.groupId);
                return (
                  <EventCard
                    key={event.id}
                    event={event}
                    groupName={group?.name}
                    onClick={() => navigateTo({ view: 'event', eventId: event.id })}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Groups Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl">Your Groups</h2>
            <Badge variant="secondary">{groups.length} Groups</Badge>
          </div>
          {groupsLoading ? (
            <Card className="bg-white/60 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </CardContent>
            </Card>
          ) : groups.length === 0 ? (
            <Card className="bg-white/60 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 mb-4">No groups yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groups.map(group => {
                const groupEvents = events.filter(e => e.groupId === group.id && !e.completed);
                return (
                  <GroupCard
                    key={group.id}
                    group={group}
                    activeEventsCount={groupEvents.length}
                    onClick={() => navigateTo({ view: 'group', groupId: group.id })}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}