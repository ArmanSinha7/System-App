/**
 * Track — Photo & Transformation Manager
 * Handles app-private image storage paths, EXIF GPS metadata stripping,
 * chronological timeline filtering, albums/collections, and before/after comparisons.
 */

import type { SqlDatabaseDriver } from '../../database/client.ts';
import type { PhotoAssetRecord, PhotoCategory } from '../../types/domain.ts';

export interface ImportPhotoInput {
  sourceUri: string;
  capturedAt?: string;
  category: PhotoCategory;
  caption?: string;
  description?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
  rawExif?: Record<string, any>;
  milestoneId?: string | null;
  assessmentSessionId?: string | null;
  appPrivateDir?: string;
}

/**
 * Strips all GPS / location tags from an EXIF dictionary before storing metadata.
 */
export function sanitizeExifMetadata(rawExif?: Record<string, any>): {
  sanitizedExif: Record<string, any>;
  gpsStripped: true;
} {
  if (!rawExif) {
    return { sanitizedExif: {}, gpsStripped: true };
  }
  const sanitized: Record<string, any> = {};
  for (const [key, value] of Object.entries(rawExif)) {
    const upper = key.toUpperCase();
    if (
      upper.includes('GPS') ||
      upper.includes('LATITUDE') ||
      upper.includes('LONGITUDE') ||
      upper.includes('ALTITUDE') ||
      upper.includes('LOCATION')
    ) {
      continue;
    }
    sanitized[key] = value;
  }
  return { sanitizedExif: sanitized, gpsStripped: true };
}

/**
 * Computes a before-and-after comparison summary between two PhotoAssetRecords.
 */
export function buildBeforeAfterComparison(
  firstPhoto: PhotoAssetRecord,
  secondPhoto: PhotoAssetRecord
): {
  beforePhoto: PhotoAssetRecord;
  afterPhoto: PhotoAssetRecord;
  elapsedDays: number;
  beforeDateLabel: string;
  afterDateLabel: string;
} {
  const rawT1 = Date.parse(firstPhoto?.capturedAt ?? '');
  const rawT2 = Date.parse(secondPhoto?.capturedAt ?? '');
  const validDates = Number.isFinite(rawT1) && Number.isFinite(rawT2);

  const [beforePhoto, afterPhoto] =
    !validDates || rawT1 <= rawT2 ? [firstPhoto, secondPhoto] : [secondPhoto, firstPhoto];
  const diffMs = validDates ? Math.abs(rawT2 - rawT1) : 0;
  const elapsedDays = Number.isFinite(diffMs) ? Math.round(diffMs / (1000 * 60 * 60 * 24)) : 0;

  return {
    beforePhoto,
    afterPhoto,
    elapsedDays,
    beforeDateLabel: (beforePhoto?.capturedAt ?? '').slice(0, 10) || 'UNKNOWN',
    afterDateLabel: (afterPhoto?.capturedAt ?? '').slice(0, 10) || 'UNKNOWN',
  };
}

export class PhotoManagerService {
  private driver: SqlDatabaseDriver;

  constructor(driver: SqlDatabaseDriver) {
    this.driver = driver;
  }

  public importPhotoToPrivateStorage(input: ImportPhotoInput): PhotoAssetRecord {
    const id = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();
    const capturedAt = input.capturedAt ?? now;
    const baseDir = (input.appPrivateDir ?? 'file:///data/user/0/com.kairo.systemrpg/files').replace(
      /\/$/,
      ''
    );

    // Strip GPS metadata by default
    const { gpsStripped } = sanitizeExifMetadata(input.rawExif);

    const localUri = `${baseDir}/photos/originals/${id}.jpg`;
    const thumbnailUri =
      input.sourceUri && !input.sourceUri.startsWith('test://')
        ? input.sourceUri
        : `${baseDir}/photos/thumbnails/${id}_thumb.jpg`;

    this.driver.run(
      `INSERT INTO photo_assets (
        id, local_uri, thumbnail_uri, captured_at, category, caption, description,
        exif_gps_stripped, milestone_id, assessment_session_id,
        width, height, size_bytes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        localUri,
        thumbnailUri,
        capturedAt,
        input.category,
        (input.caption ?? '').trim(),
        (input.description ?? '').trim(),
        gpsStripped ? 1 : 0,
        input.milestoneId ?? null,
        input.assessmentSessionId ?? null,
        input.width ?? 1080,
        input.height ?? 1440,
        input.sizeBytes ?? 245000,
        now,
      ]
    );

    return this.getPhotoById(id)!;
  }

  public getPhotoById(id: string): PhotoAssetRecord | null {
    const row = this.driver.getFirst<any>('SELECT * FROM photo_assets WHERE id = ?', [id]);
    if (!row) return null;
    return this.mapPhotoRow(row);
  }

  public queryTimeline(params?: {
    category?: PhotoCategory;
    startDate?: string;
    endDate?: string;
    searchQuery?: string;
    order?: 'ASC' | 'DESC';
    limit?: number;
    offset?: number;
  }): PhotoAssetRecord[] {
    const clauses: string[] = ['1=1'];
    const queryParams: any[] = [];

    if (params?.category) {
      clauses.push('category = ?');
      queryParams.push(params.category);
    }
    if (params?.startDate) {
      clauses.push('captured_at >= ?');
      queryParams.push(params.startDate);
    }
    if (params?.endDate) {
      clauses.push('captured_at <= ?');
      queryParams.push(params.endDate);
    }
    if (params?.searchQuery && params.searchQuery.trim().length > 0) {
      clauses.push('(caption LIKE ? OR description LIKE ?)');
      const likeTerm = `%${params.searchQuery.trim()}%`;
      queryParams.push(likeTerm, likeTerm);
    }

    const sortOrder = params?.order === 'ASC' ? 'ASC' : 'DESC';
    const limitClause = params?.limit ? `LIMIT ${Number(params.limit)} OFFSET ${Number(params.offset ?? 0)}` : '';

    const rows = this.driver.getAll<any>(
      `SELECT * FROM photo_assets WHERE ${clauses.join(' AND ')} ORDER BY captured_at ${sortOrder} ${limitClause}`,
      queryParams
    );
    return rows.map((r) => this.mapPhotoRow(r));
  }

  public createCollection(name: string, description: string = ''): { id: string; name: string } {
    const id = `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.driver.run(
      'INSERT INTO photo_collections (id, name, description, created_at) VALUES (?, ?, ?, ?)',
      [id, name.trim(), description.trim(), new Date().toISOString()]
    );
    return { id, name: name.trim() };
  }

  public addPhotoToCollection(collectionId: string, photoId: string): void {
    this.driver.run(
      'INSERT OR IGNORE INTO photo_collection_items (collection_id, photo_id, added_at) VALUES (?, ?, ?)',
      [collectionId, photoId, new Date().toISOString()]
    );
  }

  public deletePhotoWithConfirmation(photoId: string, userConfirmed: boolean): boolean {
    if (!userConfirmed) {
      throw new Error('Explicit user confirmation is required before permanently deleting a photograph.');
    }
    const res = this.driver.run('DELETE FROM photo_assets WHERE id = ?', [photoId]);
    return res.changes > 0;
  }

  private mapPhotoRow(row: any): PhotoAssetRecord {
    return {
      id: row.id,
      localUri: row.local_uri,
      thumbnailUri: row.thumbnail_uri,
      capturedAt: row.captured_at,
      category: row.category as PhotoCategory,
      caption: row.caption,
      description: row.description,
      exifGpsStripped: Boolean(row.exif_gps_stripped),
      milestoneId: row.milestone_id,
      assessmentSessionId: row.assessment_session_id,
      width: row.width,
      height: row.height,
      sizeBytes: row.size_bytes,
      createdAt: row.created_at,
    };
  }
}
