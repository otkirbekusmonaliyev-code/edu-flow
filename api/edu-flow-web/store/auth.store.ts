// edu-flow-web/store/auth.store.ts
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  role: string;
  isActive: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  initialized: boolean;
  setLoading: (loading: boolean) => void;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  getToken: () => string | null;
  login: (phone: string, password: string) => Promise<{ user: User; token: string }>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  initialize: () => void;
  checkAuth: () => Promise<boolean>;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: true,
      isAuthenticated: false,
      initialized: false,

      setLoading: (loading: boolean) => {
        console.log('🔄 setLoading:', loading);
        set({ loading });
      },

      setUser: (user: User | null) => {
        console.log('👤 setUser:', user);
        if (user) {
          set({ 
            user, 
            isAuthenticated: true, 
            loading: false 
          });
        } else {
          set({ 
            user: null, 
            isAuthenticated: false, 
            loading: false 
          });
        }
      },

      setToken: (token: string | null) => {
        console.log('🔑 setToken:', token ? '✅ Bor' : '❌ Yo\'q');
        if (token) {
          try {
            localStorage.setItem('accessToken', token);
            console.log('✅ Token saved to localStorage');
          } catch (error) {
            console.error('❌ Failed to save token:', error);
          }
          set({ token });
        } else {
          try {
            localStorage.removeItem('accessToken');
          } catch (error) {
            console.error('❌ Failed to remove token:', error);
          }
          set({ token: null });
        }
      },

      getToken: () => {
        try {
          const { token } = get();
          if (token) return token;
          const stored = localStorage.getItem('accessToken');
          if (stored) {
            set({ token: stored });
            return stored;
          }
          return null;
        } catch (error) {
          console.error('❌ getToken error:', error);
          return null;
        }
      },

      initialize: () => {
        try {
          const stored = localStorage.getItem('accessToken');
          console.log('🔐 initialize() - stored token:', stored ? '✅ Bor' : '❌ Yo\'q');
          
          if (stored) {
            set({ 
              token: stored, 
              isAuthenticated: true,
              initialized: true
            });
            get().fetchUser();
          } else {
            set({ 
              loading: false,
              initialized: true 
            });
          }
        } catch (error) {
          console.error('❌ Initialize error:', error);
          set({ 
            loading: false,
            initialized: true 
          });
        }
      },

      checkAuth: async () => {
        try {
          const token = get().getToken();
          console.log('🔐 checkAuth() - token:', token ? '✅ Bor' : '❌ Yo\'q');
          
          if (!token) {
            set({ isAuthenticated: false, user: null, loading: false });
            return false;
          }

          if (!get().user) {
            await get().fetchUser();
          }

          const user = get().user;
          if (user) {
            set({ isAuthenticated: true, loading: false });
            return true;
          }

          set({ isAuthenticated: false, loading: false });
          return false;
        } catch (error) {
          console.error('❌ checkAuth error:', error);
          set({ isAuthenticated: false, loading: false });
          return false;
        }
      },

      login: async (phone: string, password: string) => {
        set({ loading: true });
        try {
          console.log('📝 Login attempt:', { phone });
          console.log('📡 API_URL:', API_URL);
          
          const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone, password }),
          });

          console.log('📡 Response status:', res.status);

          if (!res.ok) {
            let errorMessage = 'Login failed';
            try {
              const errorData = await res.json();
              errorMessage = errorData?.message || errorData?.error || errorMessage;
            } catch (e) {
              errorMessage = `HTTP ${res.status}`;
            }
            throw new Error(errorMessage);
          }

          const data = await res.json();
          console.log('📦 Login response FULL:', JSON.stringify(data, null, 2));

          // ✅ TO'G'RI PARSE - backenddan data ichida keladi
          // Javob: { data: { accessToken, token, user }, success: true }
          const responseData = data.data || data;
          
          const token = responseData.accessToken || responseData.token || responseData.access_token;
          const user = responseData.user || responseData.data || responseData;

          console.log('🔑 Extracted token:', token ? '✅ Bor' : '❌ Yo\'q');
          console.log('👤 Extracted user:', user ? '✅ Bor' : '❌ Yo\'q');

          if (token) {
            try {
              localStorage.setItem('accessToken', token);
              console.log('✅ Token saved to localStorage');
            } catch (error) {
              console.error('❌ Failed to save token:', error);
            }
          } else {
            console.warn('⚠️ No token in response! Backend response:', data);
            throw new Error('Token not found in response');
          }

          if (user) {
            console.log('✅ User data:', user);
          }

          set({
            user,
            token: token || null,
            isAuthenticated: true,
            loading: false,
          });

          console.log('✅ Login successful');
          return { user, token };
        } catch (error: any) {
          console.error('❌ Login error:', error);
          set({ loading: false });
          throw error;
        }
      },

      fetchUser: async () => {
        const token = get().getToken();
        if (!token) {
          console.log('🔒 No token to fetch user');
          set({ loading: false });
          return;
        }

        try {
          console.log('📡 Fetching user data...');
          const res = await fetch(`${API_URL}/auth/me`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          console.log('📡 Fetch user response status:', res.status);

          if (res.ok) {
            const data = await res.json();
            const userData = data.data || data;
            console.log('✅ User data fetched:', userData);
            set({ 
              user: userData, 
              isAuthenticated: true, 
              loading: false 
            });
          } else {
            console.error('❌ Failed to fetch user:', res.status);
            if (res.status === 401) {
              localStorage.removeItem('accessToken');
              set({ 
                user: null, 
                isAuthenticated: false, 
                loading: false 
              });
            }
            set({ loading: false });
          }
        } catch (error) {
          console.error('❌ Error fetching user:', error);
          set({ loading: false });
        }
      },

      logout: () => {
        console.log('🚪 Logging out...');
        try {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('auth-storage');
        } catch (error) {
          console.error('❌ Logout error:', error);
        }
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false,
        });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);