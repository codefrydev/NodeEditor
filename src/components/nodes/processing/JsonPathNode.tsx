import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const JsonPathNode = memo(function JsonPathNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const result = nodeData.outputs.result;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm font-mono">
        {result !== undefined ? (
          typeof result === 'object' ? JSON.stringify(result).slice(0, 60) + (JSON.stringify(result).length > 60 ? '…' : '') : String(result)
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    </BaseNode>
  );
});
