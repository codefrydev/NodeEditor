import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const VecSplitNode = memo(function VecSplitNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const x = nodeData.outputs.x;
  const y = nodeData.outputs.y;
  const z = nodeData.outputs.z;
  const w = nodeData.outputs.w;

  const fmt = (v: unknown) =>
    v !== undefined && v !== null && typeof v === 'number' ? v.toFixed(2) : '—';

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="grid grid-cols-2 gap-1.5 text-xs font-mono">
        <div className="rounded bg-secondary/50 px-2 py-1">
          <span className="text-muted-foreground">x </span>
          <span className="text-primary">{fmt(x)}</span>
        </div>
        <div className="rounded bg-secondary/50 px-2 py-1">
          <span className="text-muted-foreground">y </span>
          <span className="text-primary">{fmt(y)}</span>
        </div>
        <div className="rounded bg-secondary/50 px-2 py-1">
          <span className="text-muted-foreground">z </span>
          <span className="text-primary">{fmt(z)}</span>
        </div>
        <div className="rounded bg-secondary/50 px-2 py-1">
          <span className="text-muted-foreground">w </span>
          <span className="text-primary">{fmt(w)}</span>
        </div>
      </div>
    </BaseNode>
  );
});
