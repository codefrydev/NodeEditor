import React, { useCallback, useEffect, useRef, useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useGraphStore } from '@/store/graphStore';
import { useSchedulerStore } from '@/store/schedulerStore';
import { nodeTypes, GenericNode } from '@/components/nodes';
import { NodePalette } from '@/components/palette/NodePalette';
import { NodeInspector } from '@/components/editor/NodeInspector';
import { Toolbar } from '@/components/toolbar/Toolbar';
import { executeGraph } from '@/engine/executor';
import { getNodeDefinition } from '@/nodes/registry';
import { areTypesCompatible } from '@/types/nodes';
import type { Connection } from '@xyflow/react';
import type { DataType } from '@/types/nodes';

function Flow() {
  const nodes = useGraphStore((state) => state.nodes);
  const edges = useGraphStore((state) => state.edges);
  const pluginNodeTypes = useGraphStore((state) => state.pluginNodeTypes);
  const mergedNodeTypes = useMemo(
    () => ({
      ...nodeTypes,
      ...Object.fromEntries(pluginNodeTypes.map((t) => [t, GenericNode])),
    }),
    [pluginNodeTypes]
  );
  const onNodesChange = useGraphStore((state) => state.onNodesChange);
  const onEdgesChange = useGraphStore((state) => state.onEdgesChange);
  const onConnect = useGraphStore((state) => state.onConnect);
  const updateNodeOutputs = useGraphStore((state) => state.updateNodeOutputs);
  const setExecutionCycleNodeIds = useGraphStore((state) => state.setExecutionCycleNodeIds);
  const minimapVisible = useGraphStore((state) => state.minimapVisible);

  // Track the last execution to prevent infinite loops
  const lastPropsRef = useRef<string>('');
  const executionTimeoutRef = useRef<number | null>(null);
  
  // Create fingerprint of node props (not outputs) to track changes
  const propsFingerprint = useMemo(() => {
    return JSON.stringify(nodes.map(n => ({ id: n.id, type: n.type, props: n.data.props })));
  }, [nodes]);
  
  const edgesFingerprint = useMemo(() => JSON.stringify(edges), [edges]);
  
  // Execute graph when props or connections change
  useEffect(() => {
    const fingerprint = propsFingerprint + edgesFingerprint;
    
    if (fingerprint !== lastPropsRef.current && nodes.length > 0) {
      lastPropsRef.current = fingerprint;
      
      if (executionTimeoutRef.current) {
        clearTimeout(executionTimeoutRef.current);
      }
      
      executionTimeoutRef.current = window.setTimeout(() => {
        executeGraph(nodes, edges, updateNodeOutputs, setExecutionCycleNodeIds);
      }, 50);
    }
    
    return () => {
      if (executionTimeoutRef.current) {
        clearTimeout(executionTimeoutRef.current);
      }
    };
  }, [propsFingerprint, edgesFingerprint, nodes, edges, updateNodeOutputs, setExecutionCycleNodeIds]);

  // Scheduler: when playing, tick and run graph so scheduler nodes update
  const isPlaying = useSchedulerStore((s) => s.isPlaying);
  const incrementTick = useSchedulerStore((s) => s.incrementTick);
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      incrementTick();
      const tick = useSchedulerStore.getState().tick;
      const currentNodes = useGraphStore.getState().nodes;
      currentNodes
        .filter((n) => n.data.type === 'scheduler')
        .forEach((n) => useGraphStore.getState().updateNodeProps(n.id, { tick }));
      executeGraph(
        useGraphStore.getState().nodes,
        useGraphStore.getState().edges,
        useGraphStore.getState().updateNodeOutputs,
        useGraphStore.getState().setExecutionCycleNodeIds
      );
    }, 100);
    return () => clearInterval(id);
  }, [isPlaying, incrementTick]);

  // Live mode: run graph on a fixed interval (e.g. for time-dependent nodes)
  const liveMode = useGraphStore((state) => state.liveMode);
  useEffect(() => {
    if (!liveMode || nodes.length === 0) return;
    const id = setInterval(() => {
      executeGraph(
        useGraphStore.getState().nodes,
        useGraphStore.getState().edges,
        useGraphStore.getState().updateNodeOutputs,
        useGraphStore.getState().setExecutionCycleNodeIds
      );
    }, 60);
    return () => clearInterval(id);
  }, [liveMode, nodes.length]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);
  
  const addNode = useGraphStore((state) => state.addNode);
  const removeNodes = useGraphStore((state) => state.removeNodes);
  const undo = useGraphStore((state) => state.undo);
  const redo = useGraphStore((state) => state.redo);
  const undoStackLength = useGraphStore((state) => state.undoStackLength);
  const redoStackLength = useGraphStore((state) => state.redoStackLength);
  const { screenToFlowPosition } = useReactFlow();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const tagName = target?.tagName?.toLowerCase();
      const inInput = tagName === 'input' || tagName === 'textarea' || target?.isContentEditable;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (inInput) return;
        const selectedIds = nodes.filter((n) => n.selected).map((n) => n.id);
        if (selectedIds.length > 0) {
          e.preventDefault();
          removeNodes(selectedIds);
        }
        return;
      }
      if (e.key === 'z' && (e.metaKey || e.ctrlKey)) {
        if (inInput) return;
        e.preventDefault();
        if (e.shiftKey) {
          if (redoStackLength > 0) redo();
        } else {
          if (undoStackLength > 0) undo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nodes, removeNodes, undo, redo, undoStackLength, redoStackLength]);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addNode(type, position);
    },
    [addNode, screenToFlowPosition]
  );

  const isValidConnection = useCallback(
    (connection: Connection | { source: string; target: string; sourceHandle: string | null; targetHandle: string | null }) => {
      const sourceNode = nodes.find((n) => n.id === connection.source);
      const targetNode = nodes.find((n) => n.id === connection.target);
      if (!sourceNode || !targetNode) return false;
      const sourceDef = getNodeDefinition(sourceNode.data.type);
      const targetDef = getNodeDefinition(targetNode.data.type);
      if (!sourceDef || !targetDef) return false;
      const sourceHandleId = connection.sourceHandle ?? sourceDef.outputs[0]?.id;
      const targetHandleId = connection.targetHandle ?? targetDef.inputs[0]?.id;
      if (!sourceHandleId || !targetHandleId) return true;
      const sourcePort = sourceDef.outputs.find((p) => p.id === sourceHandleId);
      const targetPort = targetDef.inputs.find((p) => p.id === targetHandleId);
      const sourceType: DataType = sourcePort?.type ?? 'any';
      const targetType: DataType = targetPort?.type ?? 'any';
      return areTypesCompatible(sourceType, targetType);
    },
    [nodes]
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onDragOver={onDragOver}
      onDrop={onDrop}
      isValidConnection={isValidConnection}
      nodeTypes={mergedNodeTypes}
      connectionLineType={ConnectionLineType.SmoothStep}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      defaultEdgeOptions={{
        animated: true,
        style: { stroke: 'hsl(190, 95%, 55%)', strokeWidth: 2 },
      }}
      proOptions={{ hideAttribution: true }}
      className="bg-background"
    >
      <Background
        variant={BackgroundVariant.Dots}
        gap={20}
        size={1}
        color="hsl(220, 15%, 20%)"
      />
      <Controls className="!bg-card !border-border !rounded-lg !shadow-lg" />
      {minimapVisible && (
        <MiniMap
          nodeStrokeColor="hsl(190, 95%, 55%)"
          nodeColor="hsl(220, 18%, 12%)"
          nodeBorderRadius={8}
          maskColor="hsl(220, 20%, 6%, 0.8)"
          className="!bg-card !border-border !rounded-lg"
        />
      )}
    </ReactFlow>
  );
}

export function NodeEditor() {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <Toolbar />
      
      <div className="flex-1 flex overflow-hidden">
        <NodePalette />
        
        <div className="flex-1">
          <ReactFlowProvider>
            <Flow />
          </ReactFlowProvider>
        </div>

        <NodeInspector />
      </div>
    </div>
  );
}
