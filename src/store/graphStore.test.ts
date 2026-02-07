import { describe, it, expect, beforeEach } from 'vitest';
import { useGraphStore } from './graphStore';

describe('graphStore', () => {
  beforeEach(() => {
    useGraphStore.getState().clearGraph();
  });

  describe('addNode', () => {
    it('adds a node of the given type at position', () => {
      const { addNode, nodes } = useGraphStore.getState();
      expect(nodes).toHaveLength(0);
      addNode('numberInput', { x: 100, y: 200 });
      expect(useGraphStore.getState().nodes).toHaveLength(1);
      const node = useGraphStore.getState().nodes[0];
      expect(node.type).toBe('numberInput');
      expect(node.position).toEqual({ x: 100, y: 200 });
      expect(node.data.type).toBe('numberInput');
      expect(node.data.props).toBeDefined();
      expect(node.data.outputs).toEqual({});
    });
  });

  describe('removeNode', () => {
    it('removes the node and connected edges', () => {
      const { addNode, onConnect, removeNode } = useGraphStore.getState();
      addNode('numberInput', { x: 0, y: 0 });
      addNode('numberInput', { x: 100, y: 0 });
      addNode('mathAdd', { x: 200, y: 0 });
      const [n1, n2, n3] = useGraphStore.getState().nodes;
      onConnect({ source: n1.id, sourceHandle: 'value', target: n3.id, targetHandle: 'a' });
      onConnect({ source: n2.id, sourceHandle: 'value', target: n3.id, targetHandle: 'b' });
      expect(useGraphStore.getState().edges).toHaveLength(2);
      removeNode(n2.id);
      expect(useGraphStore.getState().nodes).toHaveLength(2);
      expect(useGraphStore.getState().edges).toHaveLength(1);
    });
  });

  describe('updateNodeProps', () => {
    it('updates props for the given node', () => {
      const { addNode, updateNodeProps } = useGraphStore.getState();
      addNode('numberInput', { x: 0, y: 0 });
      const id = useGraphStore.getState().nodes[0].id;
      updateNodeProps(id, { value: 42 });
      expect(useGraphStore.getState().nodes[0].data.props).toMatchObject({ value: 42 });
    });
  });

  describe('exportGraph / importGraph', () => {
    it('exportGraph returns JSON with nodes and edges', () => {
      const { addNode, exportGraph } = useGraphStore.getState();
      addNode('numberInput', { x: 0, y: 0 });
      const json = exportGraph();
      const parsed = JSON.parse(json);
      expect(Array.isArray(parsed.nodes)).toBe(true);
      expect(Array.isArray(parsed.edges)).toBe(true);
      expect(parsed.nodes).toHaveLength(1);
    });

    it('importGraph with valid payload updates state and returns true', () => {
      const payload = {
        nodes: [
          {
            id: 'x',
            type: 'numberInput',
            position: { x: 0, y: 0 },
            data: { type: 'numberInput', props: { value: 1 }, outputs: {} },
          },
        ],
        edges: [],
      };
      const result = useGraphStore.getState().importGraph(JSON.stringify(payload));
      expect(result).toBe(true);
      expect(useGraphStore.getState().nodes).toHaveLength(1);
      expect(useGraphStore.getState().nodes[0].id).toBe('x');
    });

    it('importGraph with invalid payload returns false and does not change state', () => {
      const { addNode } = useGraphStore.getState();
      addNode('numberInput', { x: 0, y: 0 });
      const before = useGraphStore.getState().nodes.length;

      expect(useGraphStore.getState().importGraph('not json')).toBe(false);
      expect(useGraphStore.getState().importGraph('{}')).toBe(false);
      expect(useGraphStore.getState().importGraph(JSON.stringify({ nodes: null, edges: [] }))).toBe(false);
      expect(useGraphStore.getState().importGraph(JSON.stringify({ nodes: [], edges: 'x' }))).toBe(false);

      expect(useGraphStore.getState().nodes.length).toBe(before);
    });
  });

  describe('removeNodes', () => {
    it('removes multiple nodes and their edges', () => {
      const { addNode, onConnect, removeNodes } = useGraphStore.getState();
      addNode('numberInput', { x: 0, y: 0 });
      addNode('numberInput', { x: 100, y: 0 });
      addNode('mathAdd', { x: 200, y: 0 });
      const [n1, n2, n3] = useGraphStore.getState().nodes;
      onConnect({ source: n1.id, sourceHandle: 'value', target: n3.id, targetHandle: 'a' });
      onConnect({ source: n2.id, sourceHandle: 'value', target: n3.id, targetHandle: 'b' });
      removeNodes([n1.id, n3.id]);
      expect(useGraphStore.getState().nodes).toHaveLength(1);
      expect(useGraphStore.getState().nodes[0].id).toBe(n2.id);
      expect(useGraphStore.getState().edges).toHaveLength(0);
    });
  });
});
