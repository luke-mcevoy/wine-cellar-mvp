import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

export const colors = {
  bg: "#f7f1ea",
  card: "#fffaf6",
  ink: "#2b1a16",
  muted: "#6d5a52",
  wine: "#7a2e2e",
  line: "#e4d5c8",
  ready: "#2f6b4f",
  hold: "#8a5a12",
};

export function Screen({ children }: { children: ReactNode }) {
  return <View style={styles.screen}>{children}</View>;
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  disabled,
  tone = "wine",
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: "wine" | "plain" | "danger";
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        tone === "plain" && styles.buttonPlain,
        tone === "danger" && styles.buttonDanger,
        disabled && styles.buttonDisabled,
      ]}
    >
      <Text style={[styles.buttonLabel, tone === "plain" && styles.buttonPlainLabel]}>{label}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  ...props
}: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor="#9a877c" style={styles.input} {...props} />
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{label}</Text>
    </Pressable>
  );
}

export function Badge({
  label,
  tone = "wine",
}: {
  label: string;
  tone?: "wine" | "ready" | "hold" | "muted";
}) {
  return (
    <View
      style={[
        styles.badge,
        tone === "ready" && styles.badgeReady,
        tone === "hold" && styles.badgeHold,
        tone === "muted" && styles.badgeMuted,
      ]}
    >
      <Text style={styles.badgeLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 8,
  },
  title: { fontSize: 26, fontWeight: "700", color: colors.ink },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  button: {
    backgroundColor: colors.wine,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  buttonPlain: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  buttonDanger: { backgroundColor: "#8d2f2f" },
  buttonDisabled: { opacity: 0.45 },
  buttonLabel: { color: "#fff", fontWeight: "700" },
  buttonPlainLabel: { color: colors.ink },
  field: { gap: 6 },
  fieldLabel: { color: colors.muted, fontSize: 13, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.ink,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.card,
  },
  chipActive: { backgroundColor: colors.wine, borderColor: colors.wine },
  chipLabel: { color: colors.ink, fontSize: 13 },
  chipLabelActive: { color: "#fff" },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: colors.wine,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeReady: { backgroundColor: colors.ready },
  badgeHold: { backgroundColor: colors.hold },
  badgeMuted: { backgroundColor: "#8a756c" },
  badgeLabel: { color: "#fff", fontSize: 12, fontWeight: "700" },
});
