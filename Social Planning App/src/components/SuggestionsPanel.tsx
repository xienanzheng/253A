import { MapPin, Star, DollarSign, Film, Coffee, Music } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { suggestions } from '../lib/mockData';
import { toast } from 'sonner';

interface SuggestionsPanelProps {
  eventId: string;
}

export function SuggestionsPanel({ eventId }: SuggestionsPanelProps) {
  const handleAddToPoll = (suggestionName: string) => {
    toast.success(`Added to poll!`, {
      description: `"${suggestionName}" has been added as a poll option`
    });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'restaurant':
        return <Coffee className="w-5 h-5" />;
      case 'movie':
        return <Film className="w-5 h-5" />;
      case 'venue':
        return <Music className="w-5 h-5" />;
      default:
        return <MapPin className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-4">
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>AI-Powered Suggestions</CardTitle>
          <CardDescription>
            Based on your group's preferences and nearby options
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {suggestions.map(suggestion => (
          <Card key={suggestion.id} className="bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all">
            <div className="relative">
              <img
                src={suggestion.imageUrl}
                alt={suggestion.name}
                className="w-full h-48 object-cover rounded-t-lg"
              />
              <Badge className="absolute top-2 right-2 gap-1">
                {getIcon(suggestion.type)}
                {suggestion.category}
              </Badge>
            </div>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-lg">{suggestion.name}</CardTitle>
                {suggestion.rating && (
                  <div className="flex items-center gap-1 shrink-0">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">{suggestion.rating}</span>
                  </div>
                )}
              </div>
              <CardDescription>{suggestion.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {suggestion.address && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600">{suggestion.address}</span>
                </div>
              )}
              {suggestion.price && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600">{suggestion.price}</span>
                </div>
              )}
              <Button 
                onClick={() => handleAddToPoll(suggestion.name)}
                className="w-full"
                variant="outline"
              >
                Add to Poll
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-blue-50/80 backdrop-blur-sm border-blue-200">
        <CardContent className="p-6">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="mb-1">Powered by Live Data</h4>
              <p className="text-sm text-gray-700">
                Suggestions are generated using Google Places, TMDB, and Ticketmaster APIs to find the best nearby options and current events.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
