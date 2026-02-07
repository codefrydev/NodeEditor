import React, { memo, useRef, useEffect, useState } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { NodeData } from '@/store/graphStore';
import { useGraphStore } from '@/store/graphStore';

const DEFAULT_SAMPLES = 256;
const MIN_SAMPLES = 32;
const MAX_SAMPLES = 2048;

/** Per-node ring buffers for scalar streaming (e.g. Sin × Time). */
const scalarBuffers = new Map<string, number[]>();

function toSamples(value: unknown, nodeId: string, maxSamples: number): number[] {
  if (Array.isArray(value)) {
    const mapped = value.map((v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0));
    return mapped.length > maxSamples ? mapped.slice(-maxSamples) : mapped;
  }
  if (value != null && typeof value === 'object' && 'value' in value && Array.isArray((value as { value: unknown }).value)) {
    return toSamples((value as { value: unknown[] }).value, nodeId, maxSamples);
  }
  if (value != null && typeof value === 'object' && 'x' in value && 'y' in value && typeof (value as { x: unknown }).x === 'number' && typeof (value as { y: unknown }).y === 'number') {
    const v = value as { x: number; y: number; z?: number; w?: number };
    const out = [v.x, v.y];
    if (typeof v.z === 'number') out.push(v.z);
    if (typeof v.w === 'number') out.push(v.w);
    return out.length > maxSamples ? out.slice(-maxSamples) : out;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    let buf = scalarBuffers.get(nodeId);
    if (!buf) {
      buf = [];
      scalarBuffers.set(nodeId, buf);
    }
    buf.push(value);
    if (buf.length > maxSamples) buf.shift();
    return buf.length > 0 ? [...buf] : [];
  }
  return [];
}

export const SignalViewerNode = memo(function SignalViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const updateNodeProps = useGraphStore((s) => s.updateNodeProps);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState<{ w: number; h: number } | null>(null);
  const maxSamples = Math.min(MAX_SAMPLES, Math.max(MIN_SAMPLES, Number(nodeData.props.samples) || DEFAULT_SAMPLES));
  const [samplesInput, setSamplesInput] = useState<string>(() => String(maxSamples));
  const samples = toSamples(nodeData.outputs._display, id, maxSamples);
  const fill = nodeData.props.fill !== false;

  useEffect(() => {
    setSamplesInput(String(maxSamples));
  }, [maxSamples]);

  const commitSamples = () => {
    const n = Math.min(MAX_SAMPLES, Math.max(MIN_SAMPLES, Math.round(Number(samplesInput) || DEFAULT_SAMPLES)));
    setSamplesInput(String(n));
    scalarBuffers.delete(id);
    updateNodeProps(id, { samples: n });
  };

  useEffect(() => {
    return () => {
      scalarBuffers.delete(id);
    };
  }, [id]);

  // ResizeObserver: redraw when node is moved or resized so the waveform always shows the same data (TV-like)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setCanvasSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || samples.length < 2) return;

    let cancelled = false;
    const draw = () => {
      if (cancelled) return;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;

      const dpr = window.devicePixelRatio || 1;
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

    // Grid (subtle)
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

    // Waveform: map index -> x, value -> y (inverted so + is up)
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
        if (i === 0) ctx.lineTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(x0 + graphW, y0);
      ctx.closePath();
      ctx.fillStyle = 'hsl(160, 60%, 45%, 0.25)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(
      x0,
      y0 - (graphH / 2) * Math.max(-1, Math.min(1, (samples[0] - mid) / (range / 2)))
    );
    for (let i = 1; i < samples.length; i++) {
      const x = x0 + (graphW * i) / (samples.length - 1 || 1);
      const norm = (samples[i] - mid) / (range / 2);
      const y = y0 - (graphH / 2) * Math.max(-1, Math.min(1, norm));
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    };
    requestAnimationFrame(draw);
    return () => {
      cancelled = true;
    };
  }, [samples, fill, canvasSize]);
  // canvasSize triggers redraw on resize/move; we read rect in rAF so layout is complete and signal is visible

  if (samples.length < 2) {
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="p-2 text-sm text-muted-foreground">
          {samples.length === 1 ? 'Collecting… (connect scalar or array)' : '— Connect a signal —'}
        </div>
      </BaseNode>
    );
  }

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Label className="text-xs text-muted-foreground shrink-0">Samples</Label>
          <Input
            type="number"
            min={MIN_SAMPLES}
            max={MAX_SAMPLES}
            value={samplesInput}
            onChange={(e) => setSamplesInput(e.target.value)}
            onBlur={commitSamples}
            onKeyDown={(e) => e.key === 'Enter' && commitSamples()}
            className="h-7 w-20 text-xs nodrag"
          />
          <span className="text-xs text-muted-foreground">{samples.length} shown</span>
        </div>
        <div
          ref={containerRef}
          className="rounded overflow-hidden border border-border bg-[hsl(220,18%,10%)] aspect-[2/1] min-h-[100px]"
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            style={{ width: '100%', height: '100%', display: 'block' }}
          />
        </div>
      </div>
    </BaseNode>
  );
});
