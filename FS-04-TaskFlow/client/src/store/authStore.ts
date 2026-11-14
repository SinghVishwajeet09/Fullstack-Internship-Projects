import { create } from 'zustand';
import { User, Tenant } from '../types';

interface AuthState {
  user: User | null;
  tenant: Tenant | null;
  role: string | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, tenant: Tenant, role: string, accessToken: string) => void;
  setAccessToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  tenant: null,
  role: null,
  accessToken: null,
  isAuthenticated: false,

  setAuth: (user, tenant, role, accessToken) =>
    set({ user, tenant, role, accessToken, isAuthenticated: true }),

  setAccessToken: (accessToken) => set({ accessToken }),

  logout: () =>
    set({
      user: null,
      tenant: null,
      role: null,
      accessToken: null,
      isAuthenticated: false,
    }),
}));

