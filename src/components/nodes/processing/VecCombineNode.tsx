import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const VecCombineNode = memo(function VecCombineNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const value = nodeData.outputs.value;
  const isNum = typeof value === 'number' && Number.isFinite(value);
  const isVec =
    value != null &&
    typeof value === 'object' &&
    'x' in value &&
    'y' in value;

  const v = isVec ? (value as { x?: number; y?: number; z?: number; w?: number }) : isNum ? { x: value as number, y: 0 } : null;
  const parts: string[] = [];
  if (v) {
    parts.push(Number(v.x ?? 0).toFixed(2), Number(v.y ?? 0).toFixed(2));
    if ('z' in v && v.z !== undefined) parts.push(Number(v.z).toFixed(2));
    if ('w' in v && v.w !== undefined) parts.push(Number(v.w).toFixed(2));
  }

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm font-mono text-center">
        {parts.length > 0 ? (
          <span className="text-primary">({parts.join(', ')})</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    </BaseNode>
  );
});
