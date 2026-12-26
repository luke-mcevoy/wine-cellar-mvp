import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Card, Muted, Screen, colors } from "../../components/ui";
import { useCellar } from "../../data/cellar-context";
import { valueDashboardService } from "../../modules/value-dashboard";
import type { ValueDashboardModel } from "../../modules/value-dashboard";

export default function ValueScreen() {
  const { bottles } = useCellar();
  const [model, setModel] = useState<ValueDashboardModel | null>(null);

  useEffect(() => {
    valueDashboardService.buildDashboard(bottles).then(setModel);
  }, [bottles]);

  const buckets = useMemo(
    () => [...new Set(model?.fluctuation.map((point) => point.bucket) ?? [])],
    [model],
  );
  const countries = useMemo(
    () => [...new Set(model?.fluctuation.map((point) => point.country) ?? [])],
    [model],
  );
  const maxPoint = Math.max(1, ...(model?.fluctuation.map((point) => point.total.amount) ?? [1]));

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.pad}>
        <Text style={styles.title}>Value</Text>
        <Muted>Estimates only. Only in-cellar bottles count toward current worth.</Muted>
        <Card>
          <Text style={styles.total}>
            {model ? `${model.current.totalEstimatedWorth.currency} ${model.current.totalEstimatedWorth.amount}` : "…"}
          </Text>
          <Muted>
            {model?.current.pricedBottleCount ?? 0} priced bottles · {model?.current.unpricedBottleCount ?? 0} unpriced
          </Muted>
        </Card>
        <Card>
          <Text style={styles.cardTitle}>By country</Text>
          {model?.current.byCountry.map((row) => (
            <View key={row.country} style={styles.countryRow}>
              <Text style={styles.country}>{row.country}</Text>
              <Text style={styles.countryValue}>
                {row.total.currency} {row.total.amount} · {row.bottleCount}
              </Text>
            </View>
          ))}
        </Card>
        <Card>
          <Text style={styles.cardTitle}>Fluctuation by country</Text>
          {buckets.length === 0 ? <Muted>No price history yet.</Muted> : null}
          {buckets.map((bucket) => (
            <View key={bucket} style={styles.bucket}>
              <Muted>{bucket}</Muted>
              {countries.map((country) => {
                const point = model?.fluctuation.find((item) => item.bucket === bucket && item.country === country);
                const width = `${Math.round(((point?.total.amount ?? 0) / maxPoint) * 100)}%`;
                return (
                  <View key={`${bucket}-${country}`} style={styles.barRow}>
                    <Text style={styles.barLabel}>{country}</Text>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width }]} />
                    </View>
                    <Text style={styles.barValue}>{point ? point.total.amount : 0}</Text>
                  </View>
                );
              })}
            </View>
          ))}
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, gap: 12 },
  title: { fontSize: 28, fontWeight: "700", color: colors.ink },
  total: { fontSize: 32, fontWeight: "700", color: colors.wine },
  cardTitle: { fontWeight: "700", color: colors.ink, fontSize: 16 },
  countryRow: { flexDirection: "row", justifyContent: "space-between" },
  country: { color: colors.ink, fontWeight: "600" },
  countryValue: { color: colors.muted },
  bucket: { gap: 6, marginTop: 8 },
  barRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  barLabel: { width: 88, color: colors.ink, fontSize: 12 },
  barTrack: { flex: 1, height: 10, backgroundColor: "#efe3d8", borderRadius: 99, overflow: "hidden" },
  barFill: { height: 10, backgroundColor: colors.wine },
  barValue: { width: 48, textAlign: "right", color: colors.muted, fontSize: 12 },
});
