import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const ImageResizeNode = memo(function ImageResizeNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const url = nodeData.outputs.value;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="rounded overflow-hidden border border-border bg-muted/30 max-h-20 flex items-center justify-center">
        {url ? (
          <img src={url as string} alt="" className="max-h-16 max-w-full object-contain" />
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </div>
    </BaseNode>
  );
});
