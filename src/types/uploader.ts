export type UploadStatus =
  | 'idle'
  | 'extracting'
  | 'ready'
  | 'uploading'
  | 'complete'
  | 'error';

export type MediaKind = 'image' | 'video';

export type FitMode = 'contain' | 'cover';

export type UnfilledMode = 'hollow' | 'empty';

export interface ProcessedMedia {
  kind: MediaKind;
  file: File;
  fileName: string;
  fileSize: number;
  mimeType: string;
  naturalWidth: number;
  naturalHeight: number;
  squareColorUrl: string;
  squareHollowUrl: string;
}

export interface UploadHelpers {
  onProgress: (percent: number) => void;
  signal: AbortSignal;
}

export type UploadHandler = (
  file: File,
  helpers: UploadHelpers
) => Promise<void>;

export interface UploadTelemetryEvent {
  id: string;
  timestamp: string;
  event:
    | 'selected'
    | 'frame-extracted'
    | 'upload-started'
    | 'progress'
    | 'complete'
    | 'error'
    | 'reset';
  message: string;
  percent?: number;
}
