/**
 * Transformation Slideshow Engine
 * Builds chronological transformation playback queues with configurable duration,
 * playback speed, date indicators, manual/automatic selection, and progressive preloading window.
 */

import type { PhotoAssetRecord, PhotoCategory } from '../../types/domain.ts';
import type { PhotoManagerService } from '../photo-manager/index.ts';

export interface SlideshowConfig {
  startDate: string;
  endDate: string;
  category?: PhotoCategory;
  manualPhotoIds?: string[];
  slideDurationMs?: number; // default 2500ms
  playbackSpeed?: 0.5 | 1 | 1.5 | 2;
}

export interface SlideshowSlide {
  index: number;
  photo: PhotoAssetRecord;
  dateLabel: string;
  dayNumberFromStart: number;
  effectiveDurationMs: number;
}

export function buildSlideshowManifest(
  photoManager: PhotoManagerService,
  config: SlideshowConfig
): {
  slides: SlideshowSlide[];
  totalDurationMs: number;
  startDate: string;
  endDate: string;
} {
  let photos: PhotoAssetRecord[] = [];

  if (config.manualPhotoIds && config.manualPhotoIds.length > 0) {
    photos = config.manualPhotoIds
      .map((id) => photoManager.getPhotoById(id))
      .filter((p): p is PhotoAssetRecord => p !== null)
      .sort((a, b) => new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime());
  } else {
    photos = photoManager.queryTimeline({
      category: config.category,
      startDate: config.startDate,
      endDate: config.endDate,
      order: 'ASC',
    });
  }

  const baseDuration = config.slideDurationMs ?? 2500;
  const speed = config.playbackSpeed ?? 1;
  const effectiveDurationMs = Math.round(baseDuration / speed);

  const firstTimestamp =
    photos.length > 0 ? new Date(photos[0].capturedAt).getTime() : Date.now();

  const slides: SlideshowSlide[] = photos.map((photo, index) => {
    const ts = new Date(photo.capturedAt).getTime();
    const dayNumberFromStart = Math.max(1, Math.floor((ts - firstTimestamp) / (1000 * 60 * 60 * 24)) + 1);
    return {
      index,
      photo,
      dateLabel: photo.capturedAt.slice(0, 10),
      dayNumberFromStart,
      effectiveDurationMs,
    };
  });

  return {
    slides,
    totalDurationMs: slides.length * effectiveDurationMs,
    startDate: config.startDate,
    endDate: config.endDate,
  };
}
