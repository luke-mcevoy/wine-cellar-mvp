import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Card, Field, Muted, Screen, colors } from "../../components/ui";
import { useCellar } from "../../data/cellar-context";
import { sommelierService } from "../../modules/sommelier";
import { pairingsFor } from "../../modules/sommelier/rules";
import type { MealBottleSuggestion } from "../../modules/sommelier";

export default function SommelierScreen() {
  const router = useRouter();
  const { inCellar } = useCellar();
  const [meal, setMeal] = useState("");
  const [suggestions, setSuggestions] = useState<MealBottleSuggestion[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(inCellar[0]?.id ?? null);
  const selected = inCellar.find((bottle) => bottle.id === selectedId) ?? inCellar[0];

  async function askMeal() {
    const next = await sommelierService.bottlesForMeal(meal, inCellar);
    setSuggestions(next);
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.pad}>
        <Text style={styles.title}>Sommelier</Text>
        <Muted>Serving temperature, decanting, pairings, and drink-or-hold come from the wine profile, not the label.</Muted>
        {inCellar.length === 0 ? (
          <Muted>The cellar is empty, so there are no bottles to recommend.</Muted>
        ) : (
          <>
            <View style={styles.row}>
              {inCellar.map((bottle) => (
                <Pressable key={bottle.id} onPress={() => setSelectedId(bottle.id)} style={styles.pick}>
                  <Text style={styles.pickLabel}>
                    {bottle.producer} {bottle.vintage}
                  </Text>
                </Pressable>
              ))}
            </View>
            {selected ? (
              <Card>
                <Text style={styles.cardTitle}>
                  {selected.producer} {selected.vintage}
                </Text>
                <Muted>{selected.wineProfile.drinkOrHoldRationale}</Muted>
                <Muted>Serve at {selected.wineProfile.servingTemperature}</Muted>
                <Muted>
                  Decant:{" "}
                  {selected.wineProfile.decantingMinutes === 0
                    ? "none"
                    : `${selected.wineProfile.decantingMinutes} minutes`}
                </Muted>
                <Muted>Pairings: {selected.wineProfile.foodPairings.join(", ")}</Muted>
                <Muted>Meal ideas: {pairingsFor(selected).mealIdeas.join(", ")}</Muted>
                <Button label="Open bottle" tone="plain" onPress={() => router.push(`/bottle/${selected.id}`)} />
              </Card>
            ) : null}
            <Field label="What are you cooking?" value={meal} onChangeText={setMeal} placeholder="roast chicken" />
            <Button label="Suggest a bottle" onPress={askMeal} />
            {suggestions.map((item) => (
              <Card key={item.bottle.id}>
                <Text style={styles.cardTitle}>
                  {item.bottle.producer} {item.bottle.vintage}
                </Text>
                <Muted>{item.reason}</Muted>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, gap: 12 },
  title: { fontSize: 28, fontWeight: "700", color: colors.ink },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pick: { backgroundColor: colors.card, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: colors.line },
  pickLabel: { color: colors.ink },
  cardTitle: { fontWeight: "700", color: colors.ink, fontSize: 16 },
});
