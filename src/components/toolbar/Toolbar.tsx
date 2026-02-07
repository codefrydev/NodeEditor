import React from 'react';
import { Save, Upload, Download, Trash2, Play, Pause, Undo2, Redo2, Package, Radio, Map, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGraphStore } from '@/store/graphStore';
import { useSchedulerStore } from '@/store/schedulerStore';
import { executeGraph } from '@/engine/executor';
import { loadPluginFromManifest } from '@/nodes/registry';
import { useToast } from '@/hooks/use-toast';

export function Toolbar() {
  const nodes = useGraphStore((state) => state.nodes);
  const edges = useGraphStore((state) => state.edges);
  const executionCycleNodeIds = useGraphStore((state) => state.executionCycleNodeIds);
  const saveGraph = useGraphStore((state) => state.saveGraph);
  const loadGraph = useGraphStore((state) => state.loadGraph);
  const clearGraph = useGraphStore((state) => state.clearGraph);
  const exportGraph = useGraphStore((state) => state.exportGraph);
  const importGraph = useGraphStore((state) => state.importGraph);
  const updateNodeOutputs = useGraphStore((state) => state.updateNodeOutputs);
  const setExecutionCycleNodeIds = useGraphStore((state) => state.setExecutionCycleNodeIds);
  const undo = useGraphStore((state) => state.undo);
  const redo = useGraphStore((state) => state.redo);
  const undoStackLength = useGraphStore((state) => state.undoStackLength);
  const redoStackLength = useGraphStore((state) => state.redoStackLength);
  const addPluginNodeTypes = useGraphStore((state) => state.addPluginNodeTypes);
  const isPlaying = useSchedulerStore((s) => s.isPlaying);
  const play = useSchedulerStore((s) => s.play);
  const pause = useSchedulerStore((s) => s.pause);
  const liveMode = useGraphStore((state) => state.liveMode);
  const setLiveMode = useGraphStore((state) => state.setLiveMode);
  const minimapVisible = useGraphStore((state) => state.minimapVisible);
  const setMinimapVisible = useGraphStore((state) => state.setMinimapVisible);

  const { toast } = useToast();

  const clearAllOutputs = useGraphStore((state) => state.clearAllOutputs);

  const handleRestart = () => {
    clearAllOutputs();
    const state = useGraphStore.getState();
    executeGraph(
      state.nodes,
      state.edges,
      state.updateNodeOutputs,
      state.setExecutionCycleNodeIds,
      (nodeId, type, ms) => {
        toast({
          title: 'Slow node',
          description: `Node "${type}" took ${Math.round(ms)}ms`,
          variant: 'destructive',
        });
      }
    );
    toast({
      title: 'Graph restarted',
      description: `Processed ${state.nodes.length} nodes`,
    });
  };

  /** @deprecated Use handleRestart. Kept for compatibility with HMR/cache. */
  const handleRun = handleRestart;

  const handleSave = () => {
    saveGraph();
    toast({
      title: 'Graph saved',
      description: 'Your graph has been saved locally',
    });
  };
  
  const handleLoad = () => {
    loadGraph();
    toast({
      title: 'Graph loaded',
      description: 'Your saved graph has been restored',
    });
  };
  
  const handleExport = () => {
    const json = exportGraph();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nodeflow-graph.json';
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: 'Graph exported',
      description: 'Download started',
    });
  };
  
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const text = await file.text();
        const success = importGraph(text);
        if (success) {
          toast({
            title: 'Graph imported',
            description: 'Your graph has been loaded',
          });
        } else {
          toast({
            title: 'Import failed',
            description: 'Invalid graph file',
            variant: 'destructive',
          });
        }
      }
    };
    input.click();
  };
  
  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the graph?')) {
      clearGraph();
      toast({
        title: 'Graph cleared',
        description: 'All nodes have been removed',
      });
    }
  };

  const handleLoadPlugin = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const text = await file.text();
        const types = loadPluginFromManifest(text);
        if (types.length > 0) {
          addPluginNodeTypes(types);
          toast({ title: 'Plugin loaded', description: `Registered ${types.length} node type(s)` });
        } else {
          toast({ title: 'Plugin invalid', description: 'No valid node definitions', variant: 'destructive' });
        }
      }
    };
    input.click();
  };

  return (
    <div className="flex flex-col">
      <div className="h-12 bg-card border-b border-border flex items-center justify-between px-4">
        {/* Left side - Title */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
            <h1 className="text-lg font-bold text-foreground">NodeFlow</h1>
          </div>
          <span className="text-sm text-muted-foreground">
            {nodes.length} nodes • {edges.length} connections
          </span>
        </div>
      
      {/* Right side - Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="default"
          size="sm"
          onClick={handleRestart}
          className="gap-2"
          title="Clear outputs and run graph"
        >
          <RotateCcw className="w-4 h-4" />
          Restart
        </Button>
        <Button
          variant={isPlaying ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => (isPlaying ? pause() : play())}
          title={isPlaying ? 'Pause timeline' : 'Play timeline'}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </Button>
        <Button
          variant={liveMode ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setLiveMode(!liveMode)}
          title={liveMode ? 'Stop Live (continuous run)' : 'Live mode: run graph every 60ms'}
        >
          <Radio className="w-4 h-4" />
        </Button>
        <Button
          variant={minimapVisible ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setMinimapVisible(!minimapVisible)}
          title={minimapVisible ? 'Hide minimap' : 'Show minimap'}
        >
          <Map className="w-4 h-4" />
        </Button>
        <div className="w-px h-6 bg-border mx-2" />

        <Button
          variant="ghost"
          size="sm"
          onClick={() => undo()}
          disabled={undoStackLength === 0}
          title="Undo"
        >
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => redo()}
          disabled={redoStackLength === 0}
          title="Redo"
        >
          <Redo2 className="w-4 h-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-2" />

        <Button variant="ghost" size="sm" onClick={handleSave} title="Save to browser">
          <Save className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={handleLoad} title="Load from browser">
          <Upload className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={handleExport} title="Export as JSON">
          <Download className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={handleImport} title="Import from JSON">
          <Upload className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={handleLoadPlugin} title="Load plugin (node pack)">
          <Package className="w-4 h-4" />
        </Button>
        <div className="w-px h-6 bg-border mx-2" />
        
        <Button variant="ghost" size="sm" onClick={handleClear} title="Clear graph">
          <Trash2 className="w-4 h-4 text-destructive" />
        </Button>
      </div>
      </div>
      {executionCycleNodeIds.length > 0 && (
        <div className="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/20 text-sm text-amber-700 dark:text-amber-400">
          Cycle detected; {executionCycleNodeIds.length} node(s) were not executed.
        </div>
      )}
    </div>
  );
}
