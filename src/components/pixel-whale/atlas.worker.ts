/**
 * Atlas preparation for the standalone DeepSeek Harness PixelWhale adaptation (MIT).
 * Copyright (c) 2026 DeepSeek. See THIRD_PARTY_NOTICES.md.
 */
type Load = { url: string; width: number; height: number };
type Result = { channels: ArrayBuffer } | { error: true };

const worker = self as unknown as {
  addEventListener: (event: "message", handler: (event: MessageEvent<Load>) => void) => void;
  postMessage: (message: Result, transfer?: Transferable[]) => void;
};
worker.addEventListener("message", async ({ data: { url, width, height } }) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Atlas request failed");
    const image = await createImageBitmap(await response.blob());
    try {
      if (image.width !== width || image.height !== height) throw new Error("Invalid atlas dimensions");
      const canvas = new OffscreenCanvas(width, height);
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Offscreen Canvas 2D is unavailable");
      context.drawImage(image, 0, 0);
      const rgba = context.getImageData(0, 0, width, height).data;
      const channels = new Uint8Array(rgba.length / 2);
      for (let from = 0, to = 0; from < rgba.length; from += 4, to += 2) {
        channels[to] = rgba[from];
        channels[to + 1] = rgba[from + 1];
      }
      worker.postMessage({ channels: channels.buffer }, [channels.buffer]);
    } finally {
      image.close();
    }
  } catch {
    worker.postMessage({ error: true });
  }
});
export {};
