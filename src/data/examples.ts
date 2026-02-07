/**
 * Predefined example graphs for the Examples section in the node palette.
 * Each example uses Lorem Picsum for images and the specified YouTube URL for video.
 */

import type { Node } from '@xyflow/react';
import type { NodeData } from '@/store/graphStore';
import type { Edge } from '@xyflow/react';

const LOREM_PICSUM_URL = 'https://picsum.photos/400/300';
const VIDEO_URL = 'https://youtu.be/zpjJC6SCoBU?si=swPXnetnxNiK8O3-';

export interface ExampleGraph {
  id: string;
  name: string;
  description: string;
  graph: { nodes: Node<NodeData>[]; edges: Edge[] };
}

// Fourier series: Timer → Multiply → Sin terms → Add → Signal Viewer
// Compact layout: ~220px horizontal step, ~70px vertical, fits in viewport
const fourierNodes: Node<NodeData>[] = [
  { id: 'timer1', type: 'timer', position: { x: 0, y: 0 }, data: { type: 'timer', props: { intervalMs: 50, running: true }, outputs: {} } },
  { id: 'scaleNum', type: 'numberInput', position: { x: 0, y: 70 }, data: { type: 'numberInput', props: { value: 0.00628 }, outputs: {} } },
  { id: 'mulAngle', type: 'mathMultiply', position: { x: 220, y: 35 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'sin1', type: 'mathSin', position: { x: 440, y: 0 }, data: { type: 'mathSin', props: {}, outputs: {} } },
  { id: 'num2', type: 'numberInput', position: { x: 0, y: 210 }, data: { type: 'numberInput', props: { value: 2 }, outputs: {} } },
  { id: 'mulAngle2', type: 'mathMultiply', position: { x: 440, y: 140 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'sin2', type: 'mathSin', position: { x: 660, y: 105 }, data: { type: 'mathSin', props: {}, outputs: {} } },
  { id: 'numH2', type: 'numberInput', position: { x: 550, y: 210 }, data: { type: 'numberInput', props: { value: 0.5 }, outputs: {} } },
  { id: 'mulTerm2', type: 'mathMultiply', position: { x: 660, y: 175 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'num3', type: 'numberInput', position: { x: 0, y: 350 }, data: { type: 'numberInput', props: { value: 3 }, outputs: {} } },
  { id: 'mulAngle3', type: 'mathMultiply', position: { x: 440, y: 280 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'sin3', type: 'mathSin', position: { x: 660, y: 315 }, data: { type: 'mathSin', props: {}, outputs: {} } },
  { id: 'numH3', type: 'numberInput', position: { x: 550, y: 350 }, data: { type: 'numberInput', props: { value: 0.333 }, outputs: {} } },
  { id: 'mulTerm3', type: 'mathMultiply', position: { x: 660, y: 340 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'add1', type: 'mathAdd', position: { x: 880, y: 50 }, data: { type: 'mathAdd', props: {}, outputs: {} } },
  { id: 'add2', type: 'mathAdd', position: { x: 880, y: 260 }, data: { type: 'mathAdd', props: {}, outputs: {} } },
  { id: 'signalViewer1', type: 'signalViewer', position: { x: 1100, y: 155 }, data: { type: 'signalViewer', props: { fill: true, style: 'line' }, outputs: {} } },
];

const fourierEdges: Edge[] = [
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

// Number flow: two numbers → Add → Number Viewer
const numberFlowNodes: Node<NodeData>[] = [
  { id: 'numA', type: 'numberInput', position: { x: 0, y: 0 }, data: { type: 'numberInput', props: { value: 10 }, outputs: {} } },
  { id: 'numB', type: 'numberInput', position: { x: 0, y: 80 }, data: { type: 'numberInput', props: { value: 32 }, outputs: {} } },
  { id: 'add', type: 'mathAdd', position: { x: 220, y: 40 }, data: { type: 'mathAdd', props: {}, outputs: {} } },
  { id: 'viewer', type: 'numberViewer', position: { x: 440, y: 40 }, data: { type: 'numberViewer', props: {}, outputs: {} } },
];

const numberFlowEdges: Edge[] = [
  { id: 'n1', source: 'numA', sourceHandle: 'value', target: 'add', targetHandle: 'a', animated: true },
  { id: 'n2', source: 'numB', sourceHandle: 'value', target: 'add', targetHandle: 'b', animated: true },
  { id: 'n3', source: 'add', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

// Text flow: two text inputs → String Concat → Text Viewer
const textFlowNodes: Node<NodeData>[] = [
  { id: 'textA', type: 'textInput', position: { x: 0, y: 0 }, data: { type: 'textInput', props: { value: 'Hello' }, outputs: {} } },
  { id: 'textB', type: 'textInput', position: { x: 0, y: 80 }, data: { type: 'textInput', props: { value: ' World' }, outputs: {} } },
  { id: 'concat', type: 'stringConcat', position: { x: 220, y: 40 }, data: { type: 'stringConcat', props: {}, outputs: {} } },
  { id: 'viewer', type: 'textViewer', position: { x: 440, y: 40 }, data: { type: 'textViewer', props: {}, outputs: {} } },
];

const textFlowEdges: Edge[] = [
  { id: 't1', source: 'textA', sourceHandle: 'value', target: 'concat', targetHandle: 'a', animated: true },
  { id: 't2', source: 'textB', sourceHandle: 'value', target: 'concat', targetHandle: 'b', animated: true },
  { id: 't3', source: 'concat', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

// HTML flow: HTML Input → Html Wrap → HTML Viewer
const htmlFlowNodes: Node<NodeData>[] = [
  { id: 'htmlIn', type: 'htmlInput', position: { x: 0, y: 0 }, data: { type: 'htmlInput', props: { value: '<span>Hello</span>' }, outputs: {} } },
  { id: 'wrap', type: 'htmlWrap', position: { x: 240, y: 0 }, data: { type: 'htmlWrap', props: { tag: 'div' }, outputs: {} } },
  { id: 'viewer', type: 'htmlViewer', position: { x: 480, y: 0 }, data: { type: 'htmlViewer', props: {}, outputs: {} } },
];

const htmlFlowEdges: Edge[] = [
  { id: 'h1', source: 'htmlIn', sourceHandle: 'value', target: 'wrap', targetHandle: 'html', animated: true },
  { id: 'h2', source: 'wrap', sourceHandle: 'html', target: 'viewer', targetHandle: 'html', animated: true },
];

// Logic: two numbers → Compare → Switch → two viewers
const logicFlowNodes: Node<NodeData>[] = [
  { id: 'numA', type: 'numberInput', position: { x: 0, y: 0 }, data: { type: 'numberInput', props: { value: 5 }, outputs: {} } },
  { id: 'numB', type: 'numberInput', position: { x: 0, y: 80 }, data: { type: 'numberInput', props: { value: 10 }, outputs: {} } },
  { id: 'compare', type: 'logicCompare', position: { x: 220, y: 40 }, data: { type: 'logicCompare', props: { operator: 'gt' }, outputs: {} } },
  { id: 'switch', type: 'logicSwitch', position: { x: 460, y: 40 }, data: { type: 'logicSwitch', props: {}, outputs: {} } },
  { id: 'textTrue', type: 'textInput', position: { x: 240, y: 160 }, data: { type: 'textInput', props: { value: 'A > B' }, outputs: {} } },
  { id: 'textFalse', type: 'textInput', position: { x: 240, y: 240 }, data: { type: 'textInput', props: { value: 'A ≤ B' }, outputs: {} } },
  { id: 'viewer', type: 'textViewer', position: { x: 700, y: 40 }, data: { type: 'textViewer', props: {}, outputs: {} } },
];

const logicFlowEdges: Edge[] = [
  { id: 'l1', source: 'numA', sourceHandle: 'value', target: 'compare', targetHandle: 'a', animated: true },
  { id: 'l2', source: 'numB', sourceHandle: 'value', target: 'compare', targetHandle: 'b', animated: true },
  { id: 'l3', source: 'compare', sourceHandle: 'result', target: 'switch', targetHandle: 'index', animated: true },
  { id: 'l4', source: 'textTrue', sourceHandle: 'value', target: 'switch', targetHandle: 'out1', animated: true },
  { id: 'l5', source: 'textFalse', sourceHandle: 'value', target: 'switch', targetHandle: 'out0', animated: true },
  { id: 'l6', source: 'switch', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

// Image: File/URL Image (Lorem Picsum) → Resize → Image Viewer
const imageFlowNodes: Node<NodeData>[] = [
  { id: 'imgIn', type: 'fileImageInput', position: { x: 0, y: 0 }, data: { type: 'fileImageInput', props: { source: 'url', url: LOREM_PICSUM_URL }, outputs: {} } },
  { id: 'resize', type: 'imageResize', position: { x: 260, y: 0 }, data: { type: 'imageResize', props: { width: 400, height: 300 }, outputs: {} } },
  { id: 'viewer', type: 'imageViewer', position: { x: 520, y: 0 }, data: { type: 'imageViewer', props: {}, outputs: {} } },
];

const imageFlowEdges: Edge[] = [
  { id: 'i1', source: 'imgIn', sourceHandle: 'value', target: 'resize', targetHandle: 'image', animated: true },
  { id: 'i2', source: 'resize', sourceHandle: 'value', target: 'viewer', targetHandle: 'value', animated: true },
];

// Video: File/URL Video (YouTube) → Video Viewer
const videoFlowNodes: Node<NodeData>[] = [
  { id: 'videoIn', type: 'fileVideoInput', position: { x: 0, y: 0 }, data: { type: 'fileVideoInput', props: { source: 'url', url: VIDEO_URL }, outputs: {} } },
  { id: 'viewer', type: 'videoViewer', position: { x: 280, y: 0 }, data: { type: 'videoViewer', props: {}, outputs: {} } },
];

const videoFlowEdges: Edge[] = [
  { id: 'v1', source: 'videoIn', sourceHandle: 'value', target: 'viewer', targetHandle: 'value', animated: true },
];

// JSON: JSON Input → JsonPath → JSON Viewer
const jsonFlowNodes: Node<NodeData>[] = [
  { id: 'jsonIn', type: 'jsonInput', position: { x: 0, y: 0 }, data: { type: 'jsonInput', props: { source: 'paste', value: '{"name":"NodeFlow","items":[1,2,3]}', fetchUrl: '' }, outputs: {} } },
  { id: 'path', type: 'jsonPath', position: { x: 260, y: 0 }, data: { type: 'jsonPath', props: { path: '$.items' }, outputs: {} } },
  { id: 'viewer', type: 'jsonViewer', position: { x: 520, y: 0 }, data: { type: 'jsonViewer', props: {}, outputs: {} } },
];

const jsonFlowEdges: Edge[] = [
  { id: 'j1', source: 'jsonIn', sourceHandle: 'value', target: 'path', targetHandle: 'data', animated: true },
  { id: 'j2', source: 'path', sourceHandle: 'result', target: 'viewer', targetHandle: 'data', animated: true },
];

// Timer → Format Time → Text Viewer (live clock)
const timeFormatNodes: Node<NodeData>[] = [
  { id: 'timer', type: 'timer', position: { x: 0, y: 0 }, data: { type: 'timer', props: { intervalMs: 1000, running: true }, outputs: {} } },
  { id: 'format', type: 'formatTime', position: { x: 220, y: 0 }, data: { type: 'formatTime', props: { format: 'datetime' }, outputs: {} } },
  { id: 'viewer', type: 'textViewer', position: { x: 440, y: 0 }, data: { type: 'textViewer', props: {}, outputs: {} } },
];

const timeFormatEdges: Edge[] = [
  { id: 'tf1', source: 'timer', sourceHandle: 'value', target: 'format', targetHandle: 'value', animated: true },
  { id: 'tf2', source: 'format', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

// Math chain: Number → Multiply → Divide → Number Viewer
const mathChainNodes: Node<NodeData>[] = [
  { id: 'num', type: 'numberInput', position: { x: 0, y: 0 }, data: { type: 'numberInput', props: { value: 100 }, outputs: {} } },
  { id: 'mul', type: 'numberInput', position: { x: 0, y: 80 }, data: { type: 'numberInput', props: { value: 2 }, outputs: {} } },
  { id: 'multiply', type: 'mathMultiply', position: { x: 220, y: 40 }, data: { type: 'mathMultiply', props: {}, outputs: {} } },
  { id: 'div', type: 'numberInput', position: { x: 220, y: 160 }, data: { type: 'numberInput', props: { value: 4 }, outputs: {} } },
  { id: 'divide', type: 'mathDivide', position: { x: 440, y: 100 }, data: { type: 'mathDivide', props: {}, outputs: {} } },
  { id: 'viewer', type: 'numberViewer', position: { x: 660, y: 100 }, data: { type: 'numberViewer', props: {}, outputs: {} } },
];

const mathChainEdges: Edge[] = [
  { id: 'mc1', source: 'num', sourceHandle: 'value', target: 'multiply', targetHandle: 'a', animated: true },
  { id: 'mc2', source: 'mul', sourceHandle: 'value', target: 'multiply', targetHandle: 'b', animated: true },
  { id: 'mc3', source: 'multiply', sourceHandle: 'result', target: 'divide', targetHandle: 'a', animated: true },
  { id: 'mc4', source: 'div', sourceHandle: 'value', target: 'divide', targetHandle: 'b', animated: true },
  { id: 'mc5', source: 'divide', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

// String Replace: Text + search + replace → Replace → Text Viewer
const stringReplaceNodes: Node<NodeData>[] = [
  { id: 'textIn', type: 'textInput', position: { x: 0, y: 0 }, data: { type: 'textInput', props: { value: 'Hello World' }, outputs: {} } },
  { id: 'search', type: 'textInput', position: { x: 0, y: 80 }, data: { type: 'textInput', props: { value: 'World' }, outputs: {} } },
  { id: 'replace', type: 'textInput', position: { x: 0, y: 160 }, data: { type: 'textInput', props: { value: 'NodeFlow' }, outputs: {} } },
  { id: 'node', type: 'stringReplace', position: { x: 260, y: 80 }, data: { type: 'stringReplace', props: {}, outputs: {} } },
  { id: 'viewer', type: 'textViewer', position: { x: 500, y: 80 }, data: { type: 'textViewer', props: {}, outputs: {} } },
];

const stringReplaceEdges: Edge[] = [
  { id: 'sr1', source: 'textIn', sourceHandle: 'value', target: 'node', targetHandle: 'text', animated: true },
  { id: 'sr2', source: 'search', sourceHandle: 'value', target: 'node', targetHandle: 'search', animated: true },
  { id: 'sr3', source: 'replace', sourceHandle: 'value', target: 'node', targetHandle: 'replace', animated: true },
  { id: 'sr4', source: 'node', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

// String Template: template + value → Text Viewer
const stringTemplateNodes: Node<NodeData>[] = [
  { id: 'tpl', type: 'textInput', position: { x: 0, y: 0 }, data: { type: 'textInput', props: { value: 'Hello, {{name}}!' }, outputs: {} } },
  { id: 'val', type: 'jsonInput', position: { x: 0, y: 80 }, data: { type: 'jsonInput', props: { source: 'paste', value: '{"name":"NodeFlow"}', fetchUrl: '' }, outputs: {} } },
  { id: 'template', type: 'stringTemplate', position: { x: 260, y: 40 }, data: { type: 'stringTemplate', props: {}, outputs: {} } },
  { id: 'viewer', type: 'textViewer', position: { x: 500, y: 40 }, data: { type: 'textViewer', props: {}, outputs: {} } },
];

const stringTemplateEdges: Edge[] = [
  { id: 'st1', source: 'tpl', sourceHandle: 'value', target: 'template', targetHandle: 'template', animated: true },
  { id: 'st2', source: 'val', sourceHandle: 'value', target: 'template', targetHandle: 'value', animated: true },
  { id: 'st3', source: 'template', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

// Logic Branch: condition → Branch (then/else) → Text Viewer
const logicBranchNodes: Node<NodeData>[] = [
  { id: 'num', type: 'numberInput', position: { x: 0, y: 0 }, data: { type: 'numberInput', props: { value: 42 }, outputs: {} } },
  { id: 'thenVal', type: 'textInput', position: { x: 0, y: 120 }, data: { type: 'textInput', props: { value: 'Positive' }, outputs: {} } },
  { id: 'elseVal', type: 'textInput', position: { x: 0, y: 200 }, data: { type: 'textInput', props: { value: 'Zero or negative' }, outputs: {} } },
  { id: 'branch', type: 'logicBranch', position: { x: 260, y: 100 }, data: { type: 'logicBranch', props: {}, outputs: {} } },
  { id: 'viewer', type: 'textViewer', position: { x: 500, y: 100 }, data: { type: 'textViewer', props: {}, outputs: {} } },
];

const logicBranchEdges: Edge[] = [
  { id: 'lb1', source: 'num', sourceHandle: 'value', target: 'branch', targetHandle: 'condition', animated: true },
  { id: 'lb2', source: 'thenVal', sourceHandle: 'value', target: 'branch', targetHandle: 'thenValue', animated: true },
  { id: 'lb3', source: 'elseVal', sourceHandle: 'value', target: 'branch', targetHandle: 'elseValue', animated: true },
  { id: 'lb4', source: 'branch', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

// Clamp: Number → Clamp (min/max) → Number Viewer
const clampNodes: Node<NodeData>[] = [
  { id: 'num', type: 'numberInput', position: { x: 0, y: 0 }, data: { type: 'numberInput', props: { value: 150 }, outputs: {} } },
  { id: 'min', type: 'numberInput', position: { x: 0, y: 80 }, data: { type: 'numberInput', props: { value: 0 }, outputs: {} } },
  { id: 'max', type: 'numberInput', position: { x: 0, y: 160 }, data: { type: 'numberInput', props: { value: 100 }, outputs: {} } },
  { id: 'clamp', type: 'logicClamp', position: { x: 240, y: 80 }, data: { type: 'logicClamp', props: {}, outputs: {} } },
  { id: 'viewer', type: 'numberViewer', position: { x: 460, y: 80 }, data: { type: 'numberViewer', props: {}, outputs: {} } },
];

const clampEdges: Edge[] = [
  { id: 'cl1', source: 'num', sourceHandle: 'value', target: 'clamp', targetHandle: 'value', animated: true },
  { id: 'cl2', source: 'min', sourceHandle: 'value', target: 'clamp', targetHandle: 'min', animated: true },
  { id: 'cl3', source: 'max', sourceHandle: 'value', target: 'clamp', targetHandle: 'max', animated: true },
  { id: 'cl4', source: 'clamp', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

// Signal Source → Signal Viewer (built-in waveform)
const signalSourceNodes: Node<NodeData>[] = [
  { id: 'sig', type: 'signalSource', position: { x: 0, y: 0 }, data: { type: 'signalSource', props: { wave: 'sine', length: 64, frequency: 1, sampleRate: 64 }, outputs: {} } },
  { id: 'viewer', type: 'signalViewer', position: { x: 280, y: 0 }, data: { type: 'signalViewer', props: { fill: true, style: 'line' }, outputs: {} } },
];

const signalSourceEdges: Edge[] = [
  { id: 'ss1', source: 'sig', sourceHandle: 'value', target: 'viewer', targetHandle: 'value', animated: true },
];

// Text → To HTML → HTML Viewer
const toHtmlNodes: Node<NodeData>[] = [
  { id: 'textIn', type: 'textInput', position: { x: 0, y: 0 }, data: { type: 'textInput', props: { value: '<b>Bold</b> & <i>italic</i>' }, outputs: {} } },
  { id: 'toHtml', type: 'toHtml', position: { x: 240, y: 0 }, data: { type: 'toHtml', props: {}, outputs: {} } },
  { id: 'viewer', type: 'htmlViewer', position: { x: 480, y: 0 }, data: { type: 'htmlViewer', props: {}, outputs: {} } },
];

const toHtmlEdges: Edge[] = [
  { id: 'th1', source: 'textIn', sourceHandle: 'value', target: 'toHtml', targetHandle: 'text', animated: true },
  { id: 'th2', source: 'toHtml', sourceHandle: 'html', target: 'viewer', targetHandle: 'html', animated: true },
];

// Vec2 Input → Vector Viewer
const vec2Nodes: Node<NodeData>[] = [
  { id: 'vec', type: 'vec2Input', position: { x: 0, y: 0 }, data: { type: 'vec2Input', props: { x: 1, y: 0 }, outputs: {} } },
  { id: 'viewer', type: 'vectorViewer', position: { x: 260, y: 0 }, data: { type: 'vectorViewer', props: {}, outputs: {} } },
];

const vec2Edges: Edge[] = [
  { id: 'v21', source: 'vec', sourceHandle: 'value', target: 'viewer', targetHandle: 'value', animated: true },
];

// Regex Replace: Text + pattern + replace → Regex Replace → Text Viewer
const regexReplaceNodes: Node<NodeData>[] = [
  { id: 'textIn', type: 'textInput', position: { x: 0, y: 0 }, data: { type: 'textInput', props: { value: 'foo bar baz' }, outputs: {} } },
  { id: 'pattern', type: 'textInput', position: { x: 0, y: 80 }, data: { type: 'textInput', props: { value: '\\w+' }, outputs: {} } },
  { id: 'repl', type: 'textInput', position: { x: 0, y: 160 }, data: { type: 'textInput', props: { value: '[$&]' }, outputs: {} } },
  { id: 'regex', type: 'regexReplace', position: { x: 260, y: 80 }, data: { type: 'regexReplace', props: { global: true }, outputs: {} } },
  { id: 'viewer', type: 'textViewer', position: { x: 520, y: 80 }, data: { type: 'textViewer', props: {}, outputs: {} } },
];

const regexReplaceEdges: Edge[] = [
  { id: 'rr1', source: 'textIn', sourceHandle: 'value', target: 'regex', targetHandle: 'text', animated: true },
  { id: 'rr2', source: 'pattern', sourceHandle: 'value', target: 'regex', targetHandle: 'pattern', animated: true },
  { id: 'rr3', source: 'repl', sourceHandle: 'value', target: 'regex', targetHandle: 'replace', animated: true },
  { id: 'rr4', source: 'regex', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

// Subtract: two numbers → Subtract → Number Viewer
const subtractNodes: Node<NodeData>[] = [
  { id: 'a', type: 'numberInput', position: { x: 0, y: 0 }, data: { type: 'numberInput', props: { value: 20 }, outputs: {} } },
  { id: 'b', type: 'numberInput', position: { x: 0, y: 80 }, data: { type: 'numberInput', props: { value: 7 }, outputs: {} } },
  { id: 'sub', type: 'mathSubtract', position: { x: 220, y: 40 }, data: { type: 'mathSubtract', props: {}, outputs: {} } },
  { id: 'viewer', type: 'numberViewer', position: { x: 440, y: 40 }, data: { type: 'numberViewer', props: {}, outputs: {} } },
];

const subtractEdges: Edge[] = [
  { id: 's1', source: 'a', sourceHandle: 'value', target: 'sub', targetHandle: 'a', animated: true },
  { id: 's2', source: 'b', sourceHandle: 'value', target: 'sub', targetHandle: 'b', animated: true },
  { id: 's3', source: 'sub', sourceHandle: 'result', target: 'viewer', targetHandle: 'value', animated: true },
];

export const examples: ExampleGraph[] = [
  {
    id: 'fourier',
    name: 'Fourier / Signal',
    description: 'Timer, Multiply, Sin, Add → Signal Viewer. Turn Timer Running on or use Live.',
    graph: { nodes: fourierNodes, edges: fourierEdges },
  },
  {
    id: 'number',
    name: 'Number flow',
    description: 'Two numbers → Add → Number Viewer',
    graph: { nodes: numberFlowNodes, edges: numberFlowEdges },
  },
  {
    id: 'text',
    name: 'Text flow',
    description: 'Two text inputs → Concat → Text Viewer',
    graph: { nodes: textFlowNodes, edges: textFlowEdges },
  },
  {
    id: 'html',
    name: 'HTML flow',
    description: 'HTML Input → Wrap → HTML Viewer',
    graph: { nodes: htmlFlowNodes, edges: htmlFlowEdges },
  },
  {
    id: 'logic',
    name: 'Logic (Compare + Switch)',
    description: 'Two numbers → Compare → Switch → Text Viewer',
    graph: { nodes: logicFlowNodes, edges: logicFlowEdges },
  },
  {
    id: 'image',
    name: 'Image (Lorem Picsum)',
    description: 'Image from URL → Resize → Image Viewer',
    graph: { nodes: imageFlowNodes, edges: imageFlowEdges },
  },
  {
    id: 'video',
    name: 'Video (YouTube)',
    description: 'Video from URL → Video Viewer',
    graph: { nodes: videoFlowNodes, edges: videoFlowEdges },
  },
  {
    id: 'json',
    name: 'JSON + JsonPath',
    description: 'JSON Input → JsonPath extract → JSON Viewer',
    graph: { nodes: jsonFlowNodes, edges: jsonFlowEdges },
  },
  {
    id: 'time-format',
    name: 'Timer → Format Time',
    description: 'Live clock: Timer → Format Time → Text Viewer',
    graph: { nodes: timeFormatNodes, edges: timeFormatEdges },
  },
  {
    id: 'math-chain',
    name: 'Math chain (× ÷)',
    description: 'Number → Multiply → Divide → Number Viewer',
    graph: { nodes: mathChainNodes, edges: mathChainEdges },
  },
  {
    id: 'string-replace',
    name: 'String Replace',
    description: 'Text → Replace (search/replace) → Text Viewer',
    graph: { nodes: stringReplaceNodes, edges: stringReplaceEdges },
  },
  {
    id: 'string-template',
    name: 'String Template',
    description: 'Template + JSON value → Text (e.g. Hello, {{name}}!)',
    graph: { nodes: stringTemplateNodes, edges: stringTemplateEdges },
  },
  {
    id: 'logic-branch',
    name: 'Logic Branch',
    description: 'Condition → Branch (then/else) → Text Viewer',
    graph: { nodes: logicBranchNodes, edges: logicBranchEdges },
  },
  {
    id: 'clamp',
    name: 'Clamp',
    description: 'Number → Clamp (min/max) → Number Viewer',
    graph: { nodes: clampNodes, edges: clampEdges },
  },
  {
    id: 'signal-source',
    name: 'Signal Source',
    description: 'Built-in waveform (sine) → Signal Viewer',
    graph: { nodes: signalSourceNodes, edges: signalSourceEdges },
  },
  {
    id: 'to-html',
    name: 'Text → HTML',
    description: 'Text → To HTML → HTML Viewer',
    graph: { nodes: toHtmlNodes, edges: toHtmlEdges },
  },
  {
    id: 'vec2',
    name: 'Vec2 → Vector Viewer',
    description: 'Vec2 input → Vector Viewer',
    graph: { nodes: vec2Nodes, edges: vec2Edges },
  },
  {
    id: 'regex-replace',
    name: 'Regex Replace',
    description: 'Text → Regex Replace → Text Viewer',
    graph: { nodes: regexReplaceNodes, edges: regexReplaceEdges },
  },
  {
    id: 'subtract',
    name: 'Subtract',
    description: 'Two numbers → Subtract → Number Viewer',
    graph: { nodes: subtractNodes, edges: subtractEdges },
  },
];
