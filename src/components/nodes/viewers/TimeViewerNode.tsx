import React, { memo, useMemo, useCallback } from 'react';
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

function formatTimeDisplay(ms: unknown, format: string): string {
  const n =
    ms != null && typeof ms === 'object' && 'x' in ms && typeof (ms as { x: unknown }).x === 'number'
      ? (ms as { x: number }).x
      : Number(ms);
  if (ms == null || !Number.isFinite(n)) return '—';
  const d = new Date(n);
  if (isNaN(d.getTime())) return '—';
  if (format === 'iso') return d.toISOString();
  if (format === 'date') return d.toLocaleDateString();
  if (format === 'time') return d.toLocaleTimeString();
  return d.toLocaleString();
}

export const TimeViewerNode = memo(function TimeViewerNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;
  const format = String(nodeData.props?.format ?? 'datetime');
  const display = useMemo(
    () => formatTimeDisplay(nodeData.outputs._display, format),
    [nodeData.outputs._display, format]
  );

  const handleFormatChange = useCallback(
    (value: string) => {
      updateNodeProps(id, { format: value });
    },
    [id, updateNodeProps]
  );

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-2">
        <div className="viewer-preview p-3 text-center">
          <span className="text-lg font-medium text-primary break-all">
            {display}
          </span>
        </div>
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
      </div>
    </BaseNode>
  );
});
