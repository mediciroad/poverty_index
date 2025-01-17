import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

export const useAuth = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('Auth hook initialized');
    console.log('Current URL:', window.location.href);

    // Check if we have a session token in the URL
    const hash = window.location.hash;
    if (hash && hash.includes('access_token')) {
      console.log('Found access token in URL hash');
      // Remove the hash to prevent it from staying in browser history
      window.location.hash = '';
      console.log('Attempting to navigate to root');
      
      // If we're on the Lovable editor URL, redirect to the preview URL
      if (window.location.href.includes('lovable.dev/projects/')) {
        window.location.href = 'https://preview--mapmetric-vision.lovable.app/';
        return;
      }
      
      navigate('/');
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);
      console.log('Session:', session ? 'exists' : 'null');

      if (event === 'SIGNED_IN') {
        console.log('User signed in, navigating to root');
        // If we're on the Lovable editor URL, redirect to the preview URL
        if (window.location.href.includes('lovable.dev/projects/')) {
          window.location.href = 'https://preview--mapmetric-vision.lovable.app/';
          return;
        }
        navigate('/');
      } else if (event === 'SIGNED_OUT') {
        console.log('User signed out, clearing error');
        setError(null);
      } else if (event === 'TOKEN_REFRESHED') {
        console.log('Token refreshed successfully');
        // Check if session is valid after token refresh
        const { data: { session: currentSession }, error: sessionError } = await supabase.auth.getSession();
        if (currentSession) {
          console.log('Valid session after token refresh, navigating to root');
          navigate('/');
        } else if (sessionError) {
          console.error('Session error after token refresh:', sessionError);
          setError('Session expired. Please sign in again.');
        }
      } else if (event === 'USER_UPDATED' && !session) {
        console.log('User update failed');
        setError('Authentication failed. Please try again.');
      }
    });

    // Check initial session
    const checkInitialSession = async () => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      console.log('Initial session check:', session ? 'exists' : 'null');
      if (sessionError) {
        console.error('Session error:', sessionError);
        setError('Session error. Please sign in again.');
        // Clear any invalid session data
        await supabase.auth.signOut();
        return;
      }
      if (session) {
        console.log('Found existing session, navigating to root');
        // If we're on the Lovable editor URL, redirect to the preview URL
        if (window.location.href.includes('lovable.dev/projects/')) {
          window.location.href = 'https://preview--mapmetric-vision.lovable.app/';
          return;
        }
        navigate('/');
      }
    };

    checkInitialSession();

    return () => {
      console.log('Auth hook cleanup');
      subscription.unsubscribe();
    };
  }, [navigate]);

  return { error };
};