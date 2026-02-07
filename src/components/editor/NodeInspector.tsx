import React, { useState } from 'react';
import { useGraphStore } from '@/store/graphStore';
import { getNodeDefinition } from '@/nodes/registry';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { NodeData } from '@/store/graphStore';

const PANEL_WIDTH = 256;

const LARGE_FILE_WARN_THRESHOLD_BYTES = 10 * 1024 * 1024; // 10 MB

export function NodeInspector() {
  const [minimized, setMinimized] = useState(true);
  const nodes = useGraphStore((state) => state.nodes);
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const selectedNode = nodes.find((n) => n.selected);
  const definition = selectedNode ? getNodeDefinition(selectedNode.data.type) : null;

  if (minimized) {
    return (
      <div
        className="w-10 h-full bg-sidebar border-l border-sidebar-border flex flex-col items-center pt-4 shrink-0"
        title="Expand inspector"
      >
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setMinimized(false)}
          aria-label="Expand inspector"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="mt-4 text-[10px] font-medium text-sidebar-foreground [writing-mode:vertical-rl] rotate-180">
          Inspector
        </span>
      </div>
    );
  }

  if (!selectedNode || !definition) {
    return (
      <div
        className="h-full bg-sidebar border-l border-sidebar-border flex flex-col shrink-0"
        style={{ width: PANEL_WIDTH }}
      >
        <div className="p-3 border-b border-sidebar-border flex items-center justify-between">
          <h2 className="font-semibold text-sidebar-foreground">Inspector</h2>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setMinimized(true)}
            aria-label="Minimize inspector"
            title="Minimize"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
          Select a node
        </div>
      </div>
    );
  }

  const props = (selectedNode.data as NodeData).props;
  const outputs = (selectedNode.data as NodeData).outputs;
  const defaultProps = definition.defaultProps ?? {};
  const keys = new Set([...Object.keys(defaultProps), ...Object.keys(props)]);

  const outputKeys = Object.keys(outputs).filter((k) => k !== '_error');
  const primaryOutput =
    outputs._display ?? outputs.result ?? outputs.value ?? outputs.html ?? outputs.data ?? (outputKeys[0] != null ? outputs[outputKeys[0]] : undefined);

  return (
    <div
      className="h-full bg-sidebar border-l border-sidebar-border flex flex-col overflow-hidden shrink-0"
      style={{ width: PANEL_WIDTH }}
    >
      <div className="p-3 border-b border-sidebar-border flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-sidebar-foreground truncate" title={definition.name}>
            {definition.name}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">{definition.type}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={() => setMinimized(true)}
          aria-label="Minimize inspector"
          title="Minimize"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {outputKeys.length > 0 && (
          <div className="space-y-1.5">
            <Label className="text-xs">Output preview</Label>
            <div className="rounded-md border border-border bg-muted/30 p-2 text-xs font-mono break-all max-h-[120px] overflow-auto">
              {primaryOutput === undefined ? (
                <span className="text-muted-foreground">—</span>
              ) : (
                <OutputPreview value={primaryOutput} />
              )}
            </div>
          </div>
        )}
        {Array.from(keys).map((key) => {
          const value = props[key] ?? defaultProps[key];
          const type = inferType(value);
          return (
            <div key={key} className="space-y-1.5">
              <Label className="text-xs capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</Label>
              {type === 'boolean' && (
                <Switch
                  checked={Boolean(value)}
                  onCheckedChange={(v) => updateNodeProps(selectedNode.id, { [key]: v })}
                  className="nodrag"
                />
              )}
              {type === 'number' && (
                <Input
                  type="number"
                  value={String(value ?? '')}
                  onChange={(e) => updateNodeProps(selectedNode.id, { [key]: parseFloat(e.target.value) || 0 })}
                  className="h-8 text-sm nodrag"
                />
              )}
              {(type === 'string' || type === 'unknown') && (
                <>
                  {key === 'value' && typeof value === 'string' && value.length > 100 ? (
                    <Textarea
                      value={String(value ?? '')}
                      onChange={(e) => updateNodeProps(selectedNode.id, { [key]: e.target.value })}
                      className="text-xs min-h-[60px] nodrag"
                    />
                  ) : (
                    <Input
                      value={String(value ?? '')}
                      onChange={(e) => updateNodeProps(selectedNode.id, { [key]: e.target.value })}
                      className="h-8 text-sm nodrag"
                    />
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function inferType(v: unknown): 'number' | 'boolean' | 'string' | 'unknown' {
  if (typeof v === 'number') return 'number';
  if (typeof v === 'boolean') return 'boolean';
  if (typeof v === 'string') return 'string';
  return 'unknown';
}

function OutputPreview({ value }: { value: unknown }) {
  if (value === undefined || value === null) return <span className="text-muted-foreground">—</span>;
  if (typeof value === 'number') return <span className="text-primary">{Number.isFinite(value) ? value.toFixed(2) : String(value)}</span>;
  if (typeof value === 'boolean') return <span>{value ? 'true' : 'false'}</span>;
  if (typeof value === 'string') {
    const s = value.length > 80 ? value.slice(0, 80) + '…' : value;
    return <span className="text-muted-foreground">{s}</span>;
  }
  if (Array.isArray(value)) {
    const allNum = value.length > 0 && value.every((x) => typeof x === 'number');
    if (allNum) return <span className="text-muted-foreground">signal ({value.length} samples)</span>;
    return <span className="text-muted-foreground">{value.length} items</span>;
  }
  if (typeof value === 'object') {
    const o = value as Record<string, unknown>;
    if ('x' in o && 'y' in o && typeof o.x === 'number' && typeof o.y === 'number') {
      const parts = [o.x, o.y];
      if ('z' in o && typeof o.z === 'number') parts.push(o.z);
      if ('w' in o && typeof o.w === 'number') parts.push(o.w);
      return <span className="text-primary">({parts.map((n) => Number(n).toFixed(2)).join(', ')})</span>;
    }
    const keys = Object.keys(o).length;
    return <span className="text-muted-foreground">{keys} key(s)</span>;
  }
  return <span className="text-muted-foreground">{String(value)}</span>;
}

export function useLargeFileWarning() {
  // Hook for file inputs to warn when file is large; can be used in FileImageInputNode etc.
  return (file: File) => {
    if (file.size > LARGE_FILE_WARN_THRESHOLD_BYTES) {
      return true; // caller can show toast
    }
    return false;
  };
}
