import React, { memo, useCallback } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

const FORMAT_OPTIONS = [
  { value: 'datetime', label: 'Date & time' },
  { value: 'date', label: 'Date only' },
  { value: 'time', label: 'Time only' },
  { value: 'iso', label: 'ISO 8601' },
];

export const FormatTimeNode = memo(function FormatTimeNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;

  const handleFormatChange = useCallback(
    (value: string) => {
      updateNodeProps(id, { format: value });
    },
    [id, updateNodeProps]
  );

  const format = String(nodeData.props?.format ?? 'datetime');
  const result = nodeData.outputs?.result;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-2">
        <div className="space-y-1 nodrag">
          <Label className="text-xs text-muted-foreground">Format</Label>
          <Select value={format} onValueChange={handleFormatChange}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FORMAT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {result != null && (
          <div className="px-2 py-1 rounded bg-secondary/50 text-sm font-mono truncate" title={String(result)}>
            {String(result)}
          </div>
        )}
      </div>
    </BaseNode>
  );
});
