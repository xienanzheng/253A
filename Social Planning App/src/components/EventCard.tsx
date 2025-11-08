import { Calendar, MapPin, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Event } from '../lib/types';

interface EventCardProps {
  event: Event;
  onClick?: () => void;
  groupName?: string;
}

export function EventCard({ event, onClick, groupName }: EventCardProps) {
  const eventDate = new Date(event.date);
  const isUpcoming = eventDate > new Date();

  return (
    <Card 
      className="bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all cursor-pointer border-2 hover:border-purple-300"
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-lg">{event.name}</CardTitle>
            <CardDescription className="mt-1">{event.description}</CardDescription>
          </div>
          {event.completed ? (
            <Badge variant="secondary" className="shrink-0">Completed</Badge>
          ) : (
            <Badge className="bg-green-500 shrink-0">Upcoming</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="w-4 h-4 text-purple-600" />
          <span>{eventDate.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
          })}</span>
        </div>
        
        {event.location && (
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-pink-600" />
            <span className="truncate">{event.location}</span>
          </div>
        )}
        
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-600" />
          <span className="text-sm">{event.attendees.length} {event.attendees.length === 1 ? 'attendee' : 'attendees'}</span>
        </div>

        {groupName && (
          <div className="pt-2 border-t">
            <span className="text-xs text-gray-600">Group: {groupName}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
