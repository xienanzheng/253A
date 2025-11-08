import { useState, useEffect } from 'react';
import { Calendar, Check, X, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { availabilityApi, eventApi } from '../lib/api';
import { Availability, Event } from '../lib/types';
import { toast } from 'sonner';

interface AvailabilityPanelProps {
  eventId: string;
}

export function AvailabilityPanel({ eventId }: AvailabilityPanelProps) {
  const [event, setEvent] = useState<Event | null>(null);
  const [eventAvailability, setEventAvailability] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [eventId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [eventData, availabilityData] = await Promise.all([
        eventApi.getById(eventId),
        availabilityApi.getByEvent(eventId),
      ]);
      setEvent(eventData);
      setEventAvailability(availabilityData);
    } catch (error) {
      console.error('Failed to load availability:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const availableCount = eventAvailability.filter(a => a.available).length;
  const totalCount = eventAvailability.length;

  const handleAddToCalendar = () => {
    toast.success('Added to calendar!', {
      description: 'Event has been synced with Google Calendar'
    });
  };

  const handleUpdateAvailability = () => {
    toast.success('Availability updated!', {
      description: 'Your availability has been saved'
    });
  };

  // Find common time slots
  const findCommonTimeSlots = () => {
    const availableUsers = eventAvailability.filter(a => a.available);
    if (availableUsers.length === 0) return [];

    const timeSlotCounts: Record<string, number> = {};
    availableUsers.forEach(user => {
      user.timeSlots?.forEach(slot => {
        timeSlotCounts[slot] = (timeSlotCounts[slot] || 0) + 1;
      });
    });

    return Object.entries(timeSlotCounts)
      .filter(([_, count]) => count === availableUsers.length)
      .map(([slot]) => slot);
  };

  const commonTimeSlots = findCommonTimeSlots();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle>Group Availability</CardTitle>
              <CardDescription>
                See when everyone is free for {event?.name}
              </CardDescription>
            </div>
            <Button onClick={handleAddToCalendar} variant="outline" className="gap-2 shrink-0">
              <Calendar className="w-4 h-4" />
              Add to Calendar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <Check className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-lg">
                <span className="text-green-600">{availableCount}</span> of {totalCount} members available
              </p>
              {commonTimeSlots.length > 0 && (
                <p className="text-sm text-gray-600 mt-1">
                  {commonTimeSlots.length} common time {commonTimeSlots.length === 1 ? 'slot' : 'slots'}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {commonTimeSlots.length > 0 && (
        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-600" />
              Best Time Slots
            </CardTitle>
            <CardDescription>Everyone is available at these times</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {commonTimeSlots.map(slot => (
                <Badge key={slot} variant="secondary" className="px-3 py-2">
                  {slot}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg">Individual Availability</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {eventAvailability.map(userAvail => {
              const user = users[userAvail.userId];
              return (
                <div key={userAvail.userId} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                  <Avatar className="w-10 h-10 shrink-0">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p>{user.name}</p>
                      {userAvail.available ? (
                        <Badge variant="secondary" className="gap-1 bg-green-100 text-green-700">
                          <Check className="w-3 h-3" />
                          Available
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1 bg-red-100 text-red-700">
                          <X className="w-3 h-3" />
                          Not Available
                        </Badge>
                      )}
                    </div>
                    {userAvail.available && userAvail.timeSlots && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {userAvail.timeSlots.map(slot => (
                          <span key={slot} className="text-xs px-2 py-1 bg-white rounded">
                            {slot}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-blue-50/80 backdrop-blur-sm border-blue-200">
        <CardContent className="p-6">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="mb-1">Google Calendar Integration</h4>
              <p className="text-sm text-gray-700 mb-3">
                Connect your calendar to automatically share your availability and sync events with your Google Calendar.
              </p>
              <Button onClick={handleUpdateAvailability} size="sm" variant="outline">
                Update My Availability
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
