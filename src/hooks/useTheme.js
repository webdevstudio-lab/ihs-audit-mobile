import { useThemeStore } from "../store/theme.store";
import { DARK, LIGHT } from "../theme/colors";

export function useTheme() {
  const { theme, toggle, setTheme } = useThemeStore();
  const colors = theme === "dark" ? DARK : LIGHT;
  return { theme, colors, toggle, setTheme, isDark: theme === "dark" };
}
