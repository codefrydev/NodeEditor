import React, { memo, useState } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';
import { ChevronRight, ChevronDown } from 'lucide-react';

export const JsonViewerNode = memo(function JsonViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const value = nodeData.outputs._display;

  if (value === undefined) {
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="p-2 text-sm text-muted-foreground">—</div>
      </BaseNode>
    );
  }

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="viewer-preview p-2 max-h-[200px] overflow-auto">
        <JsonTree value={value} depth={0} />
      </div>
    </BaseNode>
  );
});

function JsonTree({ value, depth }: { value: unknown; depth: number }) {
  const [expanded, setExpanded] = useState(true);
  const isArray = Array.isArray(value);
  const isObject = value !== null && typeof value === 'object' && !isArray;

  if (isObject || isArray) {
    const entries = isArray ? (value as unknown[]).map((v, i) => [String(i), v]) : Object.entries(value as object);
    const closed = entries.length === 0 ? '{}' : isArray ? ']' : '}';
    const open = isArray ? '[' : '{';
    return (
      <div className="font-mono text-xs">
        <button
          type="button"
          className="nodrag flex items-center gap-0.5 hover:bg-secondary/50 rounded"
          onClick={() => setExpanded((e) => !e)}
        >
          {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          <span>{open}</span>
          {!expanded && <span className="text-muted-foreground">… {entries.length} </span>}
          {!expanded && <span>{closed}</span>}
        </button>
        {expanded && (
          <div className="pl-4 border-l border-border/50 ml-1">
            {entries.map(([k, v]) => (
              <div key={k} className="flex gap-1">
                <span className="text-port-json">{isArray ? '' : `"${k}": `}</span>
                {typeof v === 'object' && v !== null ? (
                  <JsonTree value={v} depth={depth + 1} />
                ) : (
                  <span className="text-muted-foreground">{formatPrimitive(v)}</span>
                )}
              </div>
            ))}
            <span>{closed}</span>
          </div>
        )}
      </div>
    );
  }

  return <span className="text-muted-foreground">{formatPrimitive(value)}</span>;
}

function formatPrimitive(v: unknown): string {
  if (v === null) return 'null';
  if (typeof v === 'string') return `"${v}"`;
  return String(v);
}
