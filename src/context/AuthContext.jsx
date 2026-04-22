import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  supabase,
  isSupabaseConfigured,
  signIn as authSignIn,
  signUp as authSignUp,
  signOut as authSignOut,
  fetchProfile,
  updateProfile as updateProfileDB,
  onAuthStateChange,
} from '../services/supabase';

const AuthContext = createContext(null);

const PROFILE_STORAGE_KEY = 'leadflow_profile';

// Fallback profile for localStorage mode
const DEFAULT_PROFILE = {
  id: 'local-user',
  full_name: '',
  email: '',
  phone: '',
  company: '',
  role: 'Admin',
  signature: '',
};

function loadLocalProfile() {
  try {
    const stored = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }
  return { ...DEFAULT_PROFILE };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const useSupabase = isSupabaseConfigured();

  // Bootstrap auth state
  useEffect(() => {
    if (!useSupabase) {
      const localProfile = loadLocalProfile();
      setProfile(localProfile);
      setUser({ id: 'local-user', email: localProfile.email });
      setLoading(false);
      return;
    }

    // Safety timeout — never stay loading forever
    const timeout = setTimeout(() => setLoading(false), 4000);

    // Listen for auth changes
    const { data: { subscription } } = onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        try {
          const prof = await fetchProfile(session.user.id);
          setProfile(prof || {
            id: session.user.id,
            full_name: session.user.user_metadata?.full_name || '',
            email: session.user.email,
          });
        } catch (e) {
          console.warn('Profile fetch failed:', e);
          setProfile({
            id: session.user.id,
            full_name: session.user.user_metadata?.full_name || '',
            email: session.user.email,
          });
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
      clearTimeout(timeout);
    });

    // Check current session
    (async () => {
      try {
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            setUser(session.user);
            try {
              const prof = await fetchProfile(session.user.id);
              setProfile(prof || {
                id: session.user.id,
                full_name: session.user.user_metadata?.full_name || '',
                email: session.user.email,
              });
            } catch (e) {
              console.warn('Profile fetch failed:', e);
              setProfile({
                id: session.user.id,
                full_name: session.user.user_metadata?.full_name || '',
                email: session.user.email,
              });
            }
          }
          setLoading(false);
          clearTimeout(timeout);
        }
      } catch (e) {
        console.warn('Session check failed:', e);
        setLoading(false);
        clearTimeout(timeout);
      }
    })();

    return () => { subscription.unsubscribe(); clearTimeout(timeout); };
  }, [useSupabase]);

  const signIn = useCallback(async (email, password) => {
    setAuthError(null);
    if (!useSupabase) {
      // Offline mode — allow any login, just store the email
      const localProfile = { ...loadLocalProfile(), email };
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(localProfile));
      setProfile(localProfile);
      setUser({ id: 'local-user', email });
      return { error: null };
    }
    const { data, error } = await authSignIn(email, password);
    if (error) {
      setAuthError(error.message);
      return { error };
    }
    return { data };
  }, [useSupabase]);

  const signUp = useCallback(async (email, password, fullName) => {
    setAuthError(null);
    if (!useSupabase) {
      const localProfile = { ...DEFAULT_PROFILE, email, full_name: fullName };
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(localProfile));
      setProfile(localProfile);
      setUser({ id: 'local-user', email });
      return { error: null };
    }
    const { data, error } = await authSignUp(email, password, fullName);
    if (error) {
      setAuthError(error.message);
      return { error };
    }
    return { data };
  }, [useSupabase]);

  const logout = useCallback(async () => {
    if (useSupabase) {
      await authSignOut();
    }
    setUser(null);
    setProfile(null);
    localStorage.removeItem(PROFILE_STORAGE_KEY);
  }, [useSupabase]);

  const updateProfile = useCallback(async (updates) => {
    if (!useSupabase) {
      const updated = { ...profile, ...updates };
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
      setProfile(updated);
      return updated;
    }
    if (user) {
      const result = await updateProfileDB(user.id, updates);
      if (result) setProfile(result);
      return result;
    }
    return null;
  }, [useSupabase, user, profile]);

  const isAuthenticated = !!user;

  // Computed: user initials for avatar
  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : (profile?.email ? profile.email[0].toUpperCase() : 'U');

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      initials,
      isAuthenticated,
      loading,
      authError,
      isSupabase: useSupabase,
      signIn,
      signUp,
      logout,
      updateProfile,
      setAuthError,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
