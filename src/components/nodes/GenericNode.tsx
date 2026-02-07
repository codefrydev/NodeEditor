import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { NodeData } from '@/store/graphStore';

/** Fallback component for plugin/dynamic node types that do not have a dedicated component. */
export const GenericNode = memo(function GenericNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const outputs = nodeData.outputs;
  const result = outputs.result ?? outputs.value ?? outputs.html ?? outputs._display;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm">
        {result !== undefined ? (
          typeof result === 'object' ? JSON.stringify(result).slice(0, 50) + '…' : String(result).slice(0, 50)
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    </BaseNode>
  );
});
