import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { Badge, Button, Chip, Field, Muted, colors } from "../../components/ui";
import { useCellar } from "../../data/cellar-context";
import { createId, currentYear, nowIso } from "../../data/ids";
import { pairingsFor } from "../../modules/sommelier/rules";
import { deriveWindowStatus, type Bottle, type Vintage } from "../../types";

export default function BottleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bottles } = useCellar();
  const bottle = bottles.find((item) => item.id === id);

  if (!bottle) {
    return (
      <View style={styles.pad}>
        <Muted>Bottle not found.</Muted>
      </View>
    );
  }

  return <BottleEditor key={`${bottle.id}-${bottle.updatedAt}`} bottle={bottle} />;
}

function BottleEditor({ bottle }: { bottle: Bottle }) {
  const router = useRouter();
  const { locations, locationName, consumeBottle, updateBottle, refreshPrice } = useCellar();
  const [producer, setProducer] = useState(bottle.producer);
  const [vintage, setVintage] = useState(String(bottle.vintage));
  const [region, setRegion] = useState(bottle.region);
  const [quantity, setQuantity] = useState(String(bottle.quantity));
  const [locationId, setLocationId] = useState<string | null>(bottle.locationId);
  const [wineMix, setWineMix] = useState(bottle.wineProfile.wineMix ?? "");
  const [style, setStyle] = useState(bottle.wineProfile.style ?? "");
  const [vintageQuality, setVintageQuality] = useState(bottle.wineProfile.vintageQuality ?? "");
  const [criticRating, setCriticRating] = useState(bottle.wineProfile.criticRating ?? "");
  const [price, setPrice] = useState(
    bottle.wineProfile.estimatedPrice ? String(bottle.wineProfile.estimatedPrice.amount) : "",
  );
  const [drinkFromYear, setDrinkFromYear] = useState(
    bottle.drinkFromYear == null ? "" : String(bottle.drinkFromYear),
  );
  const [drinkToYear, setDrinkToYear] = useState(bottle.drinkToYear == null ? "" : String(bottle.drinkToYear));
  const [error, setError] = useState<string | null>(null);

  const windowStatus = useMemo(
    () => deriveWindowStatus(bottle.drinkFromYear, bottle.drinkToYear, currentYear()),
    [bottle],
  );

  async function saveEdits() {
    const parsedVintage: Vintage | null =
      vintage.trim().toUpperCase() === "NV" ? "NV" : Number.isInteger(Number(vintage)) ? Number(vintage) : null;
    if (!producer.trim() || !region.trim() || parsedVintage == null) {
      setError("Producer, vintage, and region are required.");
      return;
    }

    const nextPrice = price.trim() && Number.isFinite(Number(price)) ? Number(price) : null;
    const previousPrice = bottle.wineProfile.estimatedPrice?.amount ?? null;
    const priceChanged = nextPrice !== previousPrice;
    const fromYear = drinkFromYear.trim() ? Number(drinkFromYear) : null;
    const toYear = drinkToYear.trim() ? Number(drinkToYear) : null;
    const windowChanged = fromYear !== bottle.drinkFromYear || toYear !== bottle.drinkToYear;

    await updateBottle({
      ...bottle,
      producer: producer.trim(),
      vintage: parsedVintage,
      region: region.trim(),
      quantity: Math.max(1, Number(quantity) || 1),
      locationId,
      drinkFromYear: fromYear,
      drinkToYear: toYear,
      windowSource: windowChanged ? "manual" : bottle.windowSource,
      wineProfile: {
        ...bottle.wineProfile,
        wineMix: wineMix.trim() || null,
        style: style.trim() || null,
        vintageQuality: vintageQuality.trim() || null,
        criticRating: criticRating.trim() || null,
        estimatedPrice: nextPrice == null ? null : { amount: nextPrice, currency: "USD" },
        drinkFromYear: fromYear,
        drinkToYear: toYear,
        windowSource: windowChanged ? "manual" : bottle.wineProfile.windowSource,
        priceHistory:
          priceChanged && nextPrice != null
            ? [
                ...bottle.wineProfile.priceHistory,
                {
                  id: createId("ph"),
                  bottleId: bottle.id,
                  amount: nextPrice,
                  currency: "USD",
                  recordedAt: nowIso(),
                  source: "manual",
                },
              ]
            : bottle.wineProfile.priceHistory,
        profileSources: {
          ...bottle.wineProfile.profileSources,
          wineMix: wineMix.trim() ? "manual" : bottle.wineProfile.profileSources.wineMix,
          style: style.trim() ? "manual" : bottle.wineProfile.profileSources.style,
          vintageQuality: vintageQuality.trim() ? "manual" : bottle.wineProfile.profileSources.vintageQuality,
          criticRating: criticRating.trim() ? "manual" : bottle.wineProfile.profileSources.criticRating,
          estimatedPrice: priceChanged ? "manual" : bottle.wineProfile.profileSources.estimatedPrice,
          drinkFromYear: windowChanged ? "manual" : bottle.wineProfile.profileSources.drinkFromYear,
          drinkToYear: windowChanged ? "manual" : bottle.wineProfile.profileSources.drinkToYear,
        },
      },
    });
    setError(null);
  }

  return (
    <ScrollView contentContainerStyle={styles.pad}>
      {bottle.photoUri ? <Image source={{ uri: bottle.photoUri }} style={styles.photo} /> : null}
      <View style={styles.row}>
        <Text style={styles.title}>{bottle.producer}</Text>
        <Badge
          label={bottle.wineProfile.drinkOrHold === "hold" ? "Hold" : bottle.wineProfile.drinkOrHold === "drink_now" ? "Drink now" : "Unknown"}
          tone={bottle.wineProfile.drinkOrHold === "hold" ? "hold" : bottle.wineProfile.drinkOrHold === "drink_now" ? "ready" : "muted"}
        />
      </View>
      <Muted>
        {bottle.vintage} · {bottle.region} · {bottle.country ?? "Unknown country"}
      </Muted>
      <Muted>
        Status: {bottle.status === "in_cellar" ? "In cellar" : "Consumed"} · Window: {windowStatus.replace("_", " ")}
      </Muted>
      <Muted>{bottle.wineProfile.drinkOrHoldRationale ?? "No drink-or-hold rationale yet."}</Muted>
      <Muted>Location: {locationName(bottle.locationId) ?? "Unassigned"}</Muted>
      <Muted>
        Serve {bottle.wineProfile.servingTemperature ?? "unknown"} · Decant{" "}
        {bottle.wineProfile.decantingMinutes == null
          ? "unknown"
          : bottle.wineProfile.decantingMinutes === 0
            ? "none"
            : `${bottle.wineProfile.decantingMinutes} min`}
      </Muted>
      <Muted>Pairings: {bottle.wineProfile.foodPairings.join(", ") || "None yet"}</Muted>
      <Muted>Meal ideas: {pairingsFor(bottle).mealIdeas.join(", ")}</Muted>
      <Muted>
        Price history:{" "}
        {bottle.wineProfile.priceHistory.length === 0
          ? "none"
          : bottle.wineProfile.priceHistory
              .map((record) => `${record.recordedAt.slice(0, 10)} ${record.currency} ${record.amount}`)
              .join(" · ")}
      </Muted>

      {bottle.status === "in_cellar" ? (
        <>
          <Field label="Producer" value={producer} onChangeText={setProducer} />
          <Field label="Vintage" value={vintage} onChangeText={setVintage} />
          <Field label="Region" value={region} onChangeText={setRegion} />
          <Field label="Quantity" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
          <Field label="Wine mix" value={wineMix} onChangeText={setWineMix} />
          <Field label="Style" value={style} onChangeText={setStyle} />
          <Field label="Vintage quality" value={vintageQuality} onChangeText={setVintageQuality} />
          <Field label="Critic rating" value={criticRating} onChangeText={setCriticRating} />
          <Field label="Estimated price (USD)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
          <Field label="Drink from year" value={drinkFromYear} onChangeText={setDrinkFromYear} keyboardType="number-pad" />
          <Field label="Drink to year" value={drinkToYear} onChangeText={setDrinkToYear} keyboardType="number-pad" />
          <Text style={styles.label}>Location</Text>
          <View style={styles.row}>
            <Chip label="Unassigned" active={!locationId} onPress={() => setLocationId(null)} />
            {locations.map((location) => (
              <Chip
                key={location.id}
                label={location.name}
                active={locationId === location.id}
                onPress={() => setLocationId(location.id)}
              />
            ))}
          </View>
          {error ? <Muted>{error}</Muted> : null}
          <Button label="Save edits" tone="plain" onPress={saveEdits} />
          <Button label="Refresh price estimate" tone="plain" onPress={() => refreshPrice(bottle.id)} />
          <Button
            label="Drink / remove one"
            tone="danger"
            onPress={async () => {
              const next = await consumeBottle(bottle.id, 1);
              if (next?.status === "consumed") router.replace("/history");
            }}
          />
        </>
      ) : (
        <Muted>This bottle left the active cellar. Its full profile history is retained here.</Muted>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, gap: 10, backgroundColor: colors.bg },
  title: { fontSize: 24, fontWeight: "700", color: colors.ink, flex: 1 },
  photo: { width: "100%", height: 220, borderRadius: 16, backgroundColor: "#3b1d1d" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  label: { color: colors.muted, fontWeight: "600" },
});
