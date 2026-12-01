import { useCallback, useState } from 'react';
import { Film, Image as ImageIcon } from 'lucide-react';
import { PixloadUploader } from './components/PixloadUploader';
import type {
  FitMode,
  ProcessedMedia,
  UnfilledMode,
  UploadStatus,
  UploadTelemetryEvent,
} from './types/uploader';
import {
  createSampleImageFile,
  createSampleVideoFile,
} from './utils/sampleAssets';

export function App() {
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [activeMedia, setActiveMedia] = useState<ProcessedMedia | null>(null);
  const [fitMode, setFitMode] = useState<FitMode>('contain');
  const [showSeams, setShowSeams] = useState<boolean>(true);
  const [unfilledMode, setUnfilledMode] = useState<UnfilledMode>('hollow');
  const [stepDelayMs, setStepDelayMs] = useState<number>(36);
  const [sampleBusy, setSampleBusy] = useState<'image' | 'video' | null>(null);
  const [externalFileRequest, setExternalFileRequest] = useState<{
    file: File;
    nonce: number;
  } | null>(null);
  const [events, setEvents] = useState<UploadTelemetryEvent[]>([]);
  const [sampleError, setSampleError] = useState<string | null>(null);

  const handleStatusChange = useCallback(
    (nextStatus: UploadStatus, nextProgress: number) => {
      setStatus(nextStatus);
      setProgress(nextProgress);
    },
    []
  );

  const handleTelemetry = useCallback((event: UploadTelemetryEvent) => {
    setEvents((prev) => [event, ...prev].slice(0, 18));
  }, []);

  const loadSampleImage = async () => {
    setSampleError(null);
    setSampleBusy('image');
    try {
      const file = await createSampleImageFile();
      setExternalFileRequest({ file, nonce: Date.now() });
    } catch (err) {
      setSampleError(
        err instanceof Error ? err.message : 'Failed to create sample image.'
      );
    } finally {
      setSampleBusy(null);
    }
  };

  const loadSampleVideo = async () => {
    setSampleError(null);
    setSampleBusy('video');
    try {
      const file = await createSampleVideoFile();
      setExternalFileRequest({ file, nonce: Date.now() });
    } catch (err) {
      setSampleError(
        err instanceof Error ? err.message : 'Failed to create sample video.'
      );
    } finally {
      setSampleBusy(null);
    }
  };

  const filledSquares = Math.max(0, Math.min(100, Math.floor(progress)));
  const activeRow =
    filledSquares >= 100 ? 10 : Math.floor(filledSquares / 10) + 1;
  const activeCol = filledSquares >= 100 ? 10 : (filledSquares % 10) + 1;

  const statusLabel: Record<UploadStatus, string> = {
    idle: 'Awaiting Media',
    extracting: 'Decoding Frame',
    ready: 'Ready to Upload',
    uploading:
      unfilledMode === 'hollow' ? 'Filling Hollow Frame' : 'Filling Empty Grid',
    complete: '100/100 Complete',
    error: 'Upload Error',
  };

  const activeSourceLabel = !activeMedia
    ? 'Awaiting media'
    : activeMedia.kind === 'video'
      ? 'Frame 0 @ 0.00s'
      : 'Image · Static';

  return (
    <div className="app-shell">
      <header className="top-rail">
        <div className="top-rail-primary">
          <div className="brand-lockup">
            <div className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <h1 className="brand-name">Pixload</h1>
          </div>

          <span className="status-pill status-pill-mobile" data-state={status}>
            {statusLabel[status]}
          </span>
        </div>

        <div className="rail-telemetry">
          <span className="status-pill status-pill-desktop" data-state={status}>
            {statusLabel[status]}
          </span>
          <span className="rail-coords mono-tabular">
            {filledSquares}/100 SQUARES · ROW {activeRow} · COL {activeCol}
          </span>
        </div>
      </header>

      <main className="workspace-main">
        <PixloadUploader
          fitMode={fitMode}
          showSeams={showSeams}
          unfilledMode={unfilledMode}
          stepDelayMs={stepDelayMs}
          externalFileRequest={externalFileRequest}
          onStatusChange={handleStatusChange}
          onMediaChange={setActiveMedia}
          onTelemetry={handleTelemetry}
        />

        <aside className="inspector-rail" aria-label="Uploader Inspector">
          <section className="rail-section">
            <h2>10×10 Optical Matrix</h2>
            <div className="telemetry-list">
              <div className="telemetry-row">
                <span>Fill Order</span>
                <span className="mono-tabular">Horizontal (L → R)</span>
              </div>
              <div className="telemetry-row">
                <span>Unit Mapping</span>
                <span className="mono-tabular">1 Square = 1%</span>
              </div>
              <div className="telemetry-row">
                <span>Filled Cells</span>
                <span className="mono-tabular">{filledSquares} / 100</span>
              </div>
              <div className="telemetry-row">
                <span>Active Source</span>
                <span className="mono-tabular">{activeSourceLabel}</span>
              </div>
              <div className="telemetry-row" style={{ borderBottom: 'none' }}>
                <span>Card Primitive</span>
                <span className="mono-tabular">LiquidGlassCard</span>
              </div>
            </div>
          </section>

          <section className="rail-section">
            <h2>Sample Media (Synthetic)</h2>
            <div className="sample-actions">
              <button
                type="button"
                className="btn"
                onClick={() => void loadSampleImage()}
                disabled={status === 'uploading' || sampleBusy !== null}
              >
                <ImageIcon size={16} aria-hidden="true" />
                <span>
                  {sampleBusy === 'image' ? 'Generating…' : 'Sample Photo'}
                </span>
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => void loadSampleVideo()}
                disabled={status === 'uploading' || sampleBusy !== null}
              >
                <Film size={16} aria-hidden="true" />
                <span>
                  {sampleBusy === 'video' ? 'Recording…' : 'Sample Video'}
                </span>
              </button>
            </div>
            {sampleError && (
              <p
                role="alert"
                style={{
                  margin: '0.6rem 0 0 0',
                  color: '#FDA4AF',
                  fontSize: '0.84rem',
                }}
              >
                {sampleError}
              </p>
            )}
          </section>

          <section className="rail-section">
            <h2>Stage Options</h2>
            <div className="toggle-grid">
              <div className="option-row">
                <span>Unfilled Area</span>
                <div className="segmented" role="group" aria-label="Unfilled Area">
                  <button
                    type="button"
                    aria-pressed={unfilledMode === 'hollow'}
                    onClick={() => setUnfilledMode('hollow')}
                  >
                    Hollow
                  </button>
                  <button
                    type="button"
                    aria-pressed={unfilledMode === 'empty'}
                    onClick={() => setUnfilledMode('empty')}
                  >
                    Empty
                  </button>
                </div>
              </div>

              <div className="option-row">
                <span>Frame Fit</span>
                <div className="segmented" role="group" aria-label="Frame Fit">
                  <button
                    type="button"
                    aria-pressed={fitMode === 'contain'}
                    onClick={() => setFitMode('contain')}
                  >
                    Contain
                  </button>
                  <button
                    type="button"
                    aria-pressed={fitMode === 'cover'}
                    onClick={() => setFitMode('cover')}
                  >
                    Cover
                  </button>
                </div>
              </div>

              <div className="option-row">
                <span>Grid Seams</span>
                <div className="segmented" role="group" aria-label="Grid Seams">
                  <button
                    type="button"
                    aria-pressed={showSeams}
                    onClick={() => setShowSeams(true)}
                  >
                    Visible
                  </button>
                  <button
                    type="button"
                    aria-pressed={!showSeams}
                    onClick={() => setShowSeams(false)}
                  >
                    Seamless
                  </button>
                </div>
              </div>

              <div className="option-row">
                <span>Upload Pace</span>
                <div className="segmented" role="group" aria-label="Upload Pace">
                  <button
                    type="button"
                    aria-pressed={stepDelayMs === 18}
                    onClick={() => setStepDelayMs(18)}
                  >
                    Fast
                  </button>
                  <button
                    type="button"
                    aria-pressed={stepDelayMs === 36}
                    onClick={() => setStepDelayMs(36)}
                  >
                    Standard
                  </button>
                  <button
                    type="button"
                    aria-pressed={stepDelayMs === 70}
                    onClick={() => setStepDelayMs(70)}
                  >
                    Inspect
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="rail-section">
            <h2>onUpload Hook Stream</h2>
            <div className="hook-log mono-tabular" aria-live="polite">
              {events.length === 0 ? (
                <span style={{ color: 'var(--text-muted)' }}>
                  Waiting for file selection or sample trigger…
                </span>
              ) : (
                events.map((ev) => (
                  <div key={ev.id} className="hook-entry">
                    <span className="hook-time">{ev.timestamp}</span>
                    <span className="hook-msg">{ev.message}</span>
                  </div>
                ))
              )}
            </div>
          </section>
        </aside>
      </main>
    </div>
  );
}

export default App;
