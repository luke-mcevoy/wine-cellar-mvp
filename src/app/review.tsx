import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Chip, Field, Muted, colors } from "../components/ui";
import { useCellar } from "../data/cellar-context";
import type { CaptureMethod, Vintage } from "../types";

export default function ReviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    photoUri?: string;
    producer?: string;
    vintage?: string;
    region?: string;
    wineMix?: string;
    style?: string;
    price?: string;
    confidence?: string;
    captureMethod?: CaptureMethod;
    unreadable?: string;
  }>();
  const { locations, saveDraft } = useCellar();
  const [producer, setProducer] = useState(params.producer ?? "");
  const [vintage, setVintage] = useState(params.vintage ?? "");
  const [region, setRegion] = useState(params.region ?? "");
  const [quantity, setQuantity] = useState("1");
  const [wineMix, setWineMix] = useState(params.wineMix ?? "");
  const [style, setStyle] = useState(params.style ?? "");
  const [price, setPrice] = useState(params.price ?? "");
  const [locationId, setLocationId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const unreadable = params.unreadable === "1";

  const parsedVintage = useMemo<Vintage | null>(() => {
    if (vintage.trim().toUpperCase() === "NV") return "NV";
    const year = Number(vintage);
    return Number.isInteger(year) ? year : null;
  }, [vintage]);

  async function save() {
    if (!producer.trim() || !region.trim() || parsedVintage == null) {
      setError("Producer, vintage, and region are required.");
      return;
    }
    const bottle = await saveDraft({
      producer,
      vintage: parsedVintage,
      region,
      quantity: Math.max(1, Number(quantity) || 1),
      locationId,
      photoUri: params.photoUri ?? null,
      captureMethod: params.captureMethod === "vision" ? "vision" : "manual",
      labelConfidence: params.confidence ? Number(params.confidence) : null,
      wineMix: wineMix.trim() || null,
      style: style.trim() || null,
      estimatedPrice:
        price.trim() && Number.isFinite(Number(price))
          ? { amount: Number(price), currency: "USD" }
          : null,
    });
    router.replace(`/bottle/${bottle.id}`);
  }

  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Text style={styles.title}>{unreadable ? "Label not readable" : "Review bottle"}</Text>
      {unreadable ? (
        <Muted>The vision model could not read this label well enough. Retry capture or type the details.</Muted>
      ) : (
        <Muted>Confirm or correct the extracted fields before saving. Location is chosen from your labeled storage spots.</Muted>
      )}
      {params.confidence ? <Muted>Read confidence: {params.confidence}</Muted> : null}
      <Field label="Producer" value={producer} onChangeText={setProducer} />
      <Field label="Vintage" value={vintage} onChangeText={setVintage} placeholder="2016 or NV" />
      <Field label="Region" value={region} onChangeText={setRegion} />
      <Field label="Quantity" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
      <Field label="Wine mix" value={wineMix} onChangeText={setWineMix} placeholder="Optional, from the label" />
      <Field label="Style" value={style} onChangeText={setStyle} placeholder="Optional, from the label" />
      <Field label="Estimated price (USD)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="Optional" />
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
      <Button label="Save to cellar" onPress={save} />
      <Button label="Back to capture" tone="plain" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, gap: 12, backgroundColor: colors.bg },
  title: { fontSize: 26, fontWeight: "700", color: colors.ink },
  label: { color: colors.muted, fontWeight: "600" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
