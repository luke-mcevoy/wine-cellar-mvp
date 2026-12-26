import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { CellarProvider } from "../data/cellar-context";

export default function RootLayout() {
  return (
    <CellarProvider>
      <Stack screenOptions={{ headerStyle: { backgroundColor: "#f7f1ea" }, headerTintColor: "#2b1a16" }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="bottle/[id]" options={{ title: "Bottle" }} />
        <Stack.Screen name="review" options={{ title: "Review bottle" }} />
        <Stack.Screen name="history" options={{ title: "Consumed history" }} />
      </Stack>
      <StatusBar style="dark" />
    </CellarProvider>
  );
}
