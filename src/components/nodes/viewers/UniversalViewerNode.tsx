import React, { memo, useRef, useEffect, useState } from 'react';
import DOMPurify from 'dompurify';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';
import { ChevronRight, ChevronDown } from 'lucide-react';

type DisplayKind =
  | 'number'
  | 'text'
  | 'html'
  | 'image'
  | 'video'
  | 'audio'
  | 'signal'
  | 'json'
  | 'vec2'
  | 'vec3'
  | 'vec4'
  | 'empty';

function detectKind(value: unknown): DisplayKind {
  if (value === undefined || value === null) return 'empty';
  if (typeof value === 'number' && Number.isFinite(value)) return 'number';
  if (typeof value === 'string') {
    const s = value.trim();
    if (s.startsWith('http') || s.startsWith('blob:') || s.startsWith('data:')) {
      if (s.match(/\.(jpg|jpeg|png|gif|webp|avif)/i) || s.startsWith('data:image')) return 'image';
      if (s.match(/\.(mp4|webm|ogg|mov)/i) || s.includes('video')) return 'video';
      if (s.match(/\.(mp3|wav|ogg|m4a|webm)/i) || s.includes('audio')) return 'audio';
    }
    if (s.length > 0 && (s.startsWith('<') || s.includes('</'))) return 'html';
    return 'text';
  }
  if (Array.isArray(value)) {
    const allNum = value.length > 0 && value.every((v) => typeof v === 'number' && Number.isFinite(v));
    if (allNum) return 'signal';
  }
  if (value != null && typeof value === 'object' && 'value' in value && Array.isArray((value as { value: unknown }).value)) {
    return 'signal';
  }
  if (value !== null && typeof value === 'object') {
    const o = value as Record<string, unknown>;
    const keys = Object.keys(o);
    if (keys.length >= 2 && keys.length <= 4) {
      const hasX = 'x' in o && typeof (o as { x: unknown }).x === 'number';
      const hasY = 'y' in o && typeof (o as { y: unknown }).y === 'number';
      if (hasX && hasY) {
        if ('w' in o && typeof (o as { w: unknown }).w === 'number') return 'vec4';
        if ('z' in o && typeof (o as { z: unknown }).z === 'number') return 'vec3';
        return 'vec2';
      }
    }
    return 'json';
  }
  return 'empty';
}

function toSamples(value: unknown): number[] {
  if (Array.isArray(value)) {
    return value.map((v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0));
  }
  if (value != null && typeof value === 'object' && 'value' in value && Array.isArray((value as { value: unknown }).value)) {
    return toSamples((value as { value: unknown[] }).value);
  }
  return [];
}

function JsonTree({ value, depth }: { value: unknown; depth: number }) {
  const [expanded, setExpanded] = useState(true);
  const isArray = Array.isArray(value);
  const isObject = value !== null && typeof value === 'object' && !isArray;

  if (isObject || isArray) {
    const entries = isArray ? (value as unknown[]).map((v, i) => [String(i), v]) : Object.entries(value as object);
    const closed = entries.length === 0 ? '{}' : isArray ? ']' : '}';
    const open = isArray ? '[' : '{';
    return (
      <div className="font-mono text-xs">
        <button
          type="button"
          className="nodrag flex items-center gap-0.5 hover:bg-secondary/50 rounded"
          onClick={() => setExpanded((e) => !e)}
        >
          {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          <span>{open}</span>
          {!expanded && <span className="text-muted-foreground">… {entries.length} </span>}
          {!expanded && <span>{closed}</span>}
        </button>
        {expanded && (
          <div className="pl-4 border-l border-border/50 ml-1">
            {entries.map(([k, v]) => (
              <div key={k} className="flex gap-1">
                <span className="text-port-json">{isArray ? '' : `"${k}": `}</span>
                {typeof v === 'object' && v !== null ? (
                  <JsonTree value={v} depth={depth + 1} />
                ) : (
                  <span className="text-muted-foreground">{formatPrimitive(v)}</span>
                )}
              </div>
            ))}
            <span>{closed}</span>
          </div>
        )}
      </div>
    );
  }

  return <span className="text-muted-foreground">{formatPrimitive(value)}</span>;
}

function formatPrimitive(v: unknown): string {
  if (v === null) return 'null';
  if (typeof v === 'string') return `"${v}"`;
  return String(v);
}

function SignalCanvas({ samples, fill = true }: { samples: number[]; fill?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || samples.length < 2) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);

    const padding = { top: 8, right: 8, bottom: 8, left: 8 };
    const graphW = Math.max(0, w - padding.left - padding.right);
    const graphH = Math.max(0, h - padding.top - padding.bottom);

    ctx.fillStyle = 'hsl(220, 18%, 10%)';
    ctx.fillRect(0, 0, w, h);

    const min = Math.min(...samples);
    const max = Math.max(...samples);
    const range = max - min || 1;
    const mid = (max + min) / 2;

    ctx.strokeStyle = 'hsl(220, 15%, 18%)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (graphH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + graphW, y);
      ctx.stroke();
    }
    for (let i = 0; i <= 4; i++) {
      const x = padding.left + (graphW * i) / 4;
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, padding.top + graphH);
      ctx.stroke();
    }

    const x0 = padding.left;
    const y0 = padding.top + graphH / 2;

    ctx.strokeStyle = 'hsl(160, 70%, 55%)';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (fill) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      for (let i = 0; i < samples.length; i++) {
        const x = x0 + (graphW * i) / (samples.length - 1 || 1);
        const norm = (samples[i] - mid) / (range / 2);
        const y = y0 - (graphH / 2) * Math.max(-1, Math.min(1, norm));
        ctx.lineTo(x, y);
      }
      ctx.lineTo(x0 + graphW, y0);
      ctx.closePath();
      ctx.fillStyle = 'hsl(160, 60%, 45%, 0.25)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(x0, y0 - (graphH / 2) * Math.max(-1, Math.min(1, (samples[0] - mid) / (range / 2))));
    for (let i = 1; i < samples.length; i++) {
      const x = x0 + (graphW * i) / (samples.length - 1 || 1);
      const norm = (samples[i] - mid) / (range / 2);
      const y = y0 - (graphH / 2) * Math.max(-1, Math.min(1, norm));
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }, [samples, fill]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      style={{ width: '100%', height: '100%' }}
    />
  );
}

export const UniversalViewerNode = memo(function UniversalViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const value = nodeData.outputs._display;
  const kind = detectKind(value);

  if (kind === 'empty') {
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="p-2 text-sm text-muted-foreground">— Connect any value —</div>
      </BaseNode>
    );
  }

  if (kind === 'number') {
    const n = Number(value);
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="viewer-preview p-3 text-center">
          <span className="text-xl font-semibold text-primary">{Number.isFinite(n) ? n.toFixed(2) : '—'}</span>
        </div>
      </BaseNode>
    );
  }

  if (kind === 'text') {
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="viewer-preview p-2 max-h-[200px] overflow-auto text-sm whitespace-pre-wrap break-words">
          {String(value)}
        </div>
      </BaseNode>
    );
  }

  if (kind === 'html') {
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div
          className="viewer-preview p-2 prose prose-sm prose-invert max-w-none max-h-[200px] overflow-auto"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(String(value)) }}
        />
      </BaseNode>
    );
  }

  if (kind === 'image') {
    const url = value as string;
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="rounded overflow-hidden border border-border bg-muted/30 flex items-center justify-center min-h-[80px] max-h-[200px] overflow-auto">
          <img src={url} alt="" className="max-w-full max-h-[180px] object-contain" />
        </div>
      </BaseNode>
    );
  }

  if (kind === 'video') {
    const url = value as string;
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="rounded overflow-hidden border border-border bg-muted/30">
          <video src={url} controls className="w-full max-h-[180px]" />
        </div>
      </BaseNode>
    );
  }

  if (kind === 'audio') {
    const url = value as string;
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="p-2 rounded border border-border bg-muted/30">
          <audio src={url} controls className="w-full" />
        </div>
      </BaseNode>
    );
  }

  if (kind === 'signal') {
    const samples = toSamples(value);
    if (samples.length < 2) {
      return (
        <BaseNode id={id} data={nodeData} selected={selected}>
          <div className="p-2 text-sm text-muted-foreground">{samples.length} sample(s) — need 2+ for graph</div>
        </BaseNode>
      );
    }
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">{samples.length} samples</div>
          <div className="rounded overflow-hidden border border-border bg-[hsl(220,18%,10%)] aspect-[2/1] min-h-[80px]">
            <SignalCanvas samples={samples} />
          </div>
        </div>
      </BaseNode>
    );
  }

  if (kind === 'vec2' || kind === 'vec3' || kind === 'vec4') {
    const o = value as Record<string, unknown>;
    const x = Number(o.x ?? 0);
    const y = Number(o.y ?? 0);
    const z = kind !== 'vec2' ? Number(o.z ?? 0) : null;
    const w = kind === 'vec4' ? Number(o.w ?? 1) : null;
    const isColor = kind === 'vec3' || kind === 'vec4';
    const r = Math.max(0, Math.min(1, (x + 1) / 2));
    const g = Math.max(0, Math.min(1, (y + 1) / 2));
    const b = kind !== 'vec2' ? Math.max(0, Math.min(1, (z! + 1) / 2)) : 0;
    const a = kind === 'vec4' ? Math.max(0, Math.min(1, (w! + 1) / 2)) : 1;
    const cssColor = isColor ? `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})` : undefined;

    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="space-y-2">
          {isColor && (
            <div
              className="w-full h-8 rounded border border-border"
              style={{ backgroundColor: cssColor }}
            />
          )}
          <div className="font-mono text-sm text-muted-foreground">
            {kind === 'vec2' && `(${x.toFixed(2)}, ${y.toFixed(2)})`}
            {kind === 'vec3' && `(${x.toFixed(2)}, ${y.toFixed(2)}, ${z!.toFixed(2)})`}
            {kind === 'vec4' && `(${x.toFixed(2)}, ${y.toFixed(2)}, ${z!.toFixed(2)}, ${w!.toFixed(2)})`}
          </div>
        </div>
      </BaseNode>
    );
  }

  if (kind === 'json') {
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="viewer-preview p-2 max-h-[200px] overflow-auto">
          <JsonTree value={value} depth={0} />
        </div>
      </BaseNode>
    );
  }

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="p-2 text-sm text-muted-foreground">{String(value)}</div>
    </BaseNode>
  );
});
