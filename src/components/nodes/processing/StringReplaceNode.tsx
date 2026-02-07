import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const StringReplaceNode = memo(function StringReplaceNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const result = nodeData.outputs.result;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm truncate max-w-full">
        {result !== undefined ? String(result).slice(0, 50) + (String(result).length > 50 ? '…' : '') : <span className="text-muted-foreground">—</span>}
      </div>
    </BaseNode>
  );
});
