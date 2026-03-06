import { Redirect } from "expo-router";
import { useAuthStore } from "../src/store/auth.store";

export default function Index() {
  const { token } = useAuthStore();
  return <Redirect href={token ? "/(app)/home" : "/(auth)/login"} />;
}
