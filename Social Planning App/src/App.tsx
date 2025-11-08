import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthPage } from './components/AuthPage';
import { HomePage } from './components/HomePage';
import { GroupView } from './components/GroupView';
import { EventView } from './components/EventView';
import { GoogleCalendarCallback } from './components/GoogleCalendarCallback';
import { Toaster } from './components/ui/sonner';

export type View = 'home' | 'group' | 'event';

export interface ViewState {
  view: View;
  groupId?: string;
  eventId?: string;
}

function AppContent() {
  const { user, loading } = useAuth();
  const [viewState, setViewState] = useState<ViewState>({ view: 'home' });

  const navigateTo = (newState: ViewState) => {
    setViewState(newState);
  };

  const navigateHome = () => {
    setViewState({ view: 'home' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <Toaster />
        <AuthPage />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <Toaster />
      
      {viewState.view === 'home' && (
        <HomePage navigateTo={navigateTo} />
      )}
      
      {viewState.view === 'group' && viewState.groupId && (
        <GroupView groupId={viewState.groupId} navigateHome={navigateHome} navigateTo={navigateTo} />
      )}
      
      {viewState.view === 'event' && viewState.eventId && (
        <EventView eventId={viewState.eventId} navigateHome={navigateHome} />
      )}
    </div>
  );
}

export default function App() {
  // Check if this is an OAuth callback
  const isOAuthCallback = window.location.pathname === '/oauth/callback';
  
  if (isOAuthCallback) {
    return <GoogleCalendarCallback />;
  }

  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}