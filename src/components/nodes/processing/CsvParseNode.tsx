import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const CsvParseNode = memo(function CsvParseNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const result = nodeData.outputs.result;
  const arr = Array.isArray(result) ? result : [];
  const preview = arr.length > 0 ? `${arr.length} row(s)` : '—';

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm">
        {preview}
      </div>
    </BaseNode>
  );
});
