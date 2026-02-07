import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export const SignalSourceNode = memo(function SignalSourceNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;
  const wave = String(nodeData.props.wave ?? 'sine');
  const value = nodeData.outputs.value;
  const arr = Array.isArray(value) ? value : [];
  const preview = arr.length > 0 ? `[${arr.length} samples]` : '—';

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-2">
        <Select value={wave} onValueChange={(v) => updateNodeProps(id, { wave: v })}>
          <SelectTrigger className="h-8 nodrag">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sine">Sine</SelectItem>
            <SelectItem value="cosine">Cosine</SelectItem>
            <SelectItem value="saw">Saw</SelectItem>
          </SelectContent>
        </Select>
        <div className="text-xs text-muted-foreground">{preview}</div>
      </div>
    </BaseNode>
  );
});
