import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const LogicBranchNode = memo(function LogicBranchNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const result = nodeData.outputs.result;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm">
        {result !== undefined ? String(result).slice(0, 40) + (String(result).length > 40 ? '…' : '') : <span className="text-muted-foreground">—</span>}
      </div>
    </BaseNode>
  );
});
