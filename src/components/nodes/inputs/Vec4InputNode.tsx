import React, { memo, useCallback } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { Input } from '@/components/ui/input';

export const Vec4InputNode = memo(function Vec4InputNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;
  const x = Number(nodeData.props.x ?? 0);
  const y = Number(nodeData.props.y ?? 0);
  const z = Number(nodeData.props.z ?? 0);
  const w = Number(nodeData.props.w ?? 1);

  const setX = useCallback((v: number) => updateNodeProps(id, { x: v }), [id, updateNodeProps]);
  const setY = useCallback((v: number) => updateNodeProps(id, { y: v }), [id, updateNodeProps]);
  const setZ = useCallback((v: number) => updateNodeProps(id, { z: v }), [id, updateNodeProps]);
  const setW = useCallback((v: number) => updateNodeProps(id, { w: v }), [id, updateNodeProps]);

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="grid grid-cols-2 gap-1.5">
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground">X</span>
          <Input
            type="number"
            value={x}
            onChange={(e) => setX(parseFloat(e.target.value) || 0)}
            className="h-8 text-sm bg-secondary border-border nodrag"
          />
        </div>
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground">Y</span>
          <Input
            type="number"
            value={y}
            onChange={(e) => setY(parseFloat(e.target.value) || 0)}
            className="h-8 text-sm bg-secondary border-border nodrag"
          />
        </div>
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground">Z</span>
          <Input
            type="number"
            value={z}
            onChange={(e) => setZ(parseFloat(e.target.value) || 0)}
            className="h-8 text-sm bg-secondary border-border nodrag"
          />
        </div>
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground">W</span>
          <Input
            type="number"
            value={w}
            onChange={(e) => setW(parseFloat(e.target.value) || 1)}
            className="h-8 text-sm bg-secondary border-border nodrag"
          />
        </div>
      </div>
      <div className="mt-2 px-2 py-1 rounded bg-secondary/50 text-xs font-mono text-muted-foreground">
        ({x.toFixed(2)}, {y.toFixed(2)}, {z.toFixed(2)}, {w.toFixed(2)})
      </div>
    </BaseNode>
  );
});
