import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const HtmlInjectNode = memo(function HtmlInjectNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const html = nodeData.outputs.html;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-xs truncate max-w-full">
        {html !== undefined ? String(html).slice(0, 50) + (String(html).length > 50 ? '…' : '') : <span className="text-muted-foreground">—</span>}
      </div>
    </BaseNode>
  );
});
