import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User } from '@kafka-ecommerce/shared-types';

// Mock API calls - replace with actual API calls in production
const mockAdminLogin = async (email: string, password: string): Promise<User> => {
  // Simulate API call
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simple validation for demo
      if (email === 'admin@gmail.com' && password === 'admin2025') {
        resolve({
          id: 'admin-1',
          email,
          name: 'Admin',
          role: 'admin',
          token: `mock-admin-token-${Date.now()}`,
        });
      } else {
        reject(new Error('Invalid credentials'));
      }
    }, 500);
  });
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loginAsAdmin: (email: string, password: string) => Promise<User>;
  logout: () => void;
  initialize: () => void;
  isInitialized: boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isInitialized: false,

      initialize: () => {
        set({ isInitialized: true });
      },

      loginAsAdmin: async (email: string, password: string) => {
        try {
          const user = await mockAdminLogin(email, password);
          set({ user, isAuthenticated: true });
          return user;
        } catch (error) {
          console.error('Admin login failed:', error);
          throw error;
        }
      },

      logout: () => {
        // Clear the auth state
        set({ user: null, isAuthenticated: false });
        // Clear any API tokens from local storage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth-token');
        }
      },
    }),
    {
      name: 'admin-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
