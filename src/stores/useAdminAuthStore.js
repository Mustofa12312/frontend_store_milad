import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAdminAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,

      setAuth: (token, user) => set({ token, user }),
      clearAuth: () => set({ token: null, user: null }),

      isAuthenticated: () => Boolean(get().token && get().user),

      isSuperAdmin: () => get().user?.role === 'super_admin',

      hasRole: (roles = []) => {
        const user = get().user;
        if (!user) return false;
        if (user.role === 'super_admin') return true;
        if (roles.length === 0) return true;
        return roles.includes(user.role);
      },
    }),
    {
      name: 'panyeppen-admin-auth',
    }
  )
);
