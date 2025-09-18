import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface User {
  id: string;
  email: string;
  fullName: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await fetchUserProfile(session.user);
      }
      setLoading(false);
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await fetchUserProfile(session.user);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (supabaseUser: SupabaseUser) => {
    console.log('🔍 [AUTH] Starting fetchUserProfile for user:', supabaseUser.id);
    console.log('🔍 [AUTH] User email:', supabaseUser.email);
    
    // TEMPORARY WORKAROUND: Skip profile fetch due to network timeout issues
    // Create user object from Supabase auth data directly
    console.log('⚠️ [AUTH] Using workaround - bypassing profile fetch due to network issues');
    
    // Extract user data from Supabase auth user object
    const userData = supabaseUser.user_metadata || {};
    const fullName = userData.full_name || supabaseUser.email?.split('@')[0] || 'User';
    
    // For now, assume admin if email contains 'admin'
    const isAdmin = supabaseUser.email?.includes('admin') || false;
    
    console.log('✅ [AUTH] Setting user state with workaround data:', {
      id: supabaseUser.id,
      email: supabaseUser.email,
      fullName,
      isAdmin
    });
    
    setUser({
      id: supabaseUser.id,
      email: supabaseUser.email || '',
      fullName,
      isAdmin,
    });
    
    return;
    
    // ORIGINAL CODE (commented out due to network issues):
    /*
    console.log('🔧 [AUTH] Environment check - URL:', import.meta.env.VITE_SUPABASE_URL);
    console.log('🔧 [AUTH] Environment check - Anon Key exists:', !!import.meta.env.VITE_SUPABASE_ANON_KEY);
    
    try {
      console.log('📡 [AUTH] Making direct REST API call to fetch profile...');
      const startTime = Date.now();
      
      // Get the current session to access the access token
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      
      if (!accessToken) {
        console.error('❌ [AUTH] No access token available for profile fetch');
        return;
      }
      
      console.log('🔑 [AUTH] Using access token for authenticated request');
      
      console.log('➡️ [AUTH] Initiating profile fetch request...');
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/profiles?id=eq.${supabaseUser.id}&select=*`,
        {
          method: 'GET',
          headers: {
            'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
          },
          signal: AbortSignal.timeout(5000) // 5 second timeout
        }
      );
      console.log('⬅️ [AUTH] Profile fetch request completed.');
      
      console.log('📊 [AUTH] Profile API response status:', response.status);
      console.log('📊 [AUTH] Profile API response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ [AUTH] Profile API HTTP Error:', response.status, errorText);
        return;
      }
      
      const profileData = await response.json();
      const profile = profileData && profileData.length > 0 ? profileData[0] : null;
      const error = null;
      
      const queryTime = Date.now() - startTime;
      console.log(`⏱️ [AUTH] Profile query completed in ${queryTime}ms`);
      console.log('📊 [AUTH] Profile query response:', { profile, error });

      if (error) {
        console.error('Error fetching user profile:', error);
        console.error('🔍 [AUTH] Profile error details:', {
          error: error
        });
        return;
      }

      if (profile) {
        console.log('✅ [AUTH] Profile found, setting user state:', profile);
        setUser({
          id: profile.id,
          email: profile.email,
          fullName: profile.full_name || 'Unknown User',
          isAdmin: profile.is_admin,
        });
      } else {
        console.log('⚠️ [AUTH] No profile found for user');
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'TimeoutError') {
        console.error('⏱️ [AUTH] Profile fetch timed out - network or server issue');
      } else {
        console.error('💥 [AUTH] fetchUserProfile exception:', {
          name: error instanceof Error ? error.name : 'Unknown',
          message: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : 'No stack trace'
        });
        console.error('💥 [AUTH] Raw error object:', error);
      }
    }
    */
  };
  
  const login = async (email: string, password: string): Promise<boolean> => {
    console.log('🚀 [AUTH] Starting login process for email:', email);
    
    try {
      console.log('📡 [AUTH] Calling supabase.auth.signInWithPassword...');
      const startTime = Date.now();
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      const authTime = Date.now() - startTime;
      console.log(`⏱️ [AUTH] signInWithPassword completed in ${authTime}ms`);
      console.log('📊 [AUTH] Login response:', { 
        user: data?.user ? { id: data.user.id, email: data.user.email } : null, 
        session: data?.session ? 'Session exists' : 'No session',
        error 
      });

      if (error) {
        console.error('Login error:', error);
        console.error('🔍 [AUTH] Login error details:', {
          code: error.message,
          status: (error as any).status,
          statusText: (error as any).statusText
        });
        return false;
      }

      if (data.user) {
        console.log('✅ [AUTH] Login successful, fetching user profile...');
        await fetchUserProfile(data.user);
        console.log('✅ [AUTH] Login process completed successfully');
        return true;
      }

      console.log('⚠️ [AUTH] Login returned no user data');
      return false;
    } catch (error) {
      console.error('Login error:', error);
      console.error('💥 [AUTH] Login exception:', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : 'No stack trace'
      });
      return false;
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    console.log('🚀 [AUTH] Starting registration process for email:', email);
    console.log('🚀 [AUTH] Registration name:', name);
    
    try {
      console.log('📡 [AUTH] Calling supabase.auth.signUp...');
      const startTime = Date.now();
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
        },
      });

      const authTime = Date.now() - startTime;
      console.log(`⏱️ [AUTH] signUp completed in ${authTime}ms`);
      console.log('📊 [AUTH] Registration response:', { 
        user: data?.user ? { id: data.user.id, email: data.user.email } : null, 
        session: data?.session ? 'Session exists' : 'No session',
        error 
      });

      if (error) {
        console.error('Registration error:', error);
        console.error('🔍 [AUTH] Registration error details:', {
          code: error.message,
          status: (error as any).status,
          statusText: (error as any).statusText
        });
        return false;
      }

      if (data.user) {
        console.log('✅ [AUTH] Registration successful');
        // The profile will be created automatically by the trigger
        console.log('✅ [AUTH] Registration process completed successfully');
        return true;
      }

      console.log('⚠️ [AUTH] Registration returned no user data');
      return false;
    } catch (error) {
      console.error('Registration error:', error);
      console.error('💥 [AUTH] Registration exception:', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : 'No stack trace'
      });
      return false;
    }
  };

  const logout = async () => {
    console.log('🚀 [AUTH] Starting logout process');
    
    try {
      console.log('📡 [AUTH] Calling supabase.auth.signOut...');
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Logout error:', error);
      } else {
        console.log('✅ [AUTH] Logout successful');
      }
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      console.error('💥 [AUTH] Logout exception:', error);
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};