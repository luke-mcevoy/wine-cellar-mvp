import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Field, Muted, Screen, colors } from "../../components/ui";
import { useCellar } from "../../data/cellar-context";

export default function LocationsScreen() {
  const { locations, inCellar, createLocation, updateLocation, removeLocation } = useCellar();
  const [name, setName] = useState("");
  const [renameDraft, setRenameDraft] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = locations.find((location) => location.id === selectedId) ?? locations[0] ?? null;
  const rename = renameDraft ?? selected?.name ?? "";

  async function addLocation() {
    if (!name.trim()) return;
    const created = await createLocation(name.trim(), 0.5, 0.5, 0.5);
    setSelectedId(created.id);
    setName("");
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.pad}>
        <Text style={styles.title}>Locations</Text>
        <Muted>Label fridges and arrange them in the schematic. Auto-detection is out of scope.</Muted>
        <View style={styles.stage}>
          <View style={styles.schematic}>
            <Text style={styles.floor}>Upstairs</Text>
            <Text style={[styles.floor, styles.downstairs]}>Downstairs</Text>
            {locations.map((location) => (
              <Pressable
                key={location.id}
                onPress={() => {
                  setSelectedId(location.id);
                  setRenameDraft(null);
                }}
                style={[
                  styles.fridge,
                  {
                    left: `${8 + location.schematicX * 62}%`,
                    top: `${10 + location.schematicY * 58}%`,
                    transform: [
                      { translateY: (0.5 - location.schematicZ) * 18 },
                      { scale: 0.86 + location.schematicZ * 0.22 },
                    ],
                    backgroundColor: selectedId === location.id ? colors.wine : "#8d4b3a",
                    zIndex: Math.round(location.schematicZ * 10),
                  },
                ]}
              >
                <Text style={styles.fridgeLabel}>{location.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Field label="New location name" value={name} onChangeText={setName} placeholder="fridge two upstairs" />
        <Button label="Add location" onPress={addLocation} />
        {selected ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{selected.name}</Text>
            <Muted>
              {inCellar.filter((bottle) => bottle.locationId === selected.id).length} in-cellar bottles here
            </Muted>
            <Field label="Rename location" value={rename} onChangeText={setRenameDraft} />
            <Button
              label="Save name"
              tone="plain"
              onPress={() => {
                if (!rename.trim()) return;
                void updateLocation({ ...selected, name: rename.trim() });
                setRenameDraft(null);
              }}
            />
            <Button
              label="Nudge right"
              tone="plain"
              onPress={() =>
                updateLocation({
                  ...selected,
                  schematicX: Math.min(0.9, selected.schematicX + 0.08),
                })
              }
            />
            <Button
              label="Move upstairs / downstairs"
              tone="plain"
              onPress={() =>
                updateLocation({
                  ...selected,
                  schematicY: selected.schematicY < 0.5 ? 0.68 : 0.28,
                  schematicZ: selected.schematicZ < 0.5 ? 0.7 : 0.25,
                })
              }
            />
            <Button label="Remove location" tone="danger" onPress={() => removeLocation(selected.id)} />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, gap: 12 },
  title: { fontSize: 28, fontWeight: "700", color: colors.ink },
  stage: { height: 300, justifyContent: "center" },
  schematic: {
    height: 280,
    borderRadius: 18,
    backgroundColor: "#efe3d8",
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
    transform: [{ perspective: 700 }, { rotateX: "18deg" }],
  },
  floor: { position: "absolute", left: 12, top: 12, color: colors.muted, fontWeight: "700" },
  downstairs: { top: 150 },
  fridge: {
    position: "absolute",
    width: 110,
    minHeight: 54,
    borderRadius: 10,
    padding: 8,
    justifyContent: "center",
  },
  fridgeLabel: { color: "#fff", fontSize: 12, fontWeight: "700" },
  card: { gap: 8, backgroundColor: colors.card, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: colors.line },
  cardTitle: { fontWeight: "700", color: colors.ink, fontSize: 16 },
});
