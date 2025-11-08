import { Users, Calendar } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Group } from '../lib/types';

interface GroupCardProps {
  group: Group;
  onClick?: () => void;
  activeEventsCount?: number;
}

export function GroupCard({ group, onClick, activeEventsCount = 0 }: GroupCardProps) {

  return (
    <Card 
      className="bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all cursor-pointer border-2 hover:border-blue-300"
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-start gap-3">
          <Avatar className="w-12 h-12 border-2 border-blue-200">
            <AvatarImage src={group.avatar} alt={group.name} />
            <AvatarFallback>{group.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <CardTitle className="text-lg">{group.name}</CardTitle>
            <CardDescription className="mt-1">{group.description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <span>{group.members.length} {group.members.length === 1 ? 'member' : 'members'}</span>
          </div>
          {activeEventsCount > 0 && (
            <Badge variant="secondary" className="gap-1">
              <Calendar className="w-3 h-3" />
              {activeEventsCount}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
