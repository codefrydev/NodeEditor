import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

/** Shared component for mathAdd, mathSubtract, mathMultiply, mathDivide */
export const MathNode = memo(function MathNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm font-mono text-center">
        {nodeData.outputs.result !== undefined ? (
          <span className={Array.isArray(nodeData.outputs.result) ? 'text-muted-foreground' : 'text-primary'}>
            {(() => {
              const r = nodeData.outputs.result;
              if (Array.isArray(r)) return `signal (${r.length} samples)`;
              const num =
                r != null && typeof r === 'object' && 'x' in r && typeof (r as { x: unknown }).x === 'number'
                  ? (r as { x: number }).x
                  : Number(r);
              return Number.isFinite(num) ? num.toFixed(2) : '—';
            })()}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    </BaseNode>
  );
});
