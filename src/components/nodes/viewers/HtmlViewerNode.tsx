import React, { memo } from 'react';
import DOMPurify from 'dompurify';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const HtmlViewerNode = memo(function HtmlViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      {selected && (
        <div className="mb-1 px-2 py-1 rounded bg-amber-500/15 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-400">
          User HTML is rendered here. Use only trusted content.
        </div>
      )}
      <div className="viewer-preview p-2 text-sm">
        {nodeData.outputs._display !== undefined ? (
          <div
            className="prose prose-sm prose-invert max-w-none"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(String(nodeData.outputs._display)),
            }}
          />
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    </BaseNode>
  );
});
