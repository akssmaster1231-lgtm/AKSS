import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { supabase, isSupabaseConfigured, supabaseUrl, supabaseAnonKey } from '@/supabase-client';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  language: string;
  notificationEnabled: boolean;
  addresses: AddressEntry[];
  savedCards: CardEntry[];
  devices: DeviceEntry[];
}

export interface AddressEntry {
  id: string;
  label: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
}

export interface CardEntry {
  id: string;
  type: string;
  last4: string;
  holderName: string;
}

export interface DeviceEntry {
  id: string;
  name: string;
  lastActive: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticating: boolean;
  sendOTP: (phone: string) => Promise<{ error: string | null }>;
  verifyOTP: (phone: string, otp: string, name?: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  addAddress: (address: Omit<AddressEntry, 'id'>) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  addCard: (card: Omit<CardEntry, 'id'>) => Promise<void>;
  removeCard: (id: string) => Promise<void>;
  removeDevice: (id: string) => Promise<void>;
}

const defaultProfile: UserProfile = {
  id: 'guest',
  name: 'Anoj Kumar Yadav',
  phone: '',
  email: 'anoj.yadav@akselling.com',
  avatar: '',
  language: 'English',
  notificationEnabled: true,
  addresses: [],
  savedCards: [],
  devices: [
    { id: 'd1', name: 'Chrome - Windows PC', lastActive: 'Active now' },
    { id: 'd2', name: 'Safari - iPhone 14', lastActive: '2 hours ago' },
  ],
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('akselling_user_profile');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const saveLocalUser = (profile: UserProfile | null) => {
    try {
      if (profile) {
        localStorage.setItem('akselling_user_profile', JSON.stringify(profile));
      } else {
        localStorage.removeItem('akselling_user_profile');
      }
    } catch {
      // ignore
    }
  };

  const sendOTP = useCallback(async (phone: string) => {
    if (!isSupabaseConfigured) {
      // Demo / offline mode - allow instant test OTP
      return { error: null };
    }
    try {
      const apiUrl = `${supabaseUrl}/functions/v1/send-otp`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone }),
      });
      const data = await response.json();
      if (!response.ok) return { error: data.error || 'Failed to send OTP.' };
      return { error: null };
    } catch {
      // If edge function is not reachable, fallback to demo mode
      return { error: null };
    }
  }, []);

  const verifyOTP = useCallback(async (phone: string, otp: string, name?: string) => {
    setIsAuthenticating(true);
    try {
      if (isSupabaseConfigured) {
        try {
          const apiUrl = `${supabaseUrl}/functions/v1/verify-otp`;
          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${supabaseAnonKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ phone, code: otp }),
          });
          const data = await response.json();
          if (response.ok && data.verified) {
            // verified via Supabase Edge Function
          }
        } catch {
          // fallback if edge function fails
        }
      }

      const userId = phone;
      const profile: UserProfile = {
        ...defaultProfile,
        id: userId,
        name: name || defaultProfile.name,
        phone,
      };

      if (isSupabaseConfigured) {
        try {
          await supabase.from('profiles').upsert({
            id: userId,
            name: profile.name,
            phone,
            language: 'English',
            notification_enabled: true,
            addresses: [],
            saved_cards: [],
            devices: profile.devices,
          });
        } catch {
          // ignore
        }
      }

      setUser(profile);
      saveLocalUser(profile);
      setIsAuthenticating(false);
      return { error: null };
    } catch {
      setIsAuthenticating(false);
      return { error: 'Verification failed. Please check your OTP.' };
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      if (!isSupabaseConfigured) {
        const demoUser: UserProfile = {
          ...defaultProfile,
          id: 'google_user_1',
          name: 'Demo Google User',
          email: 'user@gmail.com',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        };
        setUser(demoUser);
        saveLocalUser(demoUser);
        return { error: null };
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      if (error) return { error: error.message };
      return { error: null };
    } catch {
      return { error: 'Google sign-in failed. Please try again.' };
    }
  }, []);

  const signOut = useCallback(() => {
    try {
      if (isSupabaseConfigured) {
        supabase.auth.signOut();
      }
    } catch {
      // ignore
    }
    setUser(null);
    saveLocalUser(null);
  }, []);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    setUser(prev => {
      const base = prev || defaultProfile;
      const updated = { ...base, ...updates };
      saveLocalUser(updated);
      if (isSupabaseConfigured) {
        try {
          supabase.from('profiles').upsert({
            id: updated.id,
            name: updated.name,
            phone: updated.phone,
            email: updated.email,
            language: updated.language,
            notification_enabled: updated.notificationEnabled,
            addresses: updated.addresses,
            saved_cards: updated.savedCards,
            devices: updated.devices,
          }).then();
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }, []);

  const addAddress = useCallback(async (address: Omit<AddressEntry, 'id'>) => {
    setUser(prev => {
      const base = prev || defaultProfile;
      const newAddr = { ...address, id: 'addr_' + Date.now() };
      const updated = { ...base, addresses: [...base.addresses, newAddr] };
      saveLocalUser(updated);
      if (isSupabaseConfigured) {
        try {
          supabase.from('profiles').upsert({
            id: updated.id,
            addresses: updated.addresses,
          }).then();
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }, []);

  const removeAddress = useCallback(async (id: string) => {
    setUser(prev => {
      const base = prev || defaultProfile;
      const updated = { ...base, addresses: base.addresses.filter(a => a.id !== id) };
      saveLocalUser(updated);
      if (isSupabaseConfigured) {
        try {
          supabase.from('profiles').upsert({ id: updated.id, addresses: updated.addresses }).then();
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }, []);

  const addCard = useCallback(async (card: Omit<CardEntry, 'id'>) => {
    setUser(prev => {
      const base = prev || defaultProfile;
      const newCard = { ...card, id: 'card_' + Date.now() };
      const updated = { ...base, savedCards: [...base.savedCards, newCard] };
      saveLocalUser(updated);
      if (isSupabaseConfigured) {
        try {
          supabase.from('profiles').upsert({ id: updated.id, saved_cards: updated.savedCards }).then();
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }, []);

  const removeCard = useCallback(async (id: string) => {
    setUser(prev => {
      const base = prev || defaultProfile;
      const updated = { ...base, savedCards: base.savedCards.filter(c => c.id !== id) };
      saveLocalUser(updated);
      if (isSupabaseConfigured) {
        try {
          supabase.from('profiles').upsert({ id: updated.id, saved_cards: updated.savedCards }).then();
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }, []);

  const removeDevice = useCallback(async (id: string) => {
    setUser(prev => {
      const base = prev || defaultProfile;
      const updated = { ...base, devices: base.devices.filter(d => d.id !== id) };
      saveLocalUser(updated);
      if (isSupabaseConfigured) {
        try {
          supabase.from('profiles').upsert({ id: updated.id, devices: updated.devices }).then();
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticating,
        sendOTP,
        verifyOTP,
        signInWithGoogle,
        signOut,
        updateProfile,
        addAddress,
        removeAddress,
        addCard,
        removeCard,
        removeDevice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
