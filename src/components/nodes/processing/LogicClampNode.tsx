import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const LogicClampNode = memo(function LogicClampNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const result = nodeData.outputs.result;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm font-mono">
        {result !== undefined ? (
          Array.isArray(result) ? (
            <span className="text-muted-foreground">signal ({(result as unknown[]).length} samples)</span>
          ) : (
            Number(result)
          )
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    </BaseNode>
  );
});
