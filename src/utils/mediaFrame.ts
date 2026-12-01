import type { FitMode, MediaKind, ProcessedMedia } from '../types/uploader';

const CANVAS_SIZE = 640;

/**
 * Computes how a source rectangle fits inside a square target canvas.
 */
function computeDrawRect(
  srcWidth: number,
  srcHeight: number,
  targetSize: number,
  fitMode: FitMode
): { dx: number; dy: number; dw: number; dh: number } {
  const scale =
    fitMode === 'cover'
      ? Math.max(targetSize / srcWidth, targetSize / srcHeight)
      : Math.min(targetSize / srcWidth, targetSize / srcHeight);

  const dw = srcWidth * scale;
  const dh = srcHeight * scale;
  const dx = (targetSize - dw) / 2;
  const dy = (targetSize - dh) / 2;
  return { dx, dy, dw, dh };
}

/**
 * Generates a Sobel edge-traced hollow outline representation from a square color canvas.
 * Keeps contours crisp in ultraviolet/chalk tones over a darkroom ground (#0A0710).
 */
export function buildHollowDataUrl(sourceCanvas: HTMLCanvasElement): string {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  const srcCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) {
    return sourceCanvas.toDataURL('image/png');
  }

  const srcData = srcCtx.getImageData(0, 0, width, height);
  const pixels = srcData.data;
  const total = width * height;
  const luminance = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const offset = i * 4;
    luminance[i] =
      0.299 * pixels[offset] +
      0.587 * pixels[offset + 1] +
      0.114 * pixels[offset + 2];
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = width;
  outCanvas.height = height;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) {
    return sourceCanvas.toDataURL('image/png');
  }

  const outData = outCtx.createImageData(width, height);
  const out = outData.data;

  // Fill background with deep darkroom plum-black (#0A0710)
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    out[o] = 10;
    out[o + 1] = 7;
    out[o + 2] = 16;
    out[o + 3] = 255;
  }

  // Sobel 3x3 edge magnitude detection
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const tl = luminance[idx - width - 1];
      const tc = luminance[idx - width];
      const tr = luminance[idx - width + 1];
      const ml = luminance[idx - 1];
      const mr = luminance[idx + 1];
      const bl = luminance[idx + width - 1];
      const bc = luminance[idx + width];
      const br = luminance[idx + width + 1];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      const mag = Math.sqrt(gx * gx + gy * gy);

      // Map edge magnitude to crisp luminous lavender-white strokes
      const normalized = Math.min(1, Math.max(0, (mag - 18) / 145));
      const ghost = (luminance[idx] / 255) * 0.05;
      const intensity = Math.min(1, normalized + ghost);

      const o = idx * 4;
      if (normalized > 0.08) {
        // Strong contour line: blend ultraviolet (#9D6CFF) -> chalk lavender (#F4F1FF)
        out[o] = Math.round(10 + intensity * 226);
        out[o + 1] = Math.round(7 + intensity * 218);
        out[o + 2] = Math.round(16 + intensity * 239);
      } else {
        // Subtle hollow silhouette tint
        out[o] = Math.round(10 + ghost * 145);
        out[o + 1] = Math.round(7 + ghost * 98);
        out[o + 2] = Math.round(16 + ghost * 230);
      }
      out[o + 3] = 255;
    }
  }

  outCtx.putImageData(outData, 0, 0);
  return outCanvas.toDataURL('image/png');
}

function renderToSquareCanvas(
  source: CanvasImageSource,
  naturalWidth: number,
  naturalHeight: number,
  fitMode: FitMode
): { colorUrl: string; hollowUrl: string } {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context.');
  }

  ctx.fillStyle = '#0A0710';
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  const { dx, dy, dw, dh } = computeDrawRect(
    naturalWidth,
    naturalHeight,
    CANVAS_SIZE,
    fitMode
  );
  ctx.drawImage(source, dx, dy, dw, dh);

  return {
    colorUrl: canvas.toDataURL('image/png'),
    hollowUrl: buildHollowDataUrl(canvas),
  };
}

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode the selected image file.'));
    img.src = objectUrl;
  });
}

function extractVideoFirstFrameElement(
  objectUrl: string
): Promise<{ video: HTMLVideoElement; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    let settled = false;
    const timeout = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(new Error('Timed out while reading the first frame of this video.'));
      }
    }, 10000);

    const cleanup = () => {
      window.clearTimeout(timeout);
      video.removeEventListener('loadeddata', onLoadedData);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
    };

    const finish = () => {
      if (settled) return;
      if (video.videoWidth === 0 || video.videoHeight === 0) {
        return;
      }
      settled = true;
      cleanup();
      resolve({
        video,
        width: video.videoWidth,
        height: video.videoHeight,
      });
    };

    const onLoadedData = () => {
      // Ensure we are strictly on frame 0 and decoded
      if (video.currentTime === 0 && video.readyState >= 2) {
        finish();
      } else {
        video.currentTime = 0;
      }
    };

    const onSeeked = () => {
      finish();
    };

    const onError = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(
        new Error('Unsupported video codec or unreadable video file.')
      );
    };

    video.addEventListener('loadeddata', onLoadedData);
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);
    video.src = objectUrl;
    video.load();
  });
}

export function detectMediaKind(file: File): MediaKind | null {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif', 'svg'].includes(ext)) {
    return 'image';
  }
  if (['mp4', 'webm', 'mov', 'm4v', 'ogv'].includes(ext)) {
    return 'video';
  }
  return null;
}

/**
 * Loads an uploaded image or extracts frame 0 of an uploaded video,
 * returning aligned 640x640 color and hollow-outline data URLs.
 */
export async function extractMediaFrame(
  file: File,
  fitMode: FitMode = 'contain'
): Promise<ProcessedMedia> {
  const kind = detectMediaKind(file);
  if (!kind) {
    throw new Error(
      `Unsupported file "${file.name}". Please choose an image or video file.`
    );
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    if (kind === 'image') {
      const img = await loadImageElement(objectUrl);
      const naturalWidth = img.naturalWidth || 640;
      const naturalHeight = img.naturalHeight || 640;
      const { colorUrl, hollowUrl } = renderToSquareCanvas(
        img,
        naturalWidth,
        naturalHeight,
        fitMode
      );
      return {
        kind: 'image',
        file,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || 'image/png',
        naturalWidth,
        naturalHeight,
        squareColorUrl: colorUrl,
        squareHollowUrl: hollowUrl,
      };
    }

    const { video, width, height } = await extractVideoFirstFrameElement(objectUrl);
    const { colorUrl, hollowUrl } = renderToSquareCanvas(
      video,
      width,
      height,
      fitMode
    );
    video.src = '';
    return {
      kind: 'video',
      file,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || 'video/mp4',
      naturalWidth: width,
      naturalHeight: height,
      squareColorUrl: colorUrl,
      squareHollowUrl: hollowUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
