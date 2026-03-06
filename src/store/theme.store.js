import { create } from "zustand";

export const useThemeStore = create((set) => ({
  theme: "dark",
  toggle: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
  setTheme: (t) => set({ theme: t }),
}));
