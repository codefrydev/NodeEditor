import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const NumberViewerNode = memo(function NumberViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const precision = Math.max(0, Math.min(20, Number(nodeData.props.precision) || 2));

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="viewer-preview p-3 text-center">
        <span className="text-2xl font-bold text-primary">
          {nodeData.outputs._display !== undefined
            ? (() => {
                const d = nodeData.outputs._display;
                const num =
                  d != null && typeof d === 'object' && 'x' in d && typeof (d as { x: unknown }).x === 'number'
                    ? (d as { x: number }).x
                    : Number(d);
                return Number.isFinite(num) ? num.toFixed(precision) : '—';
              })()
            : '—'}
        </span>
      </div>
    </BaseNode>
  );
});
