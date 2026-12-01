import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PixloadUploader } from './PixloadUploader';
import * as mediaFrameModule from '../utils/mediaFrame';
import type { ProcessedMedia } from '../types/uploader';

vi.mock('react-liquid-glass-card', () => ({
  LiquidGlassCard: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="liquid-glass-card">{children}</div>
  ),
}));

function makeMockProcessedMedia(
  kind: 'image' | 'video',
  file: File
): ProcessedMedia {
  return {
    kind,
    file,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
    naturalWidth: 1280,
    naturalHeight: 720,
    squareColorUrl: 'data:image/png;base64,COLOR_MOCK',
    squareHollowUrl: 'data:image/png;base64,HOLLOW_MOCK',
  };
}

describe('PixloadUploader', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders inside LiquidGlassCard in idle state', () => {
    render(<PixloadUploader />);
    expect(screen.getByTestId('liquid-glass-card')).toBeInTheDocument();
    expect(screen.getByText('Select Photo or Video')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /upload/i })).toBeDisabled();
  });

  it('shows hollow outline and fills 100 squares horizontally (1 square = 1%) when uploading an image', async () => {
    const file = new File(['img-bytes'], 'portrait.png', { type: 'image/png' });
    const mockMedia = makeMockProcessedMedia('image', file);
    vi.spyOn(mediaFrameModule, 'extractMediaFrame').mockResolvedValue(mockMedia);

    let triggerProgress!: (pct: number) => void;
    let finishUpload!: () => void;

    const customUpload = vi.fn(
      (
        _file: File,
        { onProgress }: { onProgress: (pct: number) => void; signal: AbortSignal }
      ) =>
        new Promise<void>((resolve) => {
          triggerProgress = onProgress;
          finishUpload = resolve;
        })
    );

    const { container } = render(<PixloadUploader onUpload={customUpload} />);

    const input = screen.getByLabelText(/choose an image or video file/i);
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } });
    });

    await waitFor(() => {
      expect(screen.getByAltText('Preview of portrait.png')).toBeInTheDocument();
    });

    const uploadBtn = screen.getByRole('button', { name: /^upload$/i });
    expect(uploadBtn).toBeEnabled();

    await act(async () => {
      fireEvent.click(uploadBtn);
    });

    // Hollow form appears immediately on upload start
    const hollowImg = screen.getByAltText('Hollow outline of portrait.png');
    expect(hollowImg).toHaveAttribute('src', 'data:image/png;base64,HOLLOW_MOCK');

    const cells = container.querySelectorAll('.square-cell');
    expect(cells).toHaveLength(100);

    // Advance to 27%: indices 0..26 (first 2 rows + 7 cells in row 3) filled horizontally
    await act(async () => {
      triggerProgress(27);
    });

    expect(screen.getByText('27%')).toBeInTheDocument();
    expect(screen.getByText('27/100')).toBeInTheDocument();

    cells.forEach((cell, idx) => {
      if (idx < 27) {
        expect(cell).toHaveAttribute('data-filled', 'true');
      } else {
        expect(cell).toHaveAttribute('data-filled', 'false');
      }
      expect(cell).toHaveAttribute('data-active', idx === 27 ? 'true' : 'false');
    });

    // Complete upload
    await act(async () => {
      finishUpload();
    });

    await waitFor(() => {
      expect(screen.getByText('100%')).toBeInTheDocument();
      expect(screen.getByText('100/100')).toBeInTheDocument();
    });
  });

  it('extracts and displays the first frame when a video is uploaded', async () => {
    const videoFile = new File(['vid-bytes'], 'clip.mp4', { type: 'video/mp4' });
    const mockMedia = makeMockProcessedMedia('video', videoFile);
    const spy = vi
      .spyOn(mediaFrameModule, 'extractMediaFrame')
      .mockResolvedValue(mockMedia);

    const { container } = render(<PixloadUploader stepDelayMs={1} />);

    const input = screen.getByLabelText(/choose an image or video file/i);
    await act(async () => {
      fireEvent.change(input, { target: { files: [videoFile] } });
    });

    await waitFor(() => {
      expect(
        screen.getByAltText('First frame preview of clip.mp4')
      ).toBeInTheDocument();
    });
    expect(spy).toHaveBeenCalledWith(videoFile, 'contain');
    expect(screen.getByText('Video · First Frame')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^upload$/i }));
    });

    await waitFor(() => {
      expect(screen.getByText('100/100')).toBeInTheDocument();
    });
    expect(
      container.querySelectorAll('.square-cell[data-filled="true"]')
    ).toHaveLength(100);
  });

  it('surfaces errors cleanly and allows retry when onUpload rejects', async () => {
    const file = new File(['img-bytes'], 'broken.png', { type: 'image/png' });
    vi.spyOn(mediaFrameModule, 'extractMediaFrame').mockResolvedValue(
      makeMockProcessedMedia('image', file)
    );

    const failingUpload = vi.fn().mockRejectedValue(new Error('Network timeout'));

    render(<PixloadUploader onUpload={failingUpload} />);
    const input = screen.getByLabelText(/choose an image or video file/i);
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } });
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^upload$/i })).toBeEnabled();
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^upload$/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Network timeout');
    });
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('keeps non-uploaded squares completely empty when unfilledMode is "empty"', async () => {
    const file = new File(['img-bytes'], 'clean.png', { type: 'image/png' });
    vi.spyOn(mediaFrameModule, 'extractMediaFrame').mockResolvedValue(
      makeMockProcessedMedia('image', file)
    );

    let triggerProgress!: (pct: number) => void;
    let finishUpload!: () => void;
    const customUpload = vi.fn(
      (
        _file: File,
        { onProgress }: { onProgress: (pct: number) => void; signal: AbortSignal }
      ) =>
        new Promise<void>((resolve) => {
          triggerProgress = onProgress;
          finishUpload = resolve;
        })
    );

    const { container } = render(
      <PixloadUploader onUpload={customUpload} unfilledMode="empty" />
    );

    const input = screen.getByLabelText(/choose an image or video file/i);
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } });
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^upload$/i })).toBeEnabled();
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^upload$/i }));
    });

    await act(async () => {
      triggerProgress(15);
    });

    expect(
      screen.queryByAltText('Hollow outline of clean.png')
    ).not.toBeInTheDocument();
    expect(
      container.querySelectorAll('.square-cell[data-filled="true"]')
    ).toHaveLength(15);

    await act(async () => {
      finishUpload();
    });

    await waitFor(() => {
      expect(screen.getByText('100/100')).toBeInTheDocument();
    });
  });
});
