import { StubScreen } from "../../components/stub-screen";

export default function LocationsScreen() {
  return (
    <StubScreen
      title="Locations"
      summary="Human-labeled storage spots arranged in a 3D schematic. No auto-detection in MVP."
      points={[
        "Module: src/modules/location-tracking",
        "User names locations such as fridge one upstairs or fridge four downstairs.",
        "Each bottle stores a locationId reference.",
        "The 3D schematic and location picker are stubs for structure review.",
      ]}
    />
  );
}
