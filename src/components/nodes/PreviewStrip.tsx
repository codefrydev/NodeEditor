import React, { memo } from 'react';
import type { DataType } from '@/types/nodes';

const PREVIEW_MAX_LEN = 32;

export interface PreviewStripProps {
  type: DataType;
  value: unknown;
  className?: string;
}

/** Renders a single-line preview of a value by data type. Use for consistent per-node previews. */
export const PreviewStrip = memo(function PreviewStrip({ type, value, className = '' }: PreviewStripProps) {
  if (value === undefined || value === null) {
    return <span className={`text-muted-foreground ${className}`}>—</span>;
  }

  switch (type) {
    case 'number': {
      if (Array.isArray(value)) {
        return <span className={`text-muted-foreground ${className}`}>signal ({(value as unknown[]).length} samples)</span>;
      }
      if (value != null && typeof value === 'object' && 'value' in value && Array.isArray((value as { value: unknown[] }).value)) {
        const len = (value as { value: unknown[] }).value.length;
        return <span className={`text-muted-foreground ${className}`}>signal ({len} samples)</span>;
      }
      const num =
        value != null && typeof value === 'object' && 'x' in value && typeof (value as { x: unknown }).x === 'number'
          ? (value as { x: number }).x
          : Number(value);
      return (
        <span className={`font-mono text-primary ${className}`}>
          {Number.isFinite(num) ? num.toFixed(2) : '—'}
        </span>
      );
    }
    case 'text':
    case 'html':
      const s = String(value);
      return (
        <span className={`truncate block text-muted-foreground ${className}`} title={s}>
          {s.length > PREVIEW_MAX_LEN ? s.slice(0, PREVIEW_MAX_LEN) + '…' : s}
        </span>
      );
    case 'image':
    case 'video':
    case 'audio':
      return (
        <span className={`text-muted-foreground ${className}`}>
          {typeof value === 'string' ? 'URL' : '—'}
        </span>
      );
    case 'json':
      if (typeof value === 'object') {
        const keys = Object.keys(value as object).length;
        return <span className={`text-muted-foreground ${className}`}>{keys} key(s)</span>;
      }
      return <span className={`text-muted-foreground ${className}`}>{String(value).slice(0, PREVIEW_MAX_LEN)}</span>;
    case 'signal':
      if (Array.isArray(value)) {
        return <span className={`text-muted-foreground ${className}`}>{(value as unknown[]).length} samples</span>;
      }
      if (value != null && typeof value === 'object' && 'value' in value && Array.isArray((value as { value: unknown[] }).value)) {
        return <span className={`text-muted-foreground ${className}`}>{(value as { value: unknown[] }).value.length} samples</span>;
      }
      return <span className={`text-muted-foreground ${className}`}>—</span>;
    case 'vec2':
    case 'vec3':
    case 'vec4': {
      if (typeof value === 'number' && Number.isFinite(value)) {
        return (
          <span className={`font-mono text-primary ${className}`}>
            ({Number(value).toFixed(1)}, 0)
          </span>
        );
      }
      if (value != null && typeof value === 'object' && 'x' in value && 'y' in value) {
        const v = value as { x?: number; y?: number; z?: number; w?: number };
        const parts = [v.x ?? 0, v.y ?? 0];
        if ('z' in v) parts.push(v.z ?? 0);
        if ('w' in v) parts.push(v.w ?? 1);
        return (
          <span className={`font-mono text-primary ${className}`}>
            ({parts.map((n) => Number(n).toFixed(1)).join(', ')})
          </span>
        );
      }
      return <span className={`text-muted-foreground ${className}`}>—</span>;
    }
    case 'any':
    default:
      if (typeof value === 'number') return <span className={`font-mono text-primary ${className}`}>{Number(value).toFixed(2)}</span>;
      if (typeof value === 'string') return <span className={`truncate block text-muted-foreground ${className}`}>{value.slice(0, PREVIEW_MAX_LEN)}{value.length > PREVIEW_MAX_LEN ? '…' : ''}</span>;
      if (Array.isArray(value)) {
        const allNum = value.length > 0 && (value as unknown[]).every((x) => typeof x === 'number');
        return <span className={`text-muted-foreground ${className}`}>{allNum ? `signal (${value.length} samples)` : `${value.length} items`}</span>;
      }
      if (typeof value === 'object') return <span className={`text-muted-foreground ${className}`}>{Object.keys(value as object).length} keys</span>;
      return <span className={`text-muted-foreground ${className}`}>{String(value).slice(0, PREVIEW_MAX_LEN)}</span>;
  }
});
