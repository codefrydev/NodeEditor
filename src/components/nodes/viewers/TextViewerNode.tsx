import React, { memo, useCallback } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const TextViewerNode = memo(function TextViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const { toast } = useToast();
  const text = nodeData.outputs._display !== undefined ? String(nodeData.outputs._display) : '';

  const handleCopy = useCallback(async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    toast({ title: 'Copied', description: 'Text copied to clipboard' });
  }, [text, toast]);

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-1">
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0 nodrag" onClick={handleCopy} disabled={!text}>
            <Copy className="w-3.5 h-3.5" />
          </Button>
        </div>
        <div className="viewer-preview p-2 text-sm break-words max-h-[150px] overflow-auto">
          {text || '—'}
        </div>
      </div>
    </BaseNode>
  );
});
