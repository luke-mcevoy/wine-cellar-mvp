import { StubScreen } from "../../components/stub-screen";

export default function CellarScreen() {
  return (
    <StubScreen
      title="Cellar inventory"
      summary="Active list of in-cellar bottles. Consumed bottles stay in history and leave this view."
      points={[
        "Module: src/modules/inventory",
        "Status: src/modules/bottle-status",
        "Shows producer, vintage, region, quantity, drinking window, drink-or-hold, and location.",
        "Stub repository returns an empty cellar until persistence is wired.",
      ]}
    />
  );
}
