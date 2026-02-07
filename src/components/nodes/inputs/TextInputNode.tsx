import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { Input } from '@/components/ui/input';

export const TextInputNode = memo(function TextInputNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <Input
        type="text"
        value={String(nodeData.props.value ?? '')}
        onChange={(e) => updateNodeProps(id, { value: e.target.value })}
        placeholder="Enter text..."
        className="h-8 text-sm bg-secondary border-border nodrag"
      />
    </BaseNode>
  );
});
