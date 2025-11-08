import { useState, useEffect } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Poll } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';
import { pollApi } from '../lib/api';
import { toast } from 'sonner';

interface PollCardProps {
  poll: Poll;
  detailed?: boolean;
  groupName?: string;
  onVoteSuccess?: () => void;
}

export function PollCard({ poll, detailed = false, groupName, onVoteSuccess }: PollCardProps) {
  const { user, getAccessToken } = useAuth();
  const [selectedOption, setSelectedOption] = useState<string | null>(
    poll.options.find(opt => user && opt.votes.includes(user.id))?.id || null
  );
  const [voting, setVoting] = useState(false);

  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes.length, 0);
  const endsAt = new Date(poll.endsAt);
  const hasVoted = selectedOption !== null;

  useEffect(() => {
    if (user) {
      const userVotedOption = poll.options.find(opt => opt.votes.includes(user.id));
      setSelectedOption(userVotedOption?.id || null);
    }
  }, [poll, user]);

  const handleVote = async (optionId: string) => {
    if (!user) return;
    
    setVoting(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('No access token');

      await pollApi.vote(poll.id, optionId, user.id, token);
      
      setSelectedOption(optionId);
      const option = poll.options.find(opt => opt.id === optionId);
      toast.success(`Voted for "${option?.text}"`, {
        description: 'Your vote has been recorded'
      });
      
      onVoteSuccess?.();
    } catch (error: any) {
      console.error('Failed to vote:', error);
      toast.error('Failed to vote', {
        description: error.message
      });
    } finally {
      setVoting(false);
    }
  };

  const getWinningOption = () => {
    return poll.options.reduce((max, opt) => 
      opt.votes.length > max.votes.length ? opt : max
    );
  };

  const winningOption = getWinningOption();

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-2">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-base">{poll.question}</CardTitle>
            {groupName && (
              <CardDescription className="mt-1">
                {groupName}
              </CardDescription>
            )}
          </div>
          <Badge variant={poll.status === 'open' ? 'default' : 'secondary'} className="shrink-0">
            {poll.status}
          </Badge>
        </div>
        {poll.status === 'open' && (
          <div className="flex items-center gap-1 text-xs text-gray-600 mt-2">
            <Clock className="w-3 h-3" />
            <span>Ends {endsAt.toLocaleDateString()}</span>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {poll.options.map(option => {
          const votePercentage = totalVotes > 0 ? (option.votes.length / totalVotes) * 100 : 0;
          const isSelected = selectedOption === option.id;
          const isWinning = option.id === winningOption.id && totalVotes > 0;

          return (
            <div key={option.id} className="space-y-2">
              {detailed && option.metadata?.imageUrl && (
                <img 
                  src={option.metadata.imageUrl} 
                  alt={option.text}
                  className="w-full h-32 object-cover rounded-lg"
                />
              )}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{option.text}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                    {isWinning && totalVotes > 0 && (
                      <Badge variant="secondary" className="text-xs">Leading</Badge>
                    )}
                  </div>
                  {detailed && option.metadata?.address && (
                    <p className="text-xs text-gray-600 mt-1">{option.metadata.address}</p>
                  )}
                  {detailed && option.metadata?.rating && (
                    <p className="text-xs text-gray-600">⭐ {option.metadata.rating}</p>
                  )}
                </div>
                {!hasVoted && poll.status === 'open' ? (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleVote(option.id)}
                    disabled={voting}
                  >
                    {voting ? 'Voting...' : 'Vote'}
                  </Button>
                ) : (
                  <span className="text-sm text-gray-600">{option.votes.length} votes</span>
                )}
              </div>
              {(hasVoted || poll.status === 'closed') && (
                <div className="space-y-1">
                  <Progress value={votePercentage} className="h-2" />
                  <p className="text-xs text-gray-600">{votePercentage.toFixed(0)}%</p>
                </div>
              )}
            </div>
          );
        })}

        {hasVoted && poll.status === 'open' && (
          <div className="pt-2 border-t">
            <p className="text-xs text-gray-600">
              {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'} • Majority wins
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
