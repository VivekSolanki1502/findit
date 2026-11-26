import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { createClient, SupabaseClient, Session, User } from '@supabase/supabase-js';

const configuredUrl = import.meta.env.VITE_SUPABASE_URL;
const configuredKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const hasSupabaseConfig = Boolean(configuredUrl && configuredKey);
const demoUserKey = 'findit.demo.user';
const supabase: SupabaseClient = createClient(
  configuredUrl || 'https://demo-placeholder.supabase.co',
  configuredKey || 'demo-placeholder-anon-key'
);

export type AppUser = Pick<User, 'id' | 'email' | 'user_metadata'>;

interface SupabaseContextValue {
  supabase: SupabaseClient;
  user: AppUser | null;
  session: Session | null;
  loading: boolean;
  isDemoMode: boolean;
  signInDemo: () => void;
  signOut: () => Promise<{ error: Error | null }>;
}

const SupabaseContext = createContext<SupabaseContextValue | undefined>(undefined);

export const SupabaseProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasSupabaseConfig) {
      try {
        const savedUser = localStorage.getItem(demoUserKey);
        setUser(savedUser ? JSON.parse(savedUser) as AppUser : null);
      } catch (error) {
        console.error('Unable to restore the local demo session.', error);
      } finally {
        setLoading(false);
      }
      return;
    }

    const { data: authSubscription } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    }).catch(() => setLoading(false));
    return () => authSubscription.subscription?.unsubscribe();
  }, []);

  const signInDemo = () => {
    const demoUser: AppUser = {
      id: 'findit-local-demo-student',
      email: 'student@findit.demo',
      user_metadata: { full_name: 'Campus Student' },
    };
    localStorage.setItem(demoUserKey, JSON.stringify(demoUser));
    setUser(demoUser);
  };

  const signOut = async () => {
    if (!hasSupabaseConfig) {
      localStorage.removeItem(demoUserKey);
      setUser(null);
      return { error: null };
    }
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  return (
    <SupabaseContext.Provider value={{ supabase, user, session, loading, isDemoMode: !hasSupabaseConfig, signInDemo, signOut }}>
      {children}
    </SupabaseContext.Provider>
  );
};

export const useSupabase = () => {
  const ctx = useContext(SupabaseContext);
  if (!ctx) throw new Error('useSupabase must be used within SupabaseProvider');
  return ctx;
};
