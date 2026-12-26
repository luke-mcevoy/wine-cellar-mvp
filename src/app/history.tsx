import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { Muted, colors } from "../components/ui";
import { useCellar } from "../data/cellar-context";

export default function HistoryScreen() {
  const { consumed } = useCellar();
  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Text style={styles.title}>Consumed history</Text>
      <Muted>These bottles left the active cellar. Profile, price history, and notes are kept.</Muted>
      {consumed.length === 0 ? <Muted>No consumed bottles yet.</Muted> : null}
      {consumed.map((bottle) => (
        <Link key={bottle.id} href={`/bottle/${bottle.id}`} asChild>
          <Pressable style={styles.card}>
            <Text style={styles.name}>
              {bottle.producer} {bottle.vintage}
            </Text>
            <Muted>
              {bottle.region} · consumed · {bottle.wineProfile.foodPairings[0] ?? "No pairing saved"}
            </Muted>
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, gap: 10, backgroundColor: colors.bg },
  title: { fontSize: 26, fontWeight: "700", color: colors.ink },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 4,
  },
  name: { fontWeight: "700", color: colors.ink, fontSize: 16 },
});
