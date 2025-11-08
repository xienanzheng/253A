import { useState } from 'react';
import { Calendar, Check, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { useAuth } from '../contexts/AuthContext';
import { calendarApi } from '../lib/api';
import { toast } from 'sonner@2.0.3';

export function GoogleCalendarConnect() {
  const { user, getAccessToken, refreshUserProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    try {
      setLoading(true);
      const token = await getAccessToken();
      if (!token || !user) return;

      // Get OAuth URL from backend
      const { authUrl } = await calendarApi.getAuthUrl(user.id, token);
      
      // Open OAuth flow in popup
      const width = 600;
      const height = 700;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      
      const popup = window.open(
        authUrl,
        'Google Calendar Authorization',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      // Listen for OAuth callback
      const messageHandler = async (event: MessageEvent) => {
        // Verify origin for security
        if (event.origin !== window.location.origin) return;
        
        if (event.data.type === 'GOOGLE_CALENDAR_AUTH') {
          const { code } = event.data;
          
          try {
            // Exchange code for tokens
            await calendarApi.handleCallback(code, user.id, token);
            toast.success('Google Calendar connected successfully!');
            
            // Refresh user profile to get updated connection status
            await refreshUserProfile();
          } catch (error) {
            console.error('Calendar connection error:', error);
            toast.error('Failed to connect Google Calendar');
          } finally {
            popup?.close();
            window.removeEventListener('message', messageHandler);
            setLoading(false);
          }
        }
      };

      window.addEventListener('message', messageHandler);

      // Check if popup was closed without completing auth
      const checkClosed = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageHandler);
          setLoading(false);
        }
      }, 500);

    } catch (error) {
      console.error('Error initiating calendar connection:', error);
      toast.error('Failed to initiate calendar connection');
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      setLoading(true);
      const token = await getAccessToken();
      if (!token || !user) return;

      await calendarApi.disconnect(user.id, token);
      toast.success('Google Calendar disconnected');
      
      // Refresh user profile to update UI
      await refreshUserProfile();
    } catch (error) {
      console.error('Error disconnecting calendar:', error);
      toast.error('Failed to disconnect calendar');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="flex items-center gap-2">
      {user.googleCalendarConnected ? (
        <>
          <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-300">
            <Check className="w-3 h-3" />
            Calendar Connected
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDisconnect}
            disabled={loading}
          >
            <X className="w-4 h-4" />
          </Button>
        </>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={handleConnect}
          disabled={loading}
          className="gap-2"
        >
          <Calendar className="w-4 h-4" />
          {loading ? 'Connecting...' : 'Connect Google Calendar'}
        </Button>
      )}
    </div>
  );
}