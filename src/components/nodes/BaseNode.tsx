import React, { useCallback } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { getNodeDefinition } from '@/nodes/registry';
import type { DataType } from '@/types/nodes';

export interface BaseNodeProps {
  id: string;
  data: NodeData;
  selected?: boolean;
  children?: React.ReactNode;
}

export function BaseNode({ id, data, selected, children }: BaseNodeProps) {
  const definition = getNodeDefinition(data.type);
  const removeNode = useGraphStore((state) => state.removeNode);
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);

  const previewCollapsed = Boolean(definition?.preview && data.props?.previewCollapsed);

  const togglePreviewCollapsed = useCallback(() => {
    updateNodeProps(id, { previewCollapsed: !previewCollapsed });
  }, [id, previewCollapsed, updateNodeProps]);

  if (!definition) return null;

  const getCategoryColor = () => {
    switch (definition.category) {
      case 'input':
        return 'border-l-port-text';
      case 'processing':
        return 'border-l-primary';
      case 'viewer':
        return 'border-l-port-html';
      case 'utility':
        return 'border-l-port-json';
      default:
        return 'border-l-muted';
    }
  };

  return (
    <div
      className={`node-card min-w-[180px] max-w-[280px] border-l-4 ${getCategoryColor()} ${selected ? 'selected' : ''}`}
    >
      <div className="node-header flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 min-w-0">
          {definition.preview && (
            <button
              type="button"
              className="p-0.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors nodrag shrink-0"
              onClick={togglePreviewCollapsed}
              title={previewCollapsed ? 'Expand preview' : 'Collapse preview'}
              aria-label={previewCollapsed ? 'Expand preview' : 'Collapse preview'}
            >
              {previewCollapsed ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}
          <span className="truncate">{definition.name}</span>
        </div>
        {selected && (
          <button
            className="p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
            onClick={() => removeNode(id)}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="p-3 space-y-3">
        {data.outputs._error != null && (
          <div className="rounded bg-destructive/15 text-destructive text-xs px-2 py-1.5 border border-destructive/30">
            Error: {String(data.outputs._error)}
          </div>
        )}
        {definition.inputs.map((input) => (
          <div key={input.id} className="flex items-center gap-2 relative">
            <Handle
              type="target"
              position={Position.Left}
              id={input.id}
              className={`!w-3 !h-3 !border-2 !rounded-full ${getHandleStyle(input.type)}`}
              style={{ left: -6 }}
            />
            <span className="text-xs text-muted-foreground ml-2">{input.name}</span>
          </div>
        ))}

        {previewCollapsed ? (
          <div className="text-xs text-muted-foreground italic py-1">Preview collapsed</div>
        ) : (
          children
        )}

        {definition.outputs.map((output) => (
          <div key={output.id} className="flex items-center justify-end gap-2 relative">
            <span className="text-xs text-muted-foreground mr-2">{output.name}</span>
            <Handle
              type="source"
              position={Position.Right}
              id={output.id}
              className={`!w-3 !h-3 !border-2 !rounded-full ${getHandleStyle(output.type)}`}
              style={{ right: -6 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function getHandleStyle(type: DataType): string {
  const colors: Record<DataType, string> = {
    number: '!border-port-number !bg-node-bg hover:!bg-port-number',
    text: '!border-port-text !bg-node-bg hover:!bg-port-text',
    html: '!border-port-html !bg-node-bg hover:!bg-port-html',
    image: '!border-port-image !bg-node-bg hover:!bg-port-image',
    video: '!border-port-video !bg-node-bg hover:!bg-port-video',
    audio: '!border-port-audio !bg-node-bg hover:!bg-port-audio',
    json: '!border-port-json !bg-node-bg hover:!bg-port-json',
    signal: '!border-port-signal !bg-node-bg hover:!bg-port-signal',
    vec2: '!border-port-vec2 !bg-node-bg hover:!bg-port-vec2',
    vec3: '!border-port-vec3 !bg-node-bg hover:!bg-port-vec3',
    vec4: '!border-port-vec4 !bg-node-bg hover:!bg-port-vec4',
    any: '!border-port-any !bg-node-bg hover:!bg-port-any',
  };
  return colors[type] || colors.any;
}
