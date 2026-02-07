import React, { memo, useCallback } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';

export const NumberInputNode = memo(function NumberInputNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;

  const handleChange = useCallback(
    (value: number) => {
      updateNodeProps(id, { value });
    },
    [id, updateNodeProps]
  );

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-2">
        <Input
          type="number"
          value={String(nodeData.props.value ?? 0)}
          onChange={(e) => handleChange(parseFloat(e.target.value) || 0)}
          className="h-8 text-sm bg-secondary border-border nodrag"
        />
        <Slider
          value={[Number(nodeData.props.value ?? 0)]}
          onValueChange={([v]) => handleChange(v)}
          min={-100}
          max={100}
          step={1}
          className="py-1 nodrag"
        />
      </div>
    </BaseNode>
  );
});
