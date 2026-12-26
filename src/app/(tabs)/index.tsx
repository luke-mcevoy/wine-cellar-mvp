import { Link, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Badge, Button, Chip, Field, Muted, Screen, colors } from "../../components/ui";
import { useCellar } from "../../data/cellar-context";
import { filterInventory } from "../../modules/inventory";
import type { DrinkOrHold, WindowStatus } from "../../types";

export default function CellarScreen() {
  const router = useRouter();
  const { ready, inCellar, locations, consumed } = useCellar();
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState<string | undefined>();
  const [drinkOrHold, setDrinkOrHold] = useState<DrinkOrHold | undefined>();
  const [windowStatus, setWindowStatus] = useState<WindowStatus | undefined>();

  const countries = useMemo(
    () => [...new Set(inCellar.map((bottle) => bottle.country ?? "Others"))],
    [inCellar],
  );

  const items = useMemo(
    () => filterInventory(inCellar, locations, { query, country, drinkOrHold, windowStatus }),
    [inCellar, locations, query, country, drinkOrHold, windowStatus],
  );

  if (!ready) {
    return (
      <Screen>
        <View style={styles.pad}>
          <Muted>Loading cellar…</Muted>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.pad}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Cellar</Text>
            <Muted>
              {inCellar.length} in cellar · {consumed.length} consumed
            </Muted>
            <Field label="Search" value={query} onChangeText={setQuery} placeholder="Producer, region, vintage" />
            <View style={styles.row}>
              <Chip label="All countries" active={!country} onPress={() => setCountry(undefined)} />
              {countries.map((item) => (
                <Chip key={item} label={item} active={country === item} onPress={() => setCountry(item)} />
              ))}
            </View>
            <View style={styles.row}>
              <Chip label="Any status" active={!drinkOrHold} onPress={() => setDrinkOrHold(undefined)} />
              <Chip label="Drink now" active={drinkOrHold === "drink_now"} onPress={() => setDrinkOrHold("drink_now")} />
              <Chip label="Hold" active={drinkOrHold === "hold"} onPress={() => setDrinkOrHold("hold")} />
            </View>
            <View style={styles.row}>
              <Chip label="Any window" active={!windowStatus} onPress={() => setWindowStatus(undefined)} />
              <Chip label="Ready" active={windowStatus === "ready"} onPress={() => setWindowStatus("ready")} />
              <Chip label="Hold window" active={windowStatus === "hold"} onPress={() => setWindowStatus("hold")} />
              <Chip label="Past peak" active={windowStatus === "past_peak"} onPress={() => setWindowStatus("past_peak")} />
            </View>
            <View style={styles.row}>
              <Button label="Add manually" tone="plain" onPress={() => router.push("/review")} />
              <Button label="Consumed history" tone="plain" onPress={() => router.push("/history")} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{inCellar.length === 0 ? "No bottles in the cellar" : "No bottles match"}</Text>
            <Muted>Capture a bottle or add one by hand. Only in-cellar bottles appear here.</Muted>
            <Button label="Capture a bottle" onPress={() => router.push("/capture")} />
            <Button label="Add manually" tone="plain" onPress={() => router.push("/review")} />
          </View>
        }
        renderItem={({ item }) => (
          <Link href={`/bottle/${item.id}`} asChild>
            <Pressable style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.producer}>{item.producer}</Text>
                <Badge
                  label={item.wineProfile.drinkOrHold === "hold" ? "Hold" : item.wineProfile.drinkOrHold === "drink_now" ? "Drink now" : "Unknown"}
                  tone={item.wineProfile.drinkOrHold === "hold" ? "hold" : item.wineProfile.drinkOrHold === "drink_now" ? "ready" : "muted"}
                />
              </View>
              <Muted>
                {item.vintage} · {item.region} · {item.country ?? "Unknown country"} · qty {item.quantity}
              </Muted>
              <Muted>
                Window {item.windowStatus.replace("_", " ")} · {item.locationName ?? "No location"}
              </Muted>
            </Pressable>
          </Link>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 8 },
  title: { fontSize: 28, fontWeight: "700", color: colors.ink },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 6,
    marginBottom: 10,
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", gap: 8, alignItems: "center" },
  producer: { fontSize: 17, fontWeight: "700", color: colors.ink, flex: 1 },
  empty: { paddingVertical: 24, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: colors.ink },
});
