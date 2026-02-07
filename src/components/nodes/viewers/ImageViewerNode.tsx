import React, { memo, useCallback, useState } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, Download } from 'lucide-react';

export const ImageViewerNode = memo(function ImageViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const url = nodeData.outputs._display;
  const [zoom, setZoom] = useState(1);
  const isImageUrl = typeof url === 'string' && (url.startsWith('http') || url.startsWith('blob:') || url.startsWith('data:'));

  const handleZoomIn = useCallback(() => setZoom((z) => Math.min(z + 0.25, 3)), []);
  const handleZoomOut = useCallback(() => setZoom((z) => Math.max(z - 0.25, 0.25)), []);

  const handleDownload = useCallback(() => {
    if (!isImageUrl) return;
    const a = document.createElement('a');
    a.href = url as string;
    a.download = 'image.png';
    a.click();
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
      <div className="space-y-2">
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" className="h-7 nodrag" onClick={handleZoomOut}>
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="sm" className="h-7 nodrag" onClick={handleZoomIn}>
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="sm" className="h-7 nodrag" onClick={handleDownload}>
            <Download className="w-3.5 h-3.5" />
          </Button>
        </div>
        <div className="rounded overflow-hidden border border-border bg-muted/30 flex items-center justify-center min-h-[80px] max-h-[200px] overflow-auto">
          <img
            src={url as string}
            alt=""
            style={{ transform: `scale(${zoom})` }}
            className="max-w-full object-contain"
          />
        </div>
      </div>
    </BaseNode>
  );
});
