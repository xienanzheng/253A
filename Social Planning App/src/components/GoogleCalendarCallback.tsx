import { useEffect } from 'react';

export function GoogleCalendarCallback() {
  useEffect(() => {
    // Extract the authorization code from URL
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const error = urlParams.get('error');

    if (error) {
      console.error('OAuth error:', error);
      // Send error back to opener window
      if (window.opener) {
        window.opener.postMessage(
          { type: 'GOOGLE_CALENDAR_AUTH_ERROR', error },
          window.location.origin
        );
      }
      window.close();
      return;
    }

    if (code) {
      // Send code back to opener window
      if (window.opener) {
        window.opener.postMessage(
          { type: 'GOOGLE_CALENDAR_AUTH', code },
          window.location.origin
        );
      }
      // Don't close yet - let the parent handle it after processing
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Connecting your Google Calendar...</p>
      </div>
    </div>
  );
}
