import React, { memo, useCallback, useEffect, useRef } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const INTERVAL_OPTIONS = [
  { value: 500, label: '500 ms' },
  { value: 1000, label: '1 s' },
  { value: 2000, label: '2 s' },
];

export const TimerNode = memo(function TimerNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const running = Boolean(nodeData.props?.running);
  const intervalMs = Number(nodeData.props?.intervalMs ?? 1000);

  const handleRunningChange = useCallback(
    (checked: boolean) => {
      updateNodeProps(id, { running: checked });
    },
    [id, updateNodeProps]
  );

  const handleIntervalChange = useCallback(
    (value: string) => {
      updateNodeProps(id, { intervalMs: Number(value) });
    },
    [id, updateNodeProps]
  );

  useEffect(() => {
    if (!running || intervalMs <= 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }
    intervalRef.current = setInterval(() => {
      updateNodeProps(id, { _tick: Date.now() });
    }, intervalMs);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [id, running, intervalMs, updateNodeProps]);

  const value = nodeData.outputs?.value;
  const display =
    value != null
      ? new Date(Number(value)).toISOString()
      : '—';

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-2">
        <div className="px-2 py-1 rounded bg-secondary/50 text-sm font-mono truncate" title={String(value ?? '')}>
          {display}
        </div>
        <div className="flex items-center justify-between gap-2 nodrag">
          <Label htmlFor={`timer-running-${id}`} className="text-xs text-muted-foreground">
            Running
          </Label>
          <Switch
            id={`timer-running-${id}`}
            checked={running}
            onCheckedChange={handleRunningChange}
          />
        </div>
        <div className="space-y-1 nodrag">
          <Label className="text-xs text-muted-foreground">Interval</Label>
          <Select
            value={String(intervalMs)}
            onValueChange={handleIntervalChange}
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {INTERVAL_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={String(opt.value)}>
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
