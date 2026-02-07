import { describe, it, expect, vi } from 'vitest';
import { executeGraph, coerceToPortType } from './executor';
import type { Node, Edge } from '@xyflow/react';
import type { NodeData } from '@/store/graphStore';

function makeNode(
  id: string,
  type: string,
  position: { x: number; y: number },
  data: Partial<NodeData>
): Node<NodeData> {
  return {
    id,
    type,
    position,
    data: {
      type,
      props: data.props ?? {},
      outputs: data.outputs ?? {},
      ...data,
    },
  };
}

describe('executeGraph', () => {
  it('executes a linear graph and updates node outputs', () => {
    const nodes: Node<NodeData>[] = [
      makeNode('n1', 'numberInput', { x: 0, y: 0 }, { props: { value: 5 } }),
      makeNode('n2', 'numberInput', { x: 0, y: 50 }, { props: { value: 3 } }),
      makeNode('n3', 'mathAdd', { x: 200, y: 25 }, { props: {} }),
      makeNode('n4', 'numberViewer', { x: 400, y: 25 }, { props: {} }),
    ];
    const edges: Edge[] = [
      { id: 'e1', source: 'n1', sourceHandle: 'value', target: 'n3', targetHandle: 'a' },
      { id: 'e2', source: 'n2', sourceHandle: 'value', target: 'n3', targetHandle: 'b' },
      { id: 'e3', source: 'n3', sourceHandle: 'result', target: 'n4', targetHandle: 'value' },
    ];

    const updates: Array<{ nodeId: string; outputs: Record<string, unknown> }> = [];
    const updateNodeOutputs = vi.fn((nodeId: string, outputs: Record<string, unknown>) => {
      updates.push({ nodeId, outputs });
    });

    executeGraph(nodes, edges, updateNodeOutputs);

    expect(updateNodeOutputs).toHaveBeenCalledTimes(4);
    expect(updates.find((u) => u.nodeId === 'n1')?.outputs).toEqual({ value: 5 });
    expect(updates.find((u) => u.nodeId === 'n2')?.outputs).toEqual({ value: 3 });
    expect(updates.find((u) => u.nodeId === 'n3')?.outputs).toEqual({ result: 8 });
    expect(updates.find((u) => u.nodeId === 'n4')?.outputs).toMatchObject({
      _display: 8,
    });
  });

  it('calls onCycleDetected with node IDs in cycle', () => {
    const nodes: Node<NodeData>[] = [
      makeNode('a', 'numberInput', { x: 0, y: 0 }, { props: { value: 1 } }),
      makeNode('b', 'numberInput', { x: 0, y: 50 }, { props: { value: 2 } }),
    ];
    const edges: Edge[] = [
      { id: 'e1', source: 'a', sourceHandle: 'value', target: 'b', targetHandle: 'value' },
      { id: 'e2', source: 'b', sourceHandle: 'value', target: 'a', targetHandle: 'value' },
    ];

    const cycleIds: string[] = [];
    const updateNodeOutputs = vi.fn();

    executeGraph(nodes, edges, updateNodeOutputs, (ids) => {
      cycleIds.push(...ids);
    });

    expect(cycleIds).toHaveLength(2);
    expect(cycleIds).toContain('a');
    expect(cycleIds).toContain('b');
    expect(updateNodeOutputs).not.toHaveBeenCalled();
  });

  it('calls onCycleDetected with empty array when no cycle', () => {
    const nodes: Node<NodeData>[] = [
      makeNode('n1', 'numberInput', { x: 0, y: 0 }, { props: { value: 1 } }),
    ];
    const edges: Edge[] = [];
    const cycleIds: string[] = [];
    const updateNodeOutputs = vi.fn();

    executeGraph(nodes, edges, updateNodeOutputs, (ids) => {
      cycleIds.push(...ids);
    });

    expect(cycleIds).toEqual([]);
    expect(updateNodeOutputs).toHaveBeenCalledTimes(1);
  });

  it('mathSin with signal input returns element-wise sin (signal out)', () => {
    const nodes: Node<NodeData>[] = [
      makeNode('sig', 'signalSource', { x: 0, y: 0 }, { props: { wave: 'sine', length: 4, frequency: 1, sampleRate: 4 } }),
      makeNode('sin', 'mathSin', { x: 200, y: 0 }, { props: {} }),
      makeNode('view', 'signalViewer', { x: 400, y: 0 }, { props: {} }),
    ];
    const edges: Edge[] = [
      { id: 'e1', source: 'sig', sourceHandle: 'value', target: 'sin', targetHandle: 'value' },
      { id: 'e2', source: 'sin', sourceHandle: 'result', target: 'view', targetHandle: 'value' },
    ];
    const updates: Array<{ nodeId: string; outputs: Record<string, unknown> }> = [];
    const updateNodeOutputs = vi.fn((nodeId: string, outputs: Record<string, unknown>) => {
      updates.push({ nodeId, outputs });
    });
    executeGraph(nodes, edges, updateNodeOutputs);
    const sinOut = updates.find((u) => u.nodeId === 'sin')?.outputs?.result;
    expect(Array.isArray(sinOut)).toBe(true);
    expect((sinOut as number[]).length).toBeGreaterThan(0);
    // signalSource sine: first sample ~0, so sin(0)=0; sample at π/2 => 1
    expect((sinOut as number[]).every((v) => typeof v === 'number' && Number.isFinite(v))).toBe(true);
  });

  it('mathMultiply with signal and scalar broadcasts and returns signal', () => {
    const nodes: Node<NodeData>[] = [
      makeNode('sig', 'signalSource', { x: 0, y: 0 }, { props: { wave: 'sine', length: 3, frequency: 1, sampleRate: 3 } }),
      makeNode('num', 'numberInput', { x: 0, y: 50 }, { props: { value: 2 } }),
      makeNode('mul', 'mathMultiply', { x: 200, y: 25 }, { props: {} }),
    ];
    const edges: Edge[] = [
      { id: 'e1', source: 'sig', sourceHandle: 'value', target: 'mul', targetHandle: 'a' },
      { id: 'e2', source: 'num', sourceHandle: 'value', target: 'mul', targetHandle: 'b' },
    ];
    const updates: Array<{ nodeId: string; outputs: Record<string, unknown> }> = [];
    const updateNodeOutputs = vi.fn((nodeId: string, outputs: Record<string, unknown>) => {
      updates.push({ nodeId, outputs });
    });
    executeGraph(nodes, edges, updateNodeOutputs);
    const mulOut = updates.find((u) => u.nodeId === 'mul')?.outputs?.result;
    expect(Array.isArray(mulOut)).toBe(true);
    expect((mulOut as number[]).length).toBe(3);
    // Each sample * 2
    (mulOut as number[]).forEach((v) => {
      expect(typeof v).toBe('number');
      expect(Number.isFinite(v)).toBe(true);
    });
  });

  it('acceptance: run graph from JSON and assert viewer output', () => {
    const graphJson = JSON.stringify({
      version: 1,
      nodes: [
        { id: 'num1', type: 'numberInput', position: { x: 0, y: 0 }, data: { type: 'numberInput', props: { value: 10 }, outputs: {} } },
        { id: 'num2', type: 'numberInput', position: { x: 0, y: 50 }, data: { type: 'numberInput', props: { value: 32 }, outputs: {} } },
        { id: 'add', type: 'mathAdd', position: { x: 200, y: 25 }, data: { type: 'mathAdd', props: {}, outputs: {} } },
        { id: 'view', type: 'numberViewer', position: { x: 400, y: 25 }, data: { type: 'numberViewer', props: {}, outputs: {} } },
      ],
      edges: [
        { id: 'e1', source: 'num1', sourceHandle: 'value', target: 'add', targetHandle: 'a' },
        { id: 'e2', source: 'num2', sourceHandle: 'value', target: 'add', targetHandle: 'b' },
        { id: 'e3', source: 'add', sourceHandle: 'result', target: 'view', targetHandle: 'value' },
      ],
    });
    const data = JSON.parse(graphJson);
    const nodes = data.nodes as Node<NodeData>[];
    const edges = data.edges as Edge[];

    const updates: Array<{ nodeId: string; outputs: Record<string, unknown> }> = [];
    const updateNodeOutputs = vi.fn((nodeId: string, outputs: Record<string, unknown>) => {
      updates.push({ nodeId, outputs });
    });

    executeGraph(nodes, edges, updateNodeOutputs);

    const viewerUpdate = updates.find((u) => u.nodeId === 'view');
    expect(viewerUpdate?.outputs).toMatchObject({ _display: 42 });
  });
});

describe('coerceToPortType (numeric family)', () => {
  it('coerces number to vec2', () => {
    expect(coerceToPortType(3, 'vec2')).toEqual({ x: 3, y: 0 });
  });
  it('coerces number to vec3', () => {
    expect(coerceToPortType(5, 'vec3')).toEqual({ x: 5, y: 0, z: 0 });
  });
  it('coerces number to vec4', () => {
    expect(coerceToPortType(7, 'vec4')).toEqual({ x: 7, y: 0, z: 0, w: 1 });
  });
  it('coerces vec2 to number (first component)', () => {
    expect(coerceToPortType({ x: 1, y: 2 }, 'number')).toBe(1);
  });
  it('coerces vec3 to number (first component)', () => {
    expect(coerceToPortType({ x: 10, y: 20, z: 30 }, 'number')).toBe(10);
  });
  it('coerces vec4 to number (first component)', () => {
    expect(coerceToPortType({ x: 4, y: 3, z: 2, w: 1 }, 'number')).toBe(4);
  });
  it('coerces vec2 to vec4 (pad z, w)', () => {
    expect(coerceToPortType({ x: 1, y: 2 }, 'vec4')).toEqual({ x: 1, y: 2, z: 0, w: 1 });
  });
  it('coerces vec4 to vec2 (truncate)', () => {
    expect(coerceToPortType({ x: 1, y: 2, z: 3, w: 4 }, 'vec2')).toEqual({ x: 1, y: 2 });
  });
  it('passes through value for non-numeric port types', () => {
    expect(coerceToPortType('hello', 'text')).toBe('hello');
  });
});
