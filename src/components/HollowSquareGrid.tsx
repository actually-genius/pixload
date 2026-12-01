import React from 'react';
import type { ProcessedMedia, UnfilledMode, UploadStatus } from '../types/uploader';

export interface HollowSquareGridProps {
  media: ProcessedMedia;
  status: UploadStatus;
  progress: number;
  showSeams?: boolean;
  unfilledMode?: UnfilledMode;
}

const TOTAL_SQUARES = 100;
const GRID_DIM = 10;

/**
 * Renders the preview stage:
 * - In `ready` state: displays the crisp uploaded image or extracted video first frame.
 * - Once `uploading` starts (or `complete`): reveals either the hollow outline or an
 *   empty stage underneath and fills 100 1x1 squares horizontally (left-to-right,
 *   row-by-row), 1 square = 1%.
 */
export const HollowSquareGrid: React.FC<HollowSquareGridProps> = ({
  media,
  status,
  progress,
  showSeams = true,
  unfilledMode = 'hollow',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.floor(progress)));
  const isRevealing = status === 'uploading' || status === 'complete';

  if (!isRevealing) {
    return (
      <img
        src={media.squareColorUrl}
        alt={
          media.kind === 'video'
            ? `First frame preview of ${media.fileName}`
            : `Preview of ${media.fileName}`
        }
        className="ready-layer"
      />
    );
  }

  return (
    <>
      {unfilledMode === 'hollow' && (
        <img
          src={media.squareHollowUrl}
          alt={`Hollow outline of ${media.fileName}`}
          className="hollow-layer"
        />
      )}
      <div
        className="squares-grid"
        role="img"
        aria-label={`${clamped} of 100 squares filled horizontally`}
      >
        {Array.from({ length: TOTAL_SQUARES }, (_, index) => {
          const row = Math.floor(index / GRID_DIM);
          const col = index % GRID_DIM;
          const isFilled = index < clamped;
          const isActive = status === 'uploading' && index === clamped;

          const bgPosX = `${(col / (GRID_DIM - 1)) * 100}%`;
          const bgPosY = `${(row / (GRID_DIM - 1)) * 100}%`;

          return (
            <div
              key={index}
              className="square-cell"
              data-index={index}
              data-filled={isFilled ? 'true' : 'false'}
              data-active={isActive ? 'true' : 'false'}
              data-show-seams={showSeams ? 'true' : 'false'}
              style={
                isFilled
                  ? {
                      backgroundImage: `url(${media.squareColorUrl})`,
                      backgroundSize: '1000% 1000%',
                      backgroundPosition: `${bgPosX} ${bgPosY}`,
                    }
                  : undefined
              }
            />
          );
        })}
      </div>
    </>
  );
};
