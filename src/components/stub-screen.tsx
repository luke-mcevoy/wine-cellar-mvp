import { ScrollView, StyleSheet, Text, View } from "react-native";

type StubScreenProps = {
  title: string;
  summary: string;
  points: string[];
};

export function StubScreen({ title, summary, points }: StubScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.kicker}>Scaffold only</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.summary}>{summary}</Text>
      <View style={styles.card}>
        {points.map((point) => (
          <Text key={point} style={styles.point}>
            {point}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 12,
    backgroundColor: "#f7f1ea",
    flexGrow: 1,
  },
  kicker: {
    color: "#7a2e2e",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    color: "#2b1a16",
    fontSize: 28,
    fontWeight: "700",
  },
  summary: {
    color: "#5c4a43",
    fontSize: 16,
    lineHeight: 24,
  },
  card: {
    marginTop: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#fffaf6",
    gap: 10,
  },
  point: {
    color: "#2b1a16",
    fontSize: 15,
    lineHeight: 22,
  },
});
