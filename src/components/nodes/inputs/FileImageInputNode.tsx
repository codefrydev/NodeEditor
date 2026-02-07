import React, { memo, useCallback, useRef } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { previewService } from '@/services/previewService';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Upload, Link as LinkIcon } from 'lucide-react';

export const FileImageInputNode = memo(function FileImageInputNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const source = String(nodeData.props.source ?? 'file');
  const url = String(nodeData.props.url ?? '');

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const objectUrl = URL.createObjectURL(file);
      previewService.setNodeURL(id, objectUrl);
      updateNodeProps(id, { url: objectUrl, source: 'file' });
      e.target.value = '';
    },
    [id, updateNodeProps]
  );

  const handleUrlChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      updateNodeProps(id, { url: e.target.value, source: 'url' });
    },
    [id, updateNodeProps]
  );

  const toggleSource = useCallback(() => {
    const next = source === 'file' ? 'url' : 'file';
    updateNodeProps(id, { source: next, url: next === 'url' ? url : '' });
  }, [id, source, url, updateNodeProps]);

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-2">
        <div className="flex gap-1">
          <Button
            type="button"
            variant={source === 'file' ? 'secondary' : 'ghost'}
            size="sm"
            className="flex-1 h-8 nodrag"
            onClick={() => source !== 'file' && updateNodeProps(id, { source: 'file' })}
          >
            <Upload className="w-3.5 h-3.5 mr-1" />
            File
          </Button>
          <Button
            type="button"
            variant={source === 'url' ? 'secondary' : 'ghost'}
            size="sm"
            className="flex-1 h-8 nodrag"
            onClick={() => source !== 'url' && updateNodeProps(id, { source: 'url' })}
          >
            <LinkIcon className="w-3.5 h-3.5 mr-1" />
            URL
          </Button>
        </div>
        {source === 'file' ? (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full h-8 text-xs nodrag"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose image...
            </Button>
          </>
        ) : (
          <Input
            value={url}
            onChange={handleUrlChange}
            placeholder="https://..."
            className="h-8 text-sm bg-secondary border-border nodrag"
          />
        )}
        {url ? (
          <div className="rounded overflow-hidden border border-border bg-muted/30 max-h-24 flex items-center justify-center">
            <img src={url} alt="" className="max-h-20 max-w-full object-contain" />
          </div>
        ) : null}
      </div>
    </BaseNode>
  );
});
