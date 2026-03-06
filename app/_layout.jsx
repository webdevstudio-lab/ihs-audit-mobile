import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import {
  useFonts,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import * as SplashScreen from "expo-splash-screen";
import { useAuthStore } from "../src/store/auth.store";
import { useThemeStore } from "../src/store/theme.store";

SplashScreen.preventAutoHideAsync().catch(() => {});

const qc = new QueryClient();

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const { loadAuth } = useAuthStore();
  const { theme } = useThemeStore();

  const [fontsLoaded, fontError] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  useEffect(() => {
    async function bootstrap() {
      try {
        await loadAuth();
      } catch (e) {
        console.warn("loadAuth error:", e);
      } finally {
        setReady(true);
        try {
          await SplashScreen.hideAsync();
        } catch (e) {}
      }
    }

    // Lance dès que les fonts sont chargées OU qu'il y a une erreur de font
    if (fontsLoaded || fontError) {
      bootstrap();
    }
  }, [fontsLoaded, fontError]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={qc}>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  );
}
