import { create } from 'zustand';
import { authAPI } from '../services/api';

// Create the global auth store
const useAuthStore = create((set) => ({
  // Initial state
  user: null,
  token: localStorage.getItem('token') || null,
  isLoading: false,
  isAuthenticated: false,

  // LOGIN action
  login: async (credentials) => {
    set({ isLoading: true });
    try {
      const { data } = await authAPI.login(credentials);

      // Save token to localStorage so it persists on refresh
      localStorage.setItem('token', data.token);

      // Update state
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });

      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, message: error.response?.data?.message };
    }
  },

  // REGISTER action
  register: async (userData) => {
    set({ isLoading: true });
    try {
      const { data } = await authAPI.register(userData);
      localStorage.setItem('token', data.token);
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, message: error.response?.data?.message };
    }
  },

  // LOGOUT action
  logout: () => {
    // Remove token from storage
    localStorage.removeItem('token');
    // Clear state
    set({ user: null, token: null, isAuthenticated: false });
  },

  // CHECK AUTH on app load
  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const { data } = await authAPI.getMe();
      set({ user: data.user, token, isAuthenticated: true });
    } catch {
      // Token expired or invalid — clear it
      localStorage.removeItem('token');
      set({ user: null, token: null, isAuthenticated: false });
    }
  },

  // Update user info in store after profile edits, without a full re-fetch
  updateUser: (updatedUser) => {
    set((state) => ({ user: { ...state.user, ...updatedUser } }));
  },
}));

export default useAuthStore;
