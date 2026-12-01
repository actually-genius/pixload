/**
 * Synthesizes crisp, self-contained demo image and video Files in-browser
 * so visitors can test both workflows without external network dependencies.
 */

function drawSampleArtwork(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frameProgress: number,
  isVideo: boolean
): void {
  // Rich plum-indigo studio sky gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#1C1033');
  bg.addColorStop(0.52, '#4C1D95');
  bg.addColorStop(1, '#0F172A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Horizon geometric sun / orb
  const cx = width * 0.5;
  const cy = height * 0.44;
  const orbRadius = Math.min(width, height) * 0.24;

  const orbGrad = ctx.createRadialGradient(
    cx - orbRadius * 0.25,
    cy - orbRadius * 0.25,
    orbRadius * 0.1,
    cx,
    cy,
    orbRadius
  );
  orbGrad.addColorStop(0, '#FDE68A');
  orbGrad.addColorStop(0.55, '#F59E0B');
  orbGrad.addColorStop(1, '#DB2777');
  ctx.beginPath();
  ctx.arc(cx, cy, orbRadius, 0, Math.PI * 2);
  ctx.fillStyle = orbGrad;
  ctx.fill();

  // Architectural stepped ridge / pyramid silhouette for strong hollow Sobel edges
  ctx.fillStyle = '#0B0714';
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.72);
  ctx.lineTo(width * 0.22, height * 0.48);
  ctx.lineTo(width * 0.42, height * 0.68);
  ctx.lineTo(width * 0.64, height * 0.36);
  ctx.lineTo(width * 0.85, height * 0.65);
  ctx.lineTo(width, height * 0.54);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#E9D5FF';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Orbital ring that rotates across video frames (frame 0 has distinct clean pose)
  const angle = -0.32 + frameProgress * Math.PI * 0.9;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, orbRadius * 1.45, orbRadius * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Orbiting satellite dot
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(orbRadius * 1.45, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (isVideo) {
    // Frame badge on the video canvas so Frame 0 extraction is visually verifiable
    ctx.fillStyle = 'rgba(13, 10, 20, 0.78)';
    ctx.fillRect(24, 24, 198, 40);
    ctx.strokeStyle = '#C084FC';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, 198, 40);
    ctx.fillStyle = '#F4F1FF';
    ctx.font = '600 16px monospace';
    const frameNumber = Math.round(frameProgress * 30)
      .toString()
      .padStart(2, '0');
    ctx.fillText(`SAMPLE FRAME #${frameNumber}`, 38, 49);
  }
}

export async function createSampleImageFile(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  drawSampleArtwork(ctx, canvas.width, canvas.height, 0, false);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode sample image'))),
      'image/png'
    );
  });

  return new File([blob], 'obsidian-prism-sample.png', { type: 'image/png' });
}

export async function createSampleVideoFile(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  if (
    typeof canvas.captureStream !== 'function' ||
    typeof MediaRecorder === 'undefined'
  ) {
    throw new Error('Browser does not support synthetic video recording.');
  }

  // Paint frame 0 immediately before recording starts
  drawSampleArtwork(ctx, canvas.width, canvas.height, 0, true);

  const stream = canvas.captureStream(30);
  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const mimeType =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? 'video/webm';

  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const done = new Promise<File>((resolve, reject) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      resolve(new File([blob], 'orbital-clip-sample.webm', { type: 'video/webm' }));
    };
    recorder.onerror = () => reject(new Error('Failed to synthesize sample video'));
  });

  recorder.start();

  // Animate 24 frames (~800ms) while preserving Frame 0 at start
  const totalFrames = 24;
  for (let f = 0; f <= totalFrames; f++) {
    drawSampleArtwork(ctx, canvas.width, canvas.height, f / totalFrames, true);
    await new Promise((r) => setTimeout(r, 32));
  }

  recorder.stop();
  stream.getTracks().forEach((t) => t.stop());
  return done;
}
