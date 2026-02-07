import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const CompositeViewerNode = memo(function CompositeViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const raw = nodeData.outputs._display;
  const items = Array.isArray(raw) ? raw : [raw];

  const cells = [items[0], items[1], items[2], items[3]].map((v, i) => (
    <div key={i} className="rounded border border-border bg-secondary/30 p-2 min-h-[40px] text-xs overflow-auto">
      {formatCell(v)}
    </div>
  ));

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="grid grid-cols-2 gap-1.5 max-w-[280px]">
        {cells}
      </div>
    </BaseNode>
  );
});

function formatCell(v: unknown): React.ReactNode {
  if (v == null || v === undefined) return '—';
  if (typeof v === 'string' && (v.startsWith('http') || v.startsWith('blob:') || v.startsWith('data:'))) {
    if (v.match(/\.(jpg|jpeg|png|gif|webp)/i) || v.startsWith('data:image')) {
      return <img src={v} alt="" className="max-h-16 max-w-full object-contain" />;
    }
  }
  if (typeof v === 'object') return JSON.stringify(v).slice(0, 80) + (JSON.stringify(v).length > 80 ? '…' : '');
  return String(v);
}
