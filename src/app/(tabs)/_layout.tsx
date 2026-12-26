import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#f7f1ea" },
        headerTintColor: "#2b1a16",
        tabBarActiveTintColor: "#7a2e2e",
        tabBarInactiveTintColor: "#8a756c",
        tabBarStyle: { backgroundColor: "#fffaf6" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Cellar" }} />
      <Tabs.Screen name="capture" options={{ title: "Capture" }} />
      <Tabs.Screen name="sommelier" options={{ title: "Sommelier" }} />
      <Tabs.Screen name="value" options={{ title: "Value" }} />
      <Tabs.Screen name="locations" options={{ title: "Locations" }} />
    </Tabs>
  );
}
