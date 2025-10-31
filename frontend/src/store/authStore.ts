import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User } from '@/types';

// Mock API calls - replace with actual API calls in production
const mockLogin = async (email: string, password: string): Promise<User> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: `user-${Date.now()}`,
        email,
        name: email.split('@')[0],
        role: 'user',
        token: `mock-token-${Date.now()}`,
      });
    }, 500);
  });
};

const mockAdminLogin = async (email: string, password: string): Promise<User> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: 'admin-1',
        email,
        name: 'Admin',
        role: 'admin',
        token: `mock-admin-token-${Date.now()}`,
      });
    }, 500);
  });
};

const mockRegister = async (email: string, password: string, name: string): Promise<User> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: `user-${Date.now()}`,
        email,
        name,
        role: 'user',
        token: `mock-token-${Date.now()}`,
      });
    }, 500);
  });
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginAsAdmin: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, name: string) => Promise<User>;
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

      login: async (email: string, password: string) => {
        try {
          const user = await mockLogin(email, password);
          set({ user, isAuthenticated: true });
          return user;
        } catch (error) {
          console.error('Login failed:', error);
          throw error;
        }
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

      register: async (email: string, password: string, name: string) => {
        try {
          const user = await mockRegister(email, password, name);
          set({ user, isAuthenticated: true });
          return user;
        } catch (error) {
          console.error('Registration failed:', error);
          throw error;
        }
      },

      logout: () => {
        // Clear the auth state
        set({ user: null, isAuthenticated: false });
        // Clear any API tokens from local storage
        localStorage.removeItem('auth-token');
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
