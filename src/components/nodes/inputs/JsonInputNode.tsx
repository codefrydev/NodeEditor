import React, { memo, useCallback, useRef, useState } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import { NodeData, useGraphStore } from '@/store/graphStore';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FileJson, Link as LinkIcon, Type } from 'lucide-react';

export const JsonInputNode = memo(function JsonInputNode({ id, data, selected }: NodeProps) {
  const updateNodeProps = useGraphStore((state) => state.updateNodeProps);
  const nodeData = data as NodeData;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const source = String(nodeData.props.source ?? 'paste');
  const value = String(nodeData.props.value ?? '{}');
  const fetchUrl = String(nodeData.props.fetchUrl ?? '');
  const [fetchError, setFetchError] = useState<string | null>(null);

  const handlePasteChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      updateNodeProps(id, { value: e.target.value, source: 'paste' });
    },
    [id, updateNodeProps]
  );

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        updateNodeProps(id, { value: text, source: 'file' });
      } catch (err) {
        updateNodeProps(id, { value: JSON.stringify({ error: String(err) }), source: 'file' });
      }
      e.target.value = '';
    },
    [id, updateNodeProps]
  );

  const handleFetch = useCallback(async () => {
    if (!fetchUrl.trim()) return;
    setFetchError(null);
    try {
      const res = await fetch(fetchUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      updateNodeProps(id, { value: text, source: 'url' });
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : String(err));
    }
  }, [fetchUrl, id, updateNodeProps]);

  const handleFetchUrlChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      updateNodeProps(id, { fetchUrl: e.target.value });
      setFetchError(null);
    },
    [id, updateNodeProps]
  );

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-2">
        <div className="flex gap-1">
          <Button
            type="button"
            variant={source === 'paste' ? 'secondary' : 'ghost'}
            size="sm"
            className="flex-1 h-7 nodrag"
            onClick={() => updateNodeProps(id, { source: 'paste' })}
          >
            <Type className="w-3 h-3 mr-0.5" />
            Paste
          </Button>
          <Button
            type="button"
            variant={source === 'file' ? 'secondary' : 'ghost'}
            size="sm"
            className="flex-1 h-7 nodrag"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileJson className="w-3 h-3 mr-0.5" />
            File
          </Button>
          <Button
            type="button"
            variant={source === 'url' ? 'secondary' : 'ghost'}
            size="sm"
            className="flex-1 h-7 nodrag"
            onClick={() => updateNodeProps(id, { source: 'url' })}
          >
            <LinkIcon className="w-3 h-3 mr-0.5" />
            URL
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFileChange}
        />
        {source === 'paste' && (
          <Textarea
            value={value}
            onChange={handlePasteChange}
            placeholder='{"key": "value"}'
            className="text-xs font-mono bg-secondary border-border min-h-[60px] resize-none nodrag"
          />
        )}
        {source === 'file' && (
          <p className="text-xs text-muted-foreground">Select a JSON file above, or switch to Paste/URL.</p>
        )}
        {source === 'url' && (
          <div className="space-y-1">
            <Input
              value={fetchUrl}
              onChange={handleFetchUrlChange}
              placeholder="https://api.example.com/data.json"
              className="h-8 text-sm nodrag"
            />
            <Button type="button" size="sm" variant="outline" className="w-full h-7 nodrag" onClick={handleFetch}>
              Fetch JSON
            </Button>
            {fetchError && <p className="text-xs text-destructive">{fetchError}</p>}
            {value !== '{}' && !fetchError && (
              <pre className="text-xs overflow-auto max-h-20 mt-1 p-1 rounded bg-secondary">{value.slice(0, 100)}…</pre>
            )}
          </div>
        )}
      </div>
    </BaseNode>
  );
});
