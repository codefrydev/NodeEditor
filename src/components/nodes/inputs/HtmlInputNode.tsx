import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { Textarea } from '@/components/ui/textarea';

export const HtmlInputNode = memo(function HtmlInputNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <Textarea
        value={String(nodeData.props.value ?? '')}
        onChange={(e) => updateNodeProps(id, { value: e.target.value })}
        placeholder="<div>HTML content</div>"
        className="text-xs font-mono bg-secondary border-border min-h-[60px] resize-none nodrag"
      />
    </BaseNode>
  );
});
