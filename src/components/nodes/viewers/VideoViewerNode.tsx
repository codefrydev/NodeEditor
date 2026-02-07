import React, { memo, useRef, useCallback } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause } from 'lucide-react';

export const VideoViewerNode = memo(function VideoViewerNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;
  const url = nodeData.outputs._display;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const isVideoUrl = typeof url === 'string' && (url.startsWith('http') || url.startsWith('blob:') || url.startsWith('data:'));
  React.useEffect(() => setLoadError(null), [url]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => setLoadError('Cannot play this source (e.g. YouTube links need embed)'));
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  }, []);

  const onTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (video) setCurrentTime(video.currentTime);
  }, []);

  const onLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (video) setDuration(video.duration);
  }, []);

  const onSeek = useCallback((value: number[]) => {
    const t = value[0];
    const video = videoRef.current;
    if (video) {
      video.currentTime = t;
      setCurrentTime(t);
    }
  }, []);

  const onEnded = useCallback(() => setPlaying(false), []);

  if (url == null || !isVideoUrl) {
    return (
      <BaseNode id={id} data={nodeData} selected={selected}>
        <div className="p-2 text-sm text-muted-foreground">— No video —</div>
      </BaseNode>
    );
  }

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="space-y-2">
        {loadError && (
          <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-1 rounded">
            {loadError}
          </div>
        )}
        <div className="rounded overflow-hidden border border-border bg-black aspect-video max-h-40">
          <video
            ref={videoRef}
            src={url}
            className="w-full h-full object-contain nodrag"
            onTimeUpdate={onTimeUpdate}
            onLoadedMetadata={onLoadedMetadata}
            onEnded={onEnded}
            onError={() => setLoadError('Video failed to load (use a direct video URL)')}
            playsInline
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-8 w-8 p-0 nodrag" onClick={togglePlay}>
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={0.1}
            onValueChange={onSeek}
            className="flex-1 py-1 nodrag"
          />
        </div>
        <div className="text-xs text-muted-foreground">
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      </div>
    </BaseNode>
  );
});

function formatTime(s: number): string {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}
