import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';
import { toVec } from '@/lib/vector';

export const VectorViewerNode = memo(function VectorViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const value = nodeData.outputs._display;
  const v = toVec(value);

  if (!v) {
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="p-2 text-sm text-muted-foreground">— Connect a vector —</div>
      </BaseNode>
    );
  }

  const dim = 'w' in v ? 4 : 'z' in v ? 3 : 2;
  const isColor = dim >= 3;
  const r = Math.max(0, Math.min(1, ((v.x ?? 0) + 1) / 2));
  const g = Math.max(0, Math.min(1, ((v.y ?? 0) + 1) / 2));
  const b = dim >= 3 ? Math.max(0, Math.min(1, ((v as { z: number }).z + 1) / 2)) : 0;
  const a = dim >= 4 ? Math.max(0, Math.min(1, ((v as { w: number }).w + 1) / 2)) : 1;
  const cssColor = isColor ? `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})` : undefined;

  const str =
    dim === 2
      ? `(${(v.x ?? 0).toFixed(2)}, ${(v.y ?? 0).toFixed(2)})`
      : dim === 3
        ? `(${(v.x ?? 0).toFixed(2)}, ${(v.y ?? 0).toFixed(2)}, ${(v as { z: number }).z.toFixed(2)})`
        : `(${(v.x ?? 0).toFixed(2)}, ${(v.y ?? 0).toFixed(2)}, ${(v as { z: number }).z.toFixed(2)}, ${(v as { w: number }).w.toFixed(2)})`;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-2">
        {isColor && (
          <div
            className="w-full h-8 rounded border border-border"
            style={{ backgroundColor: cssColor }}
          />
        )}
        <div className="font-mono text-sm text-muted-foreground">{str}</div>
      </div>
    </BaseNode>
  );
});
