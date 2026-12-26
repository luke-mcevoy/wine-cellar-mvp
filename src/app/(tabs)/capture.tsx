import { StubScreen } from "../../components/stub-screen";

export default function CaptureScreen() {
  return (
    <StubScreen
      title="Capture"
      summary="Photograph a vertical bottle, read the label, or fall back to manual entry."
      points={[
        "Module: src/modules/capture — OpenCV orientation gate, not implemented yet.",
        "Module: src/modules/vision — one end-to-end label reader for producer, vintage, and region.",
        "Unreadable labels route to manual text entry.",
        "Location picker will assign a user-labeled storage spot at save time.",
      ]}
    />
  );
}
