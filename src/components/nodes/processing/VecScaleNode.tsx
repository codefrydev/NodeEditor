import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

function formatVec(value: unknown): string {
  if (value == null) return '—';
  if (typeof value === 'number' && Number.isFinite(value)) return `(${value.toFixed(2)}, 0)`;
  if (typeof value !== 'object' || !('x' in value)) return '—';
  const v = value as { x?: number; y?: number; z?: number; w?: number };
  const parts = [v.x ?? 0, v.y ?? 0];
  if ('z' in v) parts.push(v.z ?? 0);
  if ('w' in v) parts.push(v.w ?? 1);
  return '(' + parts.map((n) => Number(n).toFixed(2)).join(', ') + ')';
}

export const VecScaleNode = memo(function VecScaleNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm font-mono text-center">
        {nodeData.outputs.value != null ? (
          <span className="text-primary">{formatVec(nodeData.outputs.value)}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    </BaseNode>
  );
});
