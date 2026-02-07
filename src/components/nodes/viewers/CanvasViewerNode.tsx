import React, { memo, useRef, useEffect } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const CanvasViewerNode = memo(function CanvasViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const url = nodeData.outputs._display;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isImageUrl = typeof url === 'string' && (url.startsWith('http') || url.startsWith('blob:') || url.startsWith('data:'));

  useEffect(() => {
    if (!isImageUrl || !canvasRef.current) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
    };
    img.src = url as string;
  }, [url, isImageUrl]);

  if (url == null || !isImageUrl) {
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="p-2 text-sm text-muted-foreground">— No image —</div>
      </BaseNode>
    );
  }

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="rounded overflow-hidden border border-border bg-muted/30 flex items-center justify-center min-h-[80px] max-h-[200px]">
        <canvas ref={canvasRef} className="max-w-full max-h-[180px] object-contain nodrag" />
      </div>
    </BaseNode>
  );
});
