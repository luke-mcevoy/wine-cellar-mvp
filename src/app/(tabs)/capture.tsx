import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Badge, Button, Muted, Screen, colors } from "../../components/ui";
import { SAMPLE_PHOTO } from "../../data/seed";
import { captureService } from "../../modules/capture";
import { visionService } from "../../modules/vision";
import type { OrientationCheckResult } from "../../modules/capture";

export default function CaptureScreen() {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const busyRef = useRef(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [orientation, setOrientation] = useState<OrientationCheckResult>({
    state: "unknown",
    tiltDegrees: null,
    canCapture: false,
    guidance: "Hold the bottle upright",
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function analyze(uri: string) {
    const result = await captureService.checkImage(uri);
    setOrientation(result);
    return result;
  }

  async function handoff(uri: string) {
    setBusy(true);
    setMessage(null);
    try {
      const read = await visionService.readLabel({ imageUri: uri });
      if (!read.readableEnough) {
        setMessage("The label is not readable enough. Retry or enter the details by hand.");
        router.push({
          pathname: "/review",
          params: { photoUri: uri, unreadable: "1" },
        });
        return;
      }
      router.push({
        pathname: "/review",
        params: {
          photoUri: uri,
          producer: read.producer ?? "",
          vintage: String(read.vintage ?? ""),
          region: read.region ?? "",
          wineMix: read.wineMix ?? "",
          style: read.style ?? "",
          price: read.estimatedPrice ? String(read.estimatedPrice.amount) : "",
          confidence: String(read.confidence),
          captureMethod: "vision",
        },
      });
    } finally {
      setBusy(false);
    }
  }

  async function checkCameraFrame() {
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.4 });
    if (!photo?.uri) {
      setMessage("Could not read a camera frame.");
      return;
    }
    await analyze(photo.uri);
  }

  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  useEffect(() => {
    if (!permission?.granted) return;
    const timer = setInterval(() => {
      if (busyRef.current) return;
      void (async () => {
        const photo = await cameraRef.current?.takePictureAsync({ quality: 0.4 });
        if (!photo?.uri) return;
        await analyze(photo.uri);
      })();
    }, 1800);
    return () => clearInterval(timer);
  }, [permission?.granted]);

  async function captureIfVertical() {
    setBusy(true);
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
      if (!photo?.uri) {
        setMessage("Capture failed.");
        return;
      }
      const result = await analyze(photo.uri);
      if (!result.canCapture) {
        setMessage(result.guidance);
        return;
      }
      await handoff(photo.uri);
    } finally {
      setBusy(false);
    }
  }

  async function loadSample(kind: "upright" | "tilted" | "unreadable") {
    const uri =
      kind === "unreadable"
        ? "sample://unreadable"
        : kind === "tilted"
          ? "sample://tilted"
          : "sample://barolo";
    const result = await analyze(kind === "upright" || kind === "unreadable" ? "sample://upright" : uri);
    if (kind === "tilted") {
      setMessage("Sample bottle is tilted. Capture stays blocked until it is vertical.");
      return;
    }
    if (!result.canCapture) return;
    await handoff(kind === "unreadable" ? "sample://unreadable" : "sample://barolo");
  }

  return (
    <Screen>
      <View style={styles.pad}>
        <Text style={styles.title}>Capture</Text>
        <Muted>OpenCV checks that the bottle is vertical before capture. Then the vision model reads the label.</Muted>
        <Badge
          label={orientation.guidance}
          tone={orientation.canCapture ? "ready" : "hold"}
        />

        {!permission?.granted ? (
          <View style={styles.card}>
            <Muted>Camera access is needed to photograph a bottle. You can still add one by hand.</Muted>
            <Button label="Allow camera" onPress={() => requestPermission()} />
            <Button label="Enter details manually" tone="plain" onPress={() => router.push("/review")} />
          </View>
        ) : (
          <View style={styles.cameraWrap}>
            <CameraView ref={cameraRef} style={styles.camera} facing="back" />
          </View>
        )}

        <Button label="Check orientation" tone="plain" onPress={checkCameraFrame} disabled={!permission?.granted || busy} />
        <Button label="Capture bottle" onPress={captureIfVertical} disabled={!permission?.granted || !orientation.canCapture || busy} />
        <Button label="Sample upright Barolo" tone="plain" onPress={() => loadSample("upright")} disabled={busy} />
        <Button label="Sample tilted bottle" tone="plain" onPress={() => loadSample("tilted")} disabled={busy} />
        <Button label="Sample unreadable label" tone="plain" onPress={() => loadSample("unreadable")} disabled={busy} />
        <Button label="Enter details manually" tone="plain" onPress={() => router.push({ pathname: "/review", params: { photoUri: SAMPLE_PHOTO } })} />
        {message ? <Muted>{message}</Muted> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, gap: 10 },
  title: { fontSize: 28, fontWeight: "700", color: colors.ink },
  card: { gap: 10, padding: 14, backgroundColor: colors.card, borderRadius: 16 },
  cameraWrap: { height: 280, borderRadius: 16, overflow: "hidden", backgroundColor: "#1d1210" },
  camera: { flex: 1 },
});
