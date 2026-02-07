import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { Input } from '@/components/ui/input';

export const StringTemplateNode = memo(function StringTemplateNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-1">
        <Input
          type="text"
          value={String(nodeData.props.key ?? 'value')}
          onChange={(e) => updateNodeProps(id, { key: e.target.value })}
          placeholder="Variable key"
          className="h-7 text-xs bg-secondary border-border nodrag"
        />
        <p className="text-[10px] text-muted-foreground">
          Use {'{{'}key{'}}'} in template
        </p>
        {nodeData.outputs.result && (
          <div className="px-2 py-1 rounded bg-secondary/50 text-xs truncate">
            {String(nodeData.outputs.result)}
          </div>
        )}
      </div>
    </BaseNode>
  );
});
