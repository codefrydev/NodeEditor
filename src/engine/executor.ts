import { Node, Edge } from '@xyflow/react';
import { NodeData } from '@/store/graphStore';
import { getNodeDefinition } from '@/nodes/registry';
import { getByPath } from '@/lib/jsonPath';
import { toVec, vecAdd, vecScale } from '@/lib/vector';
import type { DataType } from '@/types/nodes';

function parseCSVLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && (delimiter.length === 1 ? c === delimiter : line.slice(i, i + delimiter.length) === delimiter)) {
      result.push(current.trim());
      current = '';
      if (delimiter.length > 1) i += delimiter.length - 1;
    } else {
      current += c;
    }
  }
  result.push(current.trim());
  return result;
}

// Topologically sort nodes based on edges
function topologicalSort(nodes: Node<NodeData>[], edges: Edge[]): Node<NodeData>[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const inDegree = new Map<string, number>();
  const adjacency = new Map<string, string[]>();

  // Initialize
  nodes.forEach((n) => {
    inDegree.set(n.id, 0);
    adjacency.set(n.id, []);
  });

  // Build graph
  edges.forEach((e) => {
    const targets = adjacency.get(e.source) || [];
    if (!targets.includes(e.target)) {
      targets.push(e.target);
      adjacency.set(e.source, targets);
      inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
    }
  });

  // Kahn's algorithm
  const queue: string[] = [];
  const result: Node<NodeData>[] = [];

  inDegree.forEach((degree, nodeId) => {
    if (degree === 0) queue.push(nodeId);
  });

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    const node = nodeMap.get(nodeId);
    if (node) result.push(node);

    const targets = adjacency.get(nodeId) || [];
    targets.forEach((targetId) => {
      const newDegree = (inDegree.get(targetId) || 0) - 1;
      inDegree.set(targetId, newDegree);
      if (newDegree === 0) queue.push(targetId);
    });
  }

  return result;
}

/** Normalize a value to either a scalar number or a signal (number[]). Matches SignalViewerNode toSamples rules. */
function toScalarOrSignal(value: unknown): { kind: 'scalar'; value: number } | { kind: 'signal'; data: number[] } {
  if (Array.isArray(value)) {
    const data = value.map((v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0));
    return data.length > 0 ? { kind: 'signal', data } : { kind: 'scalar', value: 0 };
  }
  if (value != null && typeof value === 'object' && 'value' in value && Array.isArray((value as { value: unknown }).value)) {
    return toScalarOrSignal((value as { value: unknown[] }).value);
  }
  if (value != null && typeof value === 'object' && 'x' in value && 'y' in value && typeof (value as { x: unknown }).x === 'number' && typeof (value as { y: unknown }).y === 'number') {
    const v = value as { x: number; y: number; z?: number; w?: number };
    const data = [v.x, v.y];
    if (typeof v.z === 'number') data.push(v.z);
    if (typeof v.w === 'number') data.push(v.w);
    return { kind: 'signal', data };
  }
  return { kind: 'scalar', value: Number(value ?? 0) };
}

/** Coerce a value to the target port type (numeric family: scalar broadcast, vector → first component). */
export function coerceToPortType(value: unknown, portType: DataType): unknown {
  switch (portType) {
    case 'number': {
      // Pass through arrays (signals) so processing nodes can do element-wise ops
      if (Array.isArray(value)) return value;
      if (value != null && typeof value === 'object' && 'value' in value && Array.isArray((value as { value: unknown }).value)) {
        return (value as { value: unknown[] }).value;
      }
      if (value != null && typeof value === 'object' && 'x' in value && typeof (value as { x: unknown }).x === 'number') {
        return (value as { x: number }).x;
      }
      return Number(value);
    }
    case 'vec2': {
      if (typeof value === 'number' && Number.isFinite(value)) {
        return { x: value, y: 0 };
      }
      const v2 = toVec(value);
      if (v2) return { x: v2.x ?? 0, y: v2.y ?? 0 };
      return { x: 0, y: 0 };
    }
    case 'vec3': {
      if (typeof value === 'number' && Number.isFinite(value)) {
        return { x: value, y: 0, z: 0 };
      }
      const v3 = toVec(value);
      if (v3) {
        const z = 'z' in v3 ? (v3 as { z: number }).z : 0;
        return { x: v3.x ?? 0, y: v3.y ?? 0, z };
      }
      return { x: 0, y: 0, z: 0 };
    }
    case 'vec4': {
      if (typeof value === 'number' && Number.isFinite(value)) {
        return { x: value, y: 0, z: 0, w: 1 };
      }
      const v4 = toVec(value);
      if (v4) {
        const z = 'z' in v4 ? (v4 as { z: number }).z : 0;
        const w = 'w' in v4 ? (v4 as { w: number }).w : 1;
        return { x: v4.x ?? 0, y: v4.y ?? 0, z, w };
      }
      return { x: 0, y: 0, z: 0, w: 1 };
    }
    default:
      return value;
  }
}

// Get input values for a node from connected nodes
function getInputValues(
  node: Node<NodeData>,
  nodes: Node<NodeData>[],
  edges: Edge[]
): Record<string, unknown> {
  const definition = getNodeDefinition(node.data.type);
  if (!definition) return {};

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const inputs: Record<string, unknown> = {};

  // Set default values
  definition.inputs.forEach((input) => {
    inputs[input.id] = input.defaultValue;
  });

  // Override with connected values
  edges
    .filter((e) => e.target === node.id)
    .forEach((e) => {
      const sourceNode = nodeMap.get(e.source);
      if (sourceNode && e.sourceHandle && e.targetHandle) {
        const sourceOutput = sourceNode.data.outputs[e.sourceHandle];
        if (sourceOutput !== undefined) {
          const targetInput = definition.inputs.find((inp) => inp.id === e.targetHandle);
          const portType = targetInput?.type ?? 'any';
          inputs[e.targetHandle] = coerceToPortType(sourceOutput, portType);
        }
      }
    });

  return inputs;
}

// Execute a single node; returns outputs or { _error: string } on failure
function executeNode(
  node: Node<NodeData>,
  inputs: Record<string, unknown>
): Record<string, unknown> {
  try {
    return executeNodeInner(node, inputs);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { _error: message };
  }
}

function executeNodeInner(
  node: Node<NodeData>,
  inputs: Record<string, unknown>
): Record<string, unknown> {
  const { type, props } = node.data;

  switch (type) {
    // Input nodes (when input port is connected, use it; else use props; Timer has no input port)
    case 'numberInput':
      return { value: inputs.value !== undefined && inputs.value !== null ? Number(inputs.value) : Number(props.value) || 0 };

    case 'textInput':
      return { value: inputs.value !== undefined && inputs.value !== null ? String(inputs.value) : String(props.value || '') };

    case 'htmlInput':
      return { value: inputs.value !== undefined && inputs.value !== null ? String(inputs.value) : String(props.value || '') };

    case 'jsonInput':
      if (inputs.value !== undefined && inputs.value !== null) {
        return { value: typeof inputs.value === 'object' ? inputs.value : JSON.parse(String(inputs.value)) };
      }
      try {
        return { value: JSON.parse(String(props.value || '{}')) };
      } catch {
        return { value: {} };
      }

    case 'timer':
      return { value: Date.now() };

    case 'fileImageInput':
      return { value: inputs.value !== undefined && inputs.value !== null ? inputs.value : props.url || null };

    case 'fileVideoInput':
      return { value: inputs.value !== undefined && inputs.value !== null ? inputs.value : props.url || null };

    case 'fileAudioInput':
      return { value: inputs.value !== undefined && inputs.value !== null ? inputs.value : props.url || null };

    case 'signalSource': {
      if (inputs.value !== undefined && inputs.value !== null) {
        return { value: inputs.value };
      }
      const wave = String(props.wave ?? 'sine');
      const length = Math.min(1024, Math.max(1, Number(props.length) || 64));
      const frequency = Number(props.frequency) || 1;
      const sampleRate = Number(props.sampleRate) || 64;
      const arr: number[] = [];
      for (let i = 0; i < length; i++) {
        const t = (i / sampleRate) * frequency * 2 * Math.PI;
        if (wave === 'sine') arr.push(Math.sin(t));
        else if (wave === 'cosine') arr.push(Math.cos(t));
        else arr.push((i / length) * 2 - 1);
      }
      return { value: arr };
    }

    case 'scheduler':
      return { value: inputs.value !== undefined && inputs.value !== null ? Number(inputs.value) : Number(props.tick ?? 0) };

    case 'anyInput':
      return { value: inputs.value !== undefined && inputs.value !== null ? inputs.value : props.value };

    // Math nodes (element-wise when input is signal)
    case 'mathAdd': {
      const aForm = toScalarOrSignal(inputs.a);
      const bForm = toScalarOrSignal(inputs.b);
      if (aForm.kind === 'scalar' && bForm.kind === 'scalar') {
        return { result: aForm.value + bForm.value };
      }
      const aArr = aForm.kind === 'signal' ? aForm.data : [aForm.value];
      const bArr = bForm.kind === 'signal' ? bForm.data : [bForm.value];
      const len = Math.max(aArr.length, bArr.length) || 1;
      const out: number[] = [];
      for (let i = 0; i < len; i++) {
        const av = aForm.kind === 'signal' ? aArr[i] ?? aForm.value : aForm.value;
        const bv = bForm.kind === 'signal' ? bArr[i] ?? bForm.value : bForm.value;
        out.push(av + bv);
      }
      return { result: out };
    }

    case 'mathSubtract': {
      const aForm = toScalarOrSignal(inputs.a);
      const bForm = toScalarOrSignal(inputs.b);
      if (aForm.kind === 'scalar' && bForm.kind === 'scalar') {
        return { result: aForm.value - bForm.value };
      }
      const aArr = aForm.kind === 'signal' ? aForm.data : [aForm.value];
      const bArr = bForm.kind === 'signal' ? bForm.data : [bForm.value];
      const len = Math.max(aArr.length, bArr.length) || 1;
      const out: number[] = [];
      for (let i = 0; i < len; i++) {
        const av = aForm.kind === 'signal' ? aArr[i] ?? aForm.value : aForm.value;
        const bv = bForm.kind === 'signal' ? bArr[i] ?? bForm.value : bForm.value;
        out.push(av - bv);
      }
      return { result: out };
    }

    case 'mathMultiply': {
      const aForm = toScalarOrSignal(inputs.a);
      const bForm = toScalarOrSignal(inputs.b);
      if (aForm.kind === 'scalar' && bForm.kind === 'scalar') {
        return { result: aForm.value * bForm.value };
      }
      const aArr = aForm.kind === 'signal' ? aForm.data : [aForm.value];
      const bArr = bForm.kind === 'signal' ? bForm.data : [bForm.value];
      const len = Math.max(aArr.length, bArr.length) || 1;
      const out: number[] = [];
      for (let i = 0; i < len; i++) {
        const av = aForm.kind === 'signal' ? aArr[i] ?? aForm.value : aForm.value;
        const bv = bForm.kind === 'signal' ? bArr[i] ?? bForm.value : bForm.value;
        out.push(av * bv);
      }
      return { result: out };
    }

    case 'mathDivide': {
      const aForm = toScalarOrSignal(inputs.a);
      const bForm = toScalarOrSignal(inputs.b);
      if (aForm.kind === 'scalar' && bForm.kind === 'scalar') {
        const divisor = bForm.value;
        return { result: divisor !== 0 ? aForm.value / divisor : 0 };
      }
      const aArr = aForm.kind === 'signal' ? aForm.data : [aForm.value];
      const bArr = bForm.kind === 'signal' ? bForm.data : [bForm.value];
      const len = Math.max(aArr.length, bArr.length) || 1;
      const out: number[] = [];
      for (let i = 0; i < len; i++) {
        const av = aForm.kind === 'signal' ? aArr[i] ?? aForm.value : aForm.value;
        const bv = bForm.kind === 'signal' ? bArr[i] ?? bForm.value : bForm.value;
        out.push(bv !== 0 ? av / bv : 0);
      }
      return { result: out };
    }

    case 'mathSin': {
      const form = toScalarOrSignal(inputs.value);
      if (form.kind === 'scalar') return { result: Math.sin(form.value) };
      return { result: form.data.map((v) => Math.sin(v)) };
    }

    case 'mathCos': {
      const form = toScalarOrSignal(inputs.value);
      if (form.kind === 'scalar') return { result: Math.cos(form.value) };
      return { result: form.data.map((v) => Math.cos(v)) };
    }

    case 'mathTan': {
      const form = toScalarOrSignal(inputs.value);
      if (form.kind === 'scalar') return { result: Math.tan(form.value) };
      return { result: form.data.map((v) => Math.tan(v)) };
    }

    // String nodes
    case 'stringTemplate': {
      const template = String(inputs.template || '');
      const key = String(props.key || 'value');
      const value = inputs.value;
      const result = template.replace(
        new RegExp(`\\{\\{${key}\\}\\}`, 'g'),
        String(value ?? '')
      );
      return { result };
    }

    case 'stringConcat':
      return { result: String(inputs.a || '') + String(inputs.b || '') };

    case 'toHtml':
      return { html: String(inputs.text || '') };

    case 'formatTime': {
      const ms = Number(inputs.value ?? 0);
      const format = String(props.format ?? 'datetime');
      const d = new Date(Number.isFinite(ms) ? ms : NaN);
      if (isNaN(d.getTime())) return { result: '—' };
      if (format === 'iso') return { result: d.toISOString() };
      if (format === 'date') return { result: d.toLocaleDateString() };
      if (format === 'time') return { result: d.toLocaleTimeString() };
      return { result: d.toLocaleString() };
    }

    case 'jsonPath': {
      const pathStr = String(inputs.path ?? props.path ?? '$');
      const result = getByPath(inputs.data, pathStr);
      return { result };
    }

    case 'csvParse': {
      const text = String(inputs.text ?? '');
      const hasHeader = props.hasHeader !== false;
      const delimiter = String(props.delimiter ?? ',').replace(/\\t/g, '\t');
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length === 0) return { result: [] };
      const headers = hasHeader
        ? parseCSVLine(lines[0], delimiter)
        : lines[0].split(delimiter).map((_, i) => `col${i}`);
      const start = hasHeader ? 1 : 0;
      const result = lines.slice(start).map((line) => {
        const values = parseCSVLine(line, delimiter);
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => {
          obj[h] = values[i] ?? '';
        });
        return obj;
      });
      return { result };
    }

    case 'logicCompare': {
      const aForm = toScalarOrSignal(inputs.a);
      const bForm = toScalarOrSignal(inputs.b);
      const op = String(props.operator ?? 'eq');
      const compare = (na: number, nb: number): number => {
        let out = false;
        if (op === 'eq') out = na === nb;
        else if (op === 'ne') out = na !== nb;
        else if (op === 'gt') out = na > nb;
        else if (op === 'gte') out = na >= nb;
        else if (op === 'lt') out = na < nb;
        else if (op === 'lte') out = na <= nb;
        return out ? 1 : 0;
      };
      if (aForm.kind === 'scalar' && bForm.kind === 'scalar') {
        return { result: compare(aForm.value, bForm.value) };
      }
      const aArr = aForm.kind === 'signal' ? aForm.data : [aForm.value];
      const bArr = bForm.kind === 'signal' ? bForm.data : [bForm.value];
      const len = Math.min(aArr.length, bArr.length) || 1;
      const out: number[] = [];
      for (let i = 0; i < len; i++) {
        const av = aForm.kind === 'signal' ? aArr[i]! : aForm.value;
        const bv = bForm.kind === 'signal' ? bArr[i]! : bForm.value;
        out.push(compare(av, bv));
      }
      return { result: out };
    }

    case 'logicBranch':
      return {
        result: inputs.condition ? inputs.thenValue : inputs.elseValue,
      };

    case 'logicClamp': {
      const form = toScalarOrSignal(inputs.value);
      const min = Number(inputs.min ?? 0);
      const max = Number(inputs.max ?? 100);
      if (form.kind === 'scalar') {
        return { result: Math.min(max, Math.max(min, form.value)) };
      }
      return {
        result: form.data.map((v) => Math.min(max, Math.max(min, v))),
      };
    }

    case 'logicSwitch': {
      const idx = Math.floor(Number(inputs.index ?? 0));
      const outs = [inputs.out0, inputs.out1, inputs.out2, inputs.out3];
      const result = outs[idx >= 0 && idx < outs.length ? idx : 0];
      return { result };
    }

    case 'stringReplace': {
      const text = String(inputs.text ?? '');
      const search = String(inputs.search ?? '');
      const replace = String(inputs.replace ?? '');
      const result = props.global
        ? text.split(search).join(replace)
        : text.replace(search, replace);
      return { result };
    }

    case 'regexReplace': {
      const text = String(inputs.text ?? '');
      const pattern = String(inputs.pattern ?? '');
      const replace = String(inputs.replace ?? '');
      try {
        const re = new RegExp(pattern, props.global ? 'g' : '');
        const result = text.replace(re, replace);
        return { result };
      } catch {
        return { _error: 'Invalid regex pattern' };
      }
    }

    case 'htmlInject': {
      let html = String(inputs.html ?? '');
      const data = (inputs.data as Record<string, unknown>) ?? {};
      Object.entries(data).forEach(([key, val]) => {
        html = html.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), String(val ?? ''));
      });
      return { html };
    }

    case 'htmlWrap': {
      const content = String(inputs.html ?? '');
      const tag = String(inputs.tag ?? 'div').replace(/[^a-zA-Z0-9]/g, '') || 'div';
      let attrs = '';
      try {
        const attrObj = typeof props.attributes === 'string' ? JSON.parse(props.attributes as string) : props.attributes;
        if (attrObj && typeof attrObj === 'object') {
          attrs = Object.entries(attrObj)
            .map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`)
            .join(' ');
        }
      } catch {
        // ignore
      }
      const result = attrs ? `<${tag} ${attrs}>${content}</${tag}>` : `<${tag}>${content}</${tag}>`;
      return { html: result };
    }

    case 'vec2Input': {
      if (inputs.value !== undefined && inputs.value !== null && typeof inputs.value === 'object' && 'x' in (inputs.value as object) && 'y' in (inputs.value as object)) {
        const v = inputs.value as { x?: number; y?: number };
        return { value: { x: Number(v.x ?? 0), y: Number(v.y ?? 0) } };
      }
      return {
        value: {
          x: Number(props.x ?? 0),
          y: Number(props.y ?? 0),
        },
      };
    }
    case 'vec3Input': {
      if (inputs.value !== undefined && inputs.value !== null && typeof inputs.value === 'object' && 'x' in (inputs.value as object) && 'y' in (inputs.value as object)) {
        const v = inputs.value as { x?: number; y?: number; z?: number };
        return { value: { x: Number(v.x ?? 0), y: Number(v.y ?? 0), z: Number(v.z ?? 0) } };
      }
      return {
        value: {
          x: Number(props.x ?? 0),
          y: Number(props.y ?? 0),
          z: Number(props.z ?? 0),
        },
      };
    }
    case 'vec4Input': {
      if (inputs.value !== undefined && inputs.value !== null && typeof inputs.value === 'object' && 'x' in (inputs.value as object) && 'y' in (inputs.value as object)) {
        const v = inputs.value as { x?: number; y?: number; z?: number; w?: number };
        return { value: { x: Number(v.x ?? 0), y: Number(v.y ?? 0), z: Number(v.z ?? 0), w: Number(v.w ?? 1) } };
      }
      return {
        value: {
          x: Number(props.x ?? 0),
          y: Number(props.y ?? 0),
          z: Number(props.z ?? 0),
          w: Number(props.w ?? 1),
        },
      };
    }

    case 'vecSplit': {
      const v = toVec(inputs.value);
      if (!v) return { x: 0, y: 0, z: 0, w: 0 };
      const out: Record<string, number> = {
        x: v.x ?? 0,
        y: v.y ?? 0,
        z: 'z' in v ? (v as { z: number }).z : 0,
        w: 'w' in v ? (v as { w: number }).w : 0,
      };
      return out;
    }
    case 'vecCombine2':
      return {
        value: {
          x: Number(inputs.x ?? 0),
          y: Number(inputs.y ?? 0),
        },
      };
    case 'vecCombine3':
      return {
        value: {
          x: Number(inputs.x ?? 0),
          y: Number(inputs.y ?? 0),
          z: Number(inputs.z ?? 0),
        },
      };
    case 'vecCombine4':
      return {
        value: {
          x: Number(inputs.x ?? 0),
          y: Number(inputs.y ?? 0),
          z: Number(inputs.z ?? 0),
          w: Number(inputs.w ?? 1),
        },
      };
    case 'vecAdd': {
      const va = toVec(inputs.a);
      const vb = toVec(inputs.b);
      if (!va || !vb) return { value: { x: 0, y: 0 } };
      return { value: vecAdd(va, vb) };
    }
    case 'vecScale': {
      const vs = toVec(inputs.vector);
      const scale = Number(inputs.scale ?? 1);
      if (!vs) return { value: { x: 0, y: 0 } };
      return { value: vecScale(vs, scale) };
    }

    case 'imageResize':
      return { value: inputs.image ?? null };

    // Viewer nodes (no outputs, just display)
    case 'numberViewer':
    case 'textViewer':
    case 'htmlViewer':
    case 'jsonViewer':
    case 'timeViewer':
    case 'imageViewer':
    case 'videoViewer':
    case 'audioViewer':
    case 'canvasViewer':
    case 'signalViewer':
      return { _display: inputs.value ?? inputs.html ?? inputs.data };
    case 'universalViewer':
      return { _display: inputs.value };
    case 'vectorViewer':
      return { _display: inputs.value };
    case 'compositeViewer':
      return { _display: [inputs.a, inputs.b, inputs.c, inputs.d] };

    default:
      return {};
  }
}

const SLOW_NODE_MS = 100;

// Execute entire graph
export function executeGraph(
  nodes: Node<NodeData>[],
  edges: Edge[],
  updateNodeOutputs: (nodeId: string, outputs: Record<string, unknown>) => void,
  onCycleDetected?: (nodeIds: string[]) => void,
  onSlowNode?: (nodeId: string, type: string, ms: number) => void
): void {
  const sortedNodes = topologicalSort(nodes, edges);
  const sortedIds = new Set(sortedNodes.map((n) => n.id));
  const nodeIdsInCycle = nodes.filter((n) => !sortedIds.has(n.id)).map((n) => n.id);
  if (onCycleDetected) {
    onCycleDetected(nodeIdsInCycle);
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, { ...n }]));

  // Execute nodes in order
  sortedNodes.forEach((node) => {
    const currentNode = nodeMap.get(node.id);
    if (!currentNode) return;

    const start = performance.now();
    const inputs = getInputValues(currentNode, Array.from(nodeMap.values()), edges);
    const outputs = executeNode(currentNode, inputs);
    const ms = performance.now() - start;
    if (ms > SLOW_NODE_MS && onSlowNode) {
      onSlowNode(node.id, node.data.type, ms);
    }

    // Clear previous error when execution succeeds
    const outputsToStore = outputs._error !== undefined ? outputs : { ...outputs, _error: undefined };
    updateNodeOutputs(node.id, outputsToStore);

    // Update local map for subsequent nodes
    nodeMap.set(node.id, {
      ...currentNode,
      data: { ...currentNode.data, outputs: outputsToStore },
    });
  });
}
