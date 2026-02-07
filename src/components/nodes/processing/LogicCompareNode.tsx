import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export const LogicCompareNode = memo(function LogicCompareNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;
  const result = nodeData.outputs.result;
  const operator = String(nodeData.props.operator ?? 'eq');

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="flex items-center gap-2">
        <Select
          value={operator}
          onValueChange={(v) => updateNodeProps(id, { operator: v })}
        >
          <SelectTrigger className="h-8 w-24 nodrag">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="eq">=</SelectItem>
            <SelectItem value="ne">≠</SelectItem>
            <SelectItem value="gt">&gt;</SelectItem>
            <SelectItem value="gte">≥</SelectItem>
            <SelectItem value="lt">&lt;</SelectItem>
            <SelectItem value="lte">≤</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm font-mono">
          {Array.isArray(result) ? (
            <span className="text-muted-foreground">signal ({(result as unknown[]).length} samples)</span>
          ) : result === 1 ? (
            'true'
          ) : result === 0 ? (
            'false'
          ) : (
            '—'
          )}
        </span>
      </div>
    </BaseNode>
  );
});
