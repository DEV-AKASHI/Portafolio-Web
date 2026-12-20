import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  isAdmin: boolean;
  profile: any | null;
  isLoading: boolean;
  accessDenied: boolean;
  deniedEmail: string | null;
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  clearDenied: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAdmin: false,
  profile: null,
  isLoading: true,
  accessDenied: false,
  deniedEmail: null,

  initialize: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      // Security: validate by user ID from environment variable, never hardcoded
      const adminUid = process.env.NEXT_PUBLIC_ADMIN_UID;
      const isAdmin = !!adminUid && user.id === adminUid;
      
      if (!isAdmin) {
        // Store the denied email for UI feedback before signing out
        const email = user.email || 'desconocido';
        await supabase.auth.signOut();
        set({ user: null, isAdmin: false, isLoading: false, profile: null, accessDenied: true, deniedEmail: email });
        return;
      }
      set({ user, isAdmin, isLoading: false, accessDenied: false, deniedEmail: null });
      get().fetchProfile();
    } else {
      set({ user: null, isAdmin: false, isLoading: false, profile: null });
    }
  },

  fetchProfile: async () => {
    const { data, error } = await supabase
      .from('profile_settings')
      .select('*')
      .eq('id', '00000000-0000-0000-0000-000000000001')
      .single();
    
    if (data) {
      set({ profile: data });
    }
  },

  clearDenied: () => {
    set({ accessDenied: false, deniedEmail: null });
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, isAdmin: false, profile: null, accessDenied: false, deniedEmail: null });
  }
}));
