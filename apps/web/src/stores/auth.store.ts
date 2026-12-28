import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  _id: string;
  email: string;
  role: 'owner' | 'admin';
}

interface AuthState {
  token: string | null;
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  getToken: () => string | null;
  getUser: () => User | null;
  getRole: () => 'owner' | 'admin' | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,

      login: (token, user) => set({ token, user }),

      logout: () => set({ token: null, user: null }),

      getToken: () => get().token,
      getUser: () => get().user,
      getRole: () => get().user?.role || null,
    }),
    {
      name: 'la25-auth',
    }
  )
);
