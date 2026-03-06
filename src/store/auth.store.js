import { create } from "zustand";
import * as SecureStore from "expo-secure-store";

export const useAuthStore = create((set) => ({
  technician: null,
  token: null,

  setAuth: async ({ technician, token }) => {
    await SecureStore.setItemAsync("token", token);
    await SecureStore.setItemAsync("technician", JSON.stringify(technician));
    set({ technician, token });
  },

  loadAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync("token");
      const techStr = await SecureStore.getItemAsync("technician");
      const technician = techStr ? JSON.parse(techStr) : null;
      if (token && technician) set({ token, technician });
      return !!token;
    } catch {
      return false;
    }
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("technician");
    set({ technician: null, token: null });
  },
}));
