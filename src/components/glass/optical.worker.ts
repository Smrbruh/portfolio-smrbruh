import { fillOpticalImages, texturePixels, type OpticalMaps, type Texture } from "@/lib/optics/maps";

type Reply = { maps: OpticalMaps } | { error: true };
const worker = self as unknown as {
  addEventListener: (event: "message", handler: (event: MessageEvent<Texture>) => void) => void;
  postMessage: (message: Reply) => void;
};

function dataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject();
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

worker.addEventListener("message", async ({ data: texture }) => {
  try {
    const { width, height } = texturePixels(texture);
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Offscreen Canvas 2D is unavailable");
    const field = context.createImageData(width, height), light = context.createImageData(width, height);
    fillOpticalImages(texture, field, light);
    context.putImageData(field, 0, 0);
    const fieldUrl = await dataUrl(await canvas.convertToBlob());
    context.putImageData(light, 0, 0);
    worker.postMessage({ maps: { field: fieldUrl, light: await dataUrl(await canvas.convertToBlob()) } });
  } catch {
    worker.postMessage({ error: true });
  }
});
