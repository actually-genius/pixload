import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { LiquidGlassCard } from 'react-liquid-glass-card';
import type {
  FitMode,
  ProcessedMedia,
  UnfilledMode,
  UploadHandler,
  UploadStatus,
  UploadTelemetryEvent,
} from '../types/uploader';
import { extractMediaFrame } from '../utils/mediaFrame';
import { HollowSquareGrid } from './HollowSquareGrid';

export interface PixloadUploaderProps {
  /**
   * Optional custom upload transport. Receives the selected File and
   * `{ onProgress, signal }`. If omitted, uses a built-in 1%-per-square simulator.
   */
  onUpload?: UploadHandler;
  /** Emits upload lifecycle state and 0-100 progress changes. */
  onStatusChange?: (status: UploadStatus, progress: number) => void;
  /** Emits the active decoded media metadata (or null when reset). */
  onMediaChange?: (media: ProcessedMedia | null) => void;
  /** Emits structured lifecycle events for inspector/telemetry logs. */
  onTelemetry?: (event: UploadTelemetryEvent) => void;
  /** How non-square images/videos fit inside the 1:1 10x10 square canvas. */
  fitMode?: FitMode;
  /** Whether subtle 1px cell seams remain visible on filled squares. */
  showSeams?: boolean;
  /** Whether un-uploaded squares show a hollow edge preview or stay completely empty. */
  unfilledMode?: UnfilledMode;
  /** Delay in ms per 1% square when using the built-in simulated upload. */
  stepDelayMs?: number;
  /** Optional externally injected File (e.g. from sample asset buttons). */
  externalFileRequest?: { file: File; nonce: number } | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function makeEventId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function nowTimeLabel(): string {
  const d = new Date();
  return d.toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export const PixloadUploader: React.FC<PixloadUploaderProps> = ({
  onUpload,
  onStatusChange,
  onMediaChange,
  onTelemetry,
  fitMode = 'contain',
  showSeams = true,
  unfilledMode = 'hollow',
  stepDelayMs = 36,
  externalFileRequest = null,
}) => {
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [media, setMedia] = useState<ProcessedMedia | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastProcessedNonceRef = useRef<number | null>(null);
  const stepDelayRef = useRef<number>(stepDelayMs);
  stepDelayRef.current = stepDelayMs;

  const emitTelemetry = useCallback(
    (
      event: UploadTelemetryEvent['event'],
      message: string,
      percent?: number
    ) => {
      onTelemetry?.({
        id: makeEventId(),
        timestamp: nowTimeLabel(),
        event,
        message,
        percent,
      });
    },
    [onTelemetry]
  );

  useEffect(() => {
    onStatusChange?.(status, progress);
  }, [status, progress, onStatusChange]);

  useEffect(() => {
    onMediaChange?.(media);
  }, [media, onMediaChange]);

  // Cancel any in-flight upload on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const loadFile = useCallback(
    async (file: File) => {
      abortRef.current?.abort();
      abortRef.current = null;
      setErrorMessage(null);
      setProgress(0);
      setStatus('extracting');

      emitTelemetry('selected', `Selected ${file.name} (${formatBytes(file.size)})`);

      try {
        const processed = await extractMediaFrame(file, fitMode);
        setMedia(processed);
        setStatus('ready');
        emitTelemetry(
          'frame-extracted',
          processed.kind === 'video'
            ? `Extracted video first frame (${processed.naturalWidth}×${processed.naturalHeight}) & hollow contour`
            : `Rendered image preview (${processed.naturalWidth}×${processed.naturalHeight}) & hollow contour`
        );
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Unable to read media file.';
        setErrorMessage(msg);
        setStatus('error');
        emitTelemetry('error', msg);
      }
    },
    [emitTelemetry, fitMode]
  );

  // Re-generate square/hollow renders if fitMode changes while an asset is loaded
  useEffect(() => {
    if (!media || status === 'uploading' || status === 'extracting') return;
    let cancelled = false;

    extractMediaFrame(media.file, fitMode)
      .then((updated) => {
        if (!cancelled) {
          setMedia(updated);
        }
      })
      .catch(() => {
        // Keep previous preview if re-fit fails
      });

    return () => {
      cancelled = true;
    };
    // Intentionally react only to fitMode changes for an already-loaded file
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitMode]);

  // Handle externally triggered sample assets
  useEffect(() => {
    if (!externalFileRequest) return;
    if (lastProcessedNonceRef.current === externalFileRequest.nonce) return;
    lastProcessedNonceRef.current = externalFileRequest.nonce;
    void loadFile(externalFileRequest.file);
  }, [externalFileRequest, loadFile]);

  const runDefaultSimulatedUpload = useCallback(
    async (
      _file: File,
      helpers: { onProgress: (pct: number) => void; signal: AbortSignal }
    ) => {
      for (let pct = 1; pct <= 100; pct++) {
        if (helpers.signal.aborted) {
          throw new DOMException('Upload cancelled', 'AbortError');
        }
        await new Promise<void>((resolve, reject) => {
          const timer = window.setTimeout(resolve, stepDelayRef.current);
          helpers.signal.addEventListener(
            'abort',
            () => {
              window.clearTimeout(timer);
              reject(new DOMException('Upload cancelled', 'AbortError'));
            },
            { once: true }
          );
        });
        helpers.onProgress(pct);
      }
    },
    []
  );

  const handleUploadClick = useCallback(async () => {
    if (!media || status === 'uploading' || status === 'extracting') return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setErrorMessage(null);
    setProgress(0);
    setStatus('uploading');
    emitTelemetry(
      'upload-started',
      unfilledMode === 'hollow'
        ? 'Switched to hollow outline · filling 100 squares horizontally'
        : 'Switched to empty stage · filling 100 squares horizontally'
    );

    let lastLoggedMilestone = -1;
    const handleProgress = (rawPct: number) => {
      const pct = Math.max(0, Math.min(100, Math.round(rawPct)));
      setProgress(pct);
      const milestone = Math.floor(pct / 25) * 25;
      if (milestone > 0 && milestone !== lastLoggedMilestone && pct < 100) {
        lastLoggedMilestone = milestone;
        emitTelemetry('progress', `Filled ${pct} / 100 squares (${pct}%)`, pct);
      }
    };

    try {
      const handler = onUpload ?? runDefaultSimulatedUpload;
      await handler(media.file, {
        onProgress: handleProgress,
        signal: controller.signal,
      });

      if (!controller.signal.aborted) {
        setProgress(100);
        setStatus('complete');
        emitTelemetry('complete', `Upload complete · 100 / 100 squares revealed`, 100);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setStatus('ready');
        setProgress(0);
        emitTelemetry('reset', 'Upload cancelled · returned to asset preview');
        return;
      }
      const msg =
        err instanceof Error ? err.message : 'Upload failed unexpectedly.';
      setErrorMessage(msg);
      setStatus('error');
      emitTelemetry('error', msg);
    }
  }, [emitTelemetry, media, onUpload, runDefaultSimulatedUpload, status, unfilledMode]);

  const handleCancelUpload = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setMedia(null);
    setProgress(0);
    setErrorMessage(null);
    setStatus('idle');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    emitTelemetry('reset', 'Cleared uploader stage');
  }, [emitTelemetry]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void loadFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (status === 'uploading') return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void loadFile(file);
    }
  };

  const openFilePicker = () => {
    if (status === 'uploading') return;
    fileInputRef.current?.click();
  };

  const filledSquares = Math.max(0, Math.min(100, Math.floor(progress)));

  return (
    <div className="uploader-card-wrap">
      <LiquidGlassCard
        padding="1.75rem"
        borderRadius="1.25rem"
        brightness={1.08}
        blur={14}
        backgroundColor="rgba(34, 24, 58, 0.56)"
        boxShadow="0 28px 60px rgba(4, 2, 10, 0.55), inset 0 1px 0 rgba(196, 174, 255, 0.25)"
      >
        <div className="uploader-glass-inner">
          <div className="uploader-header">
            <div className="uploader-title-group">
              <h2 className="uploader-heading">
                {media ? media.fileName : 'Select Photo or Video'}
              </h2>
              <div className="uploader-sub-row">
                {media ? (
                  <>
                    <span className="media-pill">
                      {media.kind === 'video' ? (
                        <>
                          <Film size={13} aria-hidden="true" />
                          <span>Video · First Frame</span>
                        </>
                      ) : (
                        <>
                          <ImageIcon size={13} aria-hidden="true" />
                          <span>Image</span>
                        </>
                      )}
                    </span>
                    <span className="uploader-sub mono-tabular">
                      {media.naturalWidth}×{media.naturalHeight} · {formatBytes(media.fileSize)}
                    </span>
                  </>
                ) : (
                  <p className="uploader-sub">
                    100 1×1 squares · each square fills 1% horizontally
                  </p>
                )}
              </div>
            </div>

            <div className="progress-counter" aria-live="polite">
              <span
                className="progress-pct mono-tabular"
                data-complete={status === 'complete' ? 'true' : 'false'}
              >
                {filledSquares}%
              </span>
              <span className="progress-cells mono-tabular">
                {filledSquares}/100
              </span>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            onChange={handleFileInputChange}
            aria-label="Choose an image or video file"
            style={{ display: 'none' }}
          />

          <div
            className="stage-frame"
            data-dragging={isDragging ? 'true' : 'false'}
            onDragOver={(e) => {
              e.preventDefault();
              if (status !== 'uploading') setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >

            {!media ? (
              <button
                type="button"
                className="dropzone-empty"
                onClick={openFilePicker}
                style={{
                  border: 'none',
                  color: 'inherit',
                  font: 'inherit',
                  width: '100%',
                  height: '100%',
                }}
              >
                <div className="dropzone-icon-ring">
                  <Upload size={26} aria-hidden="true" />
                </div>
                <h3>
                  {status === 'extracting'
                    ? 'Decoding media frame…'
                    : 'Drop an image or video here'}
                </h3>
                <p>
                  Click to browse PNG, JPG, WebP, MP4, or WebM. Videos extract
                  frame 0 automatically.
                </p>
              </button>
            ) : (
              <HollowSquareGrid
                media={media}
                status={status}
                progress={progress}
                showSeams={showSeams}
                unfilledMode={unfilledMode}
              />
            )}
          </div>

          {errorMessage && (
            <div className="error-banner" role="alert">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={16} aria-hidden="true" />
                {errorMessage}
              </span>
              {media && (
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
                  onClick={() => void handleUploadClick()}
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <div className="controls-row">
            <div className="controls-group">
              <button
                type="button"
                className="btn"
                onClick={openFilePicker}
                disabled={status === 'uploading' || status === 'extracting'}
              >
                {media ? 'Choose Another' : 'Choose File'}
              </button>

              {media && status !== 'uploading' && (
                <button
                  type="button"
                  className="btn"
                  onClick={handleReset}
                  aria-label="Clear selected media"
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="controls-group">
              {status === 'uploading' ? (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleCancelUpload}
                >
                  <X size={16} aria-hidden="true" />
                  <span>Cancel ({filledSquares}%)</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void handleUploadClick()}
                  disabled={!media || status === 'extracting'}
                >
                  {status === 'complete' ? (
                    <>
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>Upload Again</span>
                    </>
                  ) : (
                    <>
                      <Upload size={16} aria-hidden="true" />
                      <span>Upload</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </LiquidGlassCard>
    </div>
  );
};
