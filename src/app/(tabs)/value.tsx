import { StubScreen } from "../../components/stub-screen";

export default function ValueScreen() {
  return (
    <StubScreen
      title="Value dashboard"
      summary="Estimated cellar worth, country breakdown, and price fluctuation over time."
      points={[
        "Module: src/modules/value-dashboard",
        "Uses estimatedPrice and timestamped priceHistory records.",
        "Only in-cellar bottles count toward current totals.",
        "Stub dashboard returns zero totals until inventory is persisted.",
      ]}
    />
  );
}
