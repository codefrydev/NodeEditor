import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const SchedulerNode = memo(function SchedulerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const tick = nodeData.outputs.value ?? nodeData.props.tick ?? 0;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm font-mono">
        Tick: {Number(tick)}
      </div>
    </BaseNode>
  );
});
