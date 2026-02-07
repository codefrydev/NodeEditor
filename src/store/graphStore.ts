import { create } from 'zustand';
import {
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';
import { getNodeDefinition } from '@/nodes/registry';
import { previewService } from '@/services/previewService';

// Node data structure for our custom nodes
export interface NodeData {
  type: string;
  props: Record<string, unknown>;
  outputs: Record<string, unknown>;
  [key: string]: unknown; // Index signature for React Flow compatibility
}

interface GraphState {
  nodes: Node<NodeData>[];
  edges: Edge[];

  /** Node IDs that were not executed due to being in a cycle (cleared each run) */
  executionCycleNodeIds: string[];

  /** When true, graph is executed on a fixed interval (Live mode). */
  liveMode: boolean;
  setLiveMode: (enabled: boolean) => void;

  /** When true, the minimap panel is visible in the corner of the flow. */
  minimapVisible: boolean;
  setMinimapVisible: (visible: boolean) => void;

  undoStackLength: number;
  redoStackLength: number;

  // Actions
  onNodesChange: (changes: NodeChange<Node<NodeData>>[]) => void;
  onEdgesChange: (changes: EdgeChange<Edge>[]) => void;
  onConnect: (connection: Connection) => void;

  addNode: (type: string, position: { x: number; y: number }) => void;
  removeNode: (nodeId: string) => void;
  removeNodes: (nodeIds: string[]) => void;
  updateNodeProps: (nodeId: string, props: Record<string, unknown>) => void;
  updateNodeOutputs: (nodeId: string, outputs: Record<string, unknown>) => void;
  setExecutionCycleNodeIds: (nodeIds: string[]) => void;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  saveGraph: () => void;
  loadGraph: () => void;
  clearGraph: () => void;
  exportGraph: () => string;
  importGraph: (json: string) => boolean;

  /** Clear all node outputs (for Restart: clean state then run). */
  clearAllOutputs: () => void;

  pluginNodeTypes: string[];
  addPluginNodeTypes: (types: string[]) => void;
}

// Fourier series example: f(t) = sin(ωt) + sin(2ωt)/2 + sin(3ωt)/3 (coordinates from nodeflow-graph.json)
const createSampleNodes = (): Node<NodeData>[] => [
  { id: 'timer1', type: 'timer', position: { x: -692.06, y: -383.06 }, data: { type: 'timer', props: { intervalMs: 50, running: true }, outputs: {} } },
  { id: 'scaleNum', type: 'numberInput', position: { x: -702.99, y: -77.94 }, data: { type: 'numberInput', props: { value: 0.00628 }, outputs: {} } },
  { id: 'mulAngle', type: 'mathMultiply', position: { x: -272.91, y: -267.88 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'sin1', type: 'mathSin', position: { x: 174, y: -300 }, data: { type: 'mathSin', props: {}, outputs: {} } },
  { id: 'num2', type: 'numberInput', position: { x: -266, y: 76 }, data: { type: 'numberInput', props: { value: 2 }, outputs: {} } },
  { id: 'mulAngle2', type: 'mathMultiply', position: { x: 180, y: -68 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'sin2', type: 'mathSin', position: { x: 472, y: -56 }, data: { type: 'mathSin', props: {}, outputs: {} } },
  { id: 'numH2', type: 'numberInput', position: { x: 468, y: 144 }, data: { type: 'numberInput', props: { value: 0.5 }, outputs: {} } },
  { id: 'mulTerm2', type: 'mathMultiply', position: { x: 770, y: 46 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'num3', type: 'numberInput', position: { x: -273.13, y: 332.28 }, data: { type: 'numberInput', props: { value: 3 }, outputs: {} } },
  { id: 'mulAngle3', type: 'mathMultiply', position: { x: 192.59, y: 203.52 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'sin3', type: 'mathSin', position: { x: 480.15, y: 344.26 }, data: { type: 'mathSin', props: {}, outputs: {} } },
  { id: 'numH3', type: 'numberInput', position: { x: 471.25, y: 554.84 }, data: { type: 'numberInput', props: { value: 0.333 }, outputs: {} } },
  { id: 'mulTerm3', type: 'mathMultiply', position: { x: 895.17, y: 368.8 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'add1', type: 'mathAdd', position: { x: 1058.15, y: -56.75 }, data: { type: 'mathAdd', props: {}, outputs: {} } },
  { id: 'add2', type: 'mathAdd', position: { x: 1355.88, y: 229.27 }, data: { type: 'mathAdd', props: {}, outputs: {} } },
  { id: 'signalViewer1', type: 'signalViewer', position: { x: 1702.66, y: 212.54 }, data: { type: 'signalViewer', props: { fill: true, style: 'line' }, outputs: {} } },
];

const createSampleEdges = (): Edge[] => [
  { id: 'e1', source: 'timer1', sourceHandle: 'value', target: 'mulAngle', targetHandle: 'a', animated: true },
  { id: 'e2', source: 'scaleNum', sourceHandle: 'value', target: 'mulAngle', targetHandle: 'b', animated: true },
  { id: 'e3', source: 'mulAngle', sourceHandle: 'result', target: 'sin1', targetHandle: 'value', animated: true },
  { id: 'e4', source: 'mulAngle', sourceHandle: 'result', target: 'mulAngle2', targetHandle: 'a', animated: true },
  { id: 'e5', source: 'num2', sourceHandle: 'value', target: 'mulAngle2', targetHandle: 'b', animated: true },
  { id: 'e6', source: 'mulAngle2', sourceHandle: 'result', target: 'sin2', targetHandle: 'value', animated: true },
  { id: 'e7', source: 'sin2', sourceHandle: 'result', target: 'mulTerm2', targetHandle: 'a', animated: true },
  { id: 'e8', source: 'numH2', sourceHandle: 'value', target: 'mulTerm2', targetHandle: 'b', animated: true },
  { id: 'e9', source: 'mulAngle', sourceHandle: 'result', target: 'mulAngle3', targetHandle: 'a', animated: true },
  { id: 'e10', source: 'num3', sourceHandle: 'value', target: 'mulAngle3', targetHandle: 'b', animated: true },
  { id: 'e11', source: 'mulAngle3', sourceHandle: 'result', target: 'sin3', targetHandle: 'value', animated: true },
  { id: 'e12', source: 'sin3', sourceHandle: 'result', target: 'mulTerm3', targetHandle: 'a', animated: true },
  { id: 'e13', source: 'numH3', sourceHandle: 'value', target: 'mulTerm3', targetHandle: 'b', animated: true },
  { id: 'e14', source: 'sin1', sourceHandle: 'result', target: 'add1', targetHandle: 'a', animated: true },
  { id: 'e15', source: 'mulTerm2', sourceHandle: 'result', target: 'add1', targetHandle: 'b', animated: true },
  { id: 'e16', source: 'add1', sourceHandle: 'result', target: 'add2', targetHandle: 'a', animated: true },
  { id: 'e17', source: 'mulTerm3', sourceHandle: 'result', target: 'add2', targetHandle: 'b', animated: true },
  { id: 'e18', source: 'add2', sourceHandle: 'result', target: 'signalViewer1', targetHandle: 'value', animated: true },
];

// Check if there's a saved graph, otherwise use sample
const getInitialState = (): { nodes: Node<NodeData>[]; edges: Edge[] } => {
  const saved = localStorage.getItem('nodeGraph_v2');
  if (saved) {
    try {
      const data = JSON.parse(saved);
      return { nodes: data.nodes || [], edges: data.edges || [] };
    } catch {
      return { nodes: createSampleNodes(), edges: createSampleEdges() };
    }
  }
  return { nodes: createSampleNodes(), edges: createSampleEdges() };
};

const MAX_UNDO = 50;

interface GraphSnapshot {
  nodes: Node<NodeData>[];
  edges: Edge[];
}

const initialState = getInitialState();

export const useGraphStore = create<GraphState>((set, get) => {
  let undoStack: GraphSnapshot[] = [];
  let redoStack: GraphSnapshot[] = [];

  function pushUndo() {
    const { nodes, edges } = get();
    undoStack.push(JSON.parse(JSON.stringify({ nodes, edges })));
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    redoStack = [];
    set({ undoStackLength: undoStack.length, redoStackLength: 0 });
  }

  return {
    nodes: initialState.nodes,
    edges: initialState.edges,
    executionCycleNodeIds: [],
    liveMode: false,
    setLiveMode: (enabled) => set({ liveMode: enabled }),
    minimapVisible: true,
    setMinimapVisible: (visible) => set({ minimapVisible: visible }),
    undoStackLength: 0,
    redoStackLength: 0,
    pluginNodeTypes: [],

    onNodesChange: (changes) => {
      const hasRemove = changes.some((c) => c.type === 'remove');
      if (hasRemove) {
        pushUndo();
      }
      set({
        nodes: applyNodeChanges(changes, get().nodes) as Node<NodeData>[],
      });
    },

    onEdgesChange: (changes) => {
      const hasRemove = changes.some((c) => c.type === 'remove');
      if (hasRemove) pushUndo();
      set({
        edges: applyEdgeChanges(changes, get().edges),
      });
    },

    onConnect: (connection) => {
      pushUndo();
      const filteredEdges = get().edges.filter(
        (e) => !(e.target === connection.target && e.targetHandle === connection.targetHandle)
      );
      set({
        edges: addEdge({ ...connection, animated: true }, filteredEdges),
      });
    },

    addNode: (type, position) => {
      const definition = getNodeDefinition(type);
      if (!definition) return;
      pushUndo();
      const newNode: Node<NodeData> = {
        id: uuidv4(),
        type,
        position,
        data: {
          type,
          props: { ...definition.defaultProps },
          outputs: {},
        },
      };
      set({ nodes: [...get().nodes, newNode] });
    },

    removeNode: (nodeId) => {
      previewService.revokeNode(nodeId);
      pushUndo();
      set({
        nodes: get().nodes.filter((n) => n.id !== nodeId),
        edges: get().edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      });
    },

    removeNodes: (nodeIds) => {
      if (nodeIds.length === 0) return;
      nodeIds.forEach((id) => previewService.revokeNode(id));
      pushUndo();
      const idSet = new Set(nodeIds);
      set({
        nodes: get().nodes.filter((n) => !idSet.has(n.id)),
        edges: get().edges.filter((e) => !idSet.has(e.source) && !idSet.has(e.target)),
      });
    },

    updateNodeProps: (nodeId, props) => {
      pushUndo();
      set({
        nodes: get().nodes.map((node) =>
          node.id === nodeId
            ? { ...node, data: { ...node.data, props: { ...node.data.props, ...props } } }
            : node
        ),
      });
    },
  
  updateNodeOutputs: (nodeId, outputs) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, outputs: { ...node.data.outputs, ...outputs } } }
          : node
      ),
    });
  },

  setExecutionCycleNodeIds: (nodeIds) => {
    set({ executionCycleNodeIds: nodeIds });
  },

  undo: () => {
    if (undoStack.length === 0) return;
    const prev = undoStack.pop()!;
    redoStack.push(JSON.parse(JSON.stringify({ nodes: get().nodes, edges: get().edges })));
    set({
      nodes: prev.nodes,
      edges: prev.edges,
      undoStackLength: undoStack.length,
      redoStackLength: redoStack.length,
    });
  },

  redo: () => {
    if (redoStack.length === 0) return;
    const next = redoStack.pop()!;
    undoStack.push(JSON.parse(JSON.stringify({ nodes: get().nodes, edges: get().edges })));
    set({
      nodes: next.nodes,
      edges: next.edges,
      undoStackLength: undoStack.length,
      redoStackLength: redoStack.length,
    });
  },

  canUndo: () => get().undoStackLength > 0,
  canRedo: () => get().redoStackLength > 0,

  saveGraph: () => {
    const { nodes, edges } = get();
    localStorage.setItem('nodeGraph_v2', JSON.stringify({ nodes, edges }));
  },

  loadGraph: () => {
    const saved = localStorage.getItem('nodeGraph_v2');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        set({ nodes: data.nodes || [], edges: data.edges || [] });
      } catch (e) {
        console.error('Failed to load graph:', e);
      }
    }
  },

  clearGraph: () => {
    previewService.revokeAll();
    set({ nodes: [], edges: [] });
    localStorage.removeItem('nodeGraph_v2');
  },

  exportGraph: () => {
    const { nodes, edges } = get();
    return JSON.stringify({ version: 1, nodes, edges }, null, 2);
  },

  addPluginNodeTypes: (types) => {
    set((state) => ({
      pluginNodeTypes: [...new Set([...state.pluginNodeTypes, ...types])],
    }));
  },

  importGraph: (json) => {
    try {
      const data = JSON.parse(json);
      if (data == null || typeof data !== 'object') {
        return false;
      }
      const version = data.version;
      const nodes = data.nodes;
      const edges = data.edges;
      if (version !== undefined && version !== 1) {
        // Future: migrate from older versions
      }
      if (!Array.isArray(nodes) || !Array.isArray(edges)) {
        return false;
      }
      const validNode = (n: unknown): n is Node<NodeData> =>
        n != null &&
        typeof n === 'object' &&
        typeof (n as Node<NodeData>).id === 'string' &&
        typeof (n as Node<NodeData>).type === 'string' &&
        typeof (n as Node<NodeData>).position === 'object' &&
        typeof (n as Node<NodeData>).data === 'object';
      const validEdge = (e: unknown): e is Edge =>
        e != null &&
        typeof e === 'object' &&
        typeof (e as Edge).source === 'string' &&
        typeof (e as Edge).target === 'string';
      if (!nodes.every(validNode) || !edges.every(validEdge)) {
        return false;
      }
      pushUndo();
      set({ nodes, edges: edges as Edge[] });
      return true;
    } catch (e) {
      console.error('Failed to import graph:', e);
      return false;
    }
  },

  clearAllOutputs: () => {
    set((state) => ({
      nodes: state.nodes.map((n) => ({
        ...n,
        data: { ...n.data, outputs: {} as Record<string, unknown> },
      })),
    }));
  },
  };
});
