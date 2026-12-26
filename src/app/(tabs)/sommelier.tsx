import { StubScreen } from "../../components/stub-screen";

export default function SommelierScreen() {
  return (
    <StubScreen
      title="Sommelier"
      summary="Serving guidance, pairings, meal ideas, and drink-or-hold recommendations."
      points={[
        "Module: src/modules/sommelier",
        "Serving temperature and decanting time are generated here, not read from the label.",
        "Food pairings are a core sommelier output.",
        "Drink now or Hold includes a short rationale tied to the drinking window and vintage.",
      ]}
    />
  );
}
