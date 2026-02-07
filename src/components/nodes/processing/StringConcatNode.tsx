import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const StringConcatNode = memo(function StringConcatNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-xs truncate">
        {nodeData.outputs.result ? (
          <span className="text-foreground">{String(nodeData.outputs.result)}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    </BaseNode>
  );
});
