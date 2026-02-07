import { NodeTypeDefinition } from '@/types/nodes';

// Input Nodes
export const numberInputNode: NodeTypeDefinition = {
  type: 'numberInput',
  name: 'Number',
  category: 'input',
  description: 'Numeric value input',
  inputs: [{ id: 'value', name: 'Override', type: 'number' }],
  outputs: [{ id: 'value', name: 'Value', type: 'number' }],
  defaultProps: { value: 0, min: -Infinity, max: Infinity, step: 1 },
  preview: true,
};

export const textInputNode: NodeTypeDefinition = {
  type: 'textInput',
  name: 'Text',
  category: 'input',
  description: 'Text string input',
  inputs: [{ id: 'value', name: 'Override', type: 'text' }],
  outputs: [{ id: 'value', name: 'Value', type: 'text' }],
  defaultProps: { value: '' },
  preview: true,
};

export const htmlInputNode: NodeTypeDefinition = {
  type: 'htmlInput',
  name: 'HTML',
  category: 'input',
  description: 'Raw HTML input',
  inputs: [{ id: 'value', name: 'Override', type: 'html' }],
  outputs: [{ id: 'value', name: 'HTML', type: 'html' }],
  defaultProps: { value: '<div>Hello World</div>' },
  preview: true,
};

export const jsonInputNode: NodeTypeDefinition = {
  type: 'jsonInput',
  name: 'JSON',
  category: 'input',
  description: 'JSON data input (paste, upload file, or fetch from URL)',
  inputs: [{ id: 'value', name: 'Override', type: 'json' }],
  outputs: [{ id: 'value', name: 'Data', type: 'json' }],
  defaultProps: { source: 'paste', value: '{}', fetchUrl: '' },
  preview: true,
};

export const timerNode: NodeTypeDefinition = {
  type: 'timer',
  name: 'Timer',
  category: 'input',
  description: 'Current time (Unix ms). Optionally refresh on an interval.',
  inputs: [],
  outputs: [{ id: 'value', name: 'Value', type: 'number' }],
  defaultProps: { intervalMs: 1000, running: false },
  preview: true,
};

export const fileImageInputNode: NodeTypeDefinition = {
  type: 'fileImageInput',
  name: 'Image (File/URL)',
  category: 'input',
  description: 'Load image from local file or URL',
  inputs: [{ id: 'value', name: 'Override', type: 'image' }],
  outputs: [{ id: 'value', name: 'Image', type: 'image' }],
  defaultProps: { source: 'file', url: '' },
  preview: true,
};

export const fileVideoInputNode: NodeTypeDefinition = {
  type: 'fileVideoInput',
  name: 'Video (File/URL)',
  category: 'input',
  description: 'Load video from local file or URL (with time metadata)',
  inputs: [{ id: 'value', name: 'Override', type: 'video' }],
  outputs: [{ id: 'value', name: 'Video', type: 'video' }],
  defaultProps: { source: 'file', url: '' },
  preview: true,
};

export const fileAudioInputNode: NodeTypeDefinition = {
  type: 'fileAudioInput',
  name: 'Audio (File/URL)',
  category: 'input',
  description: 'Load audio from local file or URL',
  inputs: [{ id: 'value', name: 'Override', type: 'audio' }],
  outputs: [{ id: 'value', name: 'Audio', type: 'audio' }],
  defaultProps: { source: 'file', url: '' },
  preview: true,
};

// Processing Nodes
export const mathAddNode: NodeTypeDefinition = {
  type: 'mathAdd',
  name: 'Add',
  category: 'processing',
  description: 'Add two numbers',
  inputs: [
    { id: 'a', name: 'A', type: 'number', defaultValue: 0 },
    { id: 'b', name: 'B', type: 'number', defaultValue: 0 },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'number' }],
  preview: true,
};

export const mathSubtractNode: NodeTypeDefinition = {
  type: 'mathSubtract',
  name: 'Subtract',
  category: 'processing',
  description: 'Subtract two numbers',
  inputs: [
    { id: 'a', name: 'A', type: 'number', defaultValue: 0 },
    { id: 'b', name: 'B', type: 'number', defaultValue: 0 },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'number' }],
  preview: true,
};

export const mathMultiplyNode: NodeTypeDefinition = {
  type: 'mathMultiply',
  name: 'Multiply',
  category: 'processing',
  description: 'Multiply two numbers',
  inputs: [
    { id: 'a', name: 'A', type: 'number', defaultValue: 0 },
    { id: 'b', name: 'B', type: 'number', defaultValue: 0 },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'number' }],
  preview: true,
};

export const mathDivideNode: NodeTypeDefinition = {
  type: 'mathDivide',
  name: 'Divide',
  category: 'processing',
  description: 'Divide two numbers',
  inputs: [
    { id: 'a', name: 'A', type: 'number', defaultValue: 0 },
    { id: 'b', name: 'B', type: 'number', defaultValue: 1 },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'number' }],
  preview: true,
};

export const stringTemplateNode: NodeTypeDefinition = {
  type: 'stringTemplate',
  name: 'Template',
  category: 'processing',
  description: 'Inject values into a template string using {{key}}',
  inputs: [
    { id: 'template', name: 'Template', type: 'text' },
    { id: 'value', name: 'Value', type: 'any' },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'text' }],
  defaultProps: { key: 'value' },
  preview: true,
};

export const stringConcatNode: NodeTypeDefinition = {
  type: 'stringConcat',
  name: 'Concat',
  category: 'processing',
  description: 'Concatenate two strings',
  inputs: [
    { id: 'a', name: 'A', type: 'text', defaultValue: '' },
    { id: 'b', name: 'B', type: 'text', defaultValue: '' },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'text' }],
  preview: true,
};

export const toHtmlNode: NodeTypeDefinition = {
  type: 'toHtml',
  name: 'To HTML',
  category: 'processing',
  description: 'Convert text to HTML',
  inputs: [{ id: 'text', name: 'Text', type: 'text' }],
  outputs: [{ id: 'html', name: 'HTML', type: 'html' }],
  preview: true,
};

export const formatTimeNode: NodeTypeDefinition = {
  type: 'formatTime',
  name: 'Format Time',
  category: 'processing',
  description: 'Convert Unix ms to readable date/time string',
  inputs: [{ id: 'value', name: 'Value', type: 'number' }],
  outputs: [{ id: 'result', name: 'Result', type: 'text' }],
  defaultProps: { format: 'datetime' },
  preview: true,
};

// Data transform
export const jsonPathNode: NodeTypeDefinition = {
  type: 'jsonPath',
  name: 'JSON Path',
  category: 'processing',
  description: 'Extract value from JSON using path (e.g. $.items[0].name)',
  inputs: [
    { id: 'data', name: 'Data', type: 'json' },
    { id: 'path', name: 'Path', type: 'text', defaultValue: '$.' },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'any' }],
  defaultProps: { path: '$' },
  preview: true,
};

export const csvParseNode: NodeTypeDefinition = {
  type: 'csvParse',
  name: 'CSV Parse',
  category: 'processing',
  description: 'Parse CSV text to array of objects',
  inputs: [{ id: 'text', name: 'CSV', type: 'text' }],
  outputs: [{ id: 'result', name: 'Data', type: 'json' }],
  defaultProps: { hasHeader: true, delimiter: ',' },
  preview: true,
};

// Logic / Flow
export const logicCompareNode: NodeTypeDefinition = {
  type: 'logicCompare',
  name: 'Compare',
  category: 'processing',
  description: 'Compare two values (eq, ne, gt, lt, gte, lte)',
  inputs: [
    { id: 'a', name: 'A', type: 'any', defaultValue: null },
    { id: 'b', name: 'B', type: 'any', defaultValue: null },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'number' }],
  defaultProps: { operator: 'eq' },
  preview: true,
};

export const logicBranchNode: NodeTypeDefinition = {
  type: 'logicBranch',
  name: 'Branch',
  category: 'processing',
  description: 'If condition truthy output thenValue else elseValue',
  inputs: [
    { id: 'condition', name: 'Condition', type: 'any' },
    { id: 'thenValue', name: 'Then', type: 'any' },
    { id: 'elseValue', name: 'Else', type: 'any' },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'any' }],
  preview: true,
};

export const logicClampNode: NodeTypeDefinition = {
  type: 'logicClamp',
  name: 'Clamp',
  category: 'processing',
  description: 'Clamp number between min and max',
  inputs: [
    { id: 'value', name: 'Value', type: 'number', defaultValue: 0 },
    { id: 'min', name: 'Min', type: 'number', defaultValue: 0 },
    { id: 'max', name: 'Max', type: 'number', defaultValue: 100 },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'number' }],
  preview: true,
};

export const logicSwitchNode: NodeTypeDefinition = {
  type: 'logicSwitch',
  name: 'Switch',
  category: 'processing',
  description: 'Select output by index (0–3)',
  inputs: [
    { id: 'index', name: 'Index', type: 'number', defaultValue: 0 },
    { id: 'out0', name: 'Out 0', type: 'any' },
    { id: 'out1', name: 'Out 1', type: 'any' },
    { id: 'out2', name: 'Out 2', type: 'any' },
    { id: 'out3', name: 'Out 3', type: 'any' },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'any' }],
  preview: true,
};

// String ops
export const stringReplaceNode: NodeTypeDefinition = {
  type: 'stringReplace',
  name: 'Replace',
  category: 'processing',
  description: 'Search and replace in text',
  inputs: [
    { id: 'text', name: 'Text', type: 'text' },
    { id: 'search', name: 'Search', type: 'text', defaultValue: '' },
    { id: 'replace', name: 'Replace', type: 'text', defaultValue: '' },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'text' }],
  defaultProps: { global: true },
  preview: true,
};

export const regexReplaceNode: NodeTypeDefinition = {
  type: 'regexReplace',
  name: 'Regex Replace',
  category: 'processing',
  description: 'Replace using regex pattern',
  inputs: [
    { id: 'text', name: 'Text', type: 'text' },
    { id: 'pattern', name: 'Pattern', type: 'text', defaultValue: '' },
    { id: 'replace', name: 'Replace', type: 'text', defaultValue: '' },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'text' }],
  defaultProps: { global: true },
  preview: true,
};

export const imageResizeNode: NodeTypeDefinition = {
  type: 'imageResize',
  name: 'Image Resize',
  category: 'processing',
  description: 'Pass image with optional display width/height metadata',
  inputs: [{ id: 'image', name: 'Image', type: 'image' }],
  outputs: [{ id: 'value', name: 'Image', type: 'image' }],
  defaultProps: { width: 0, height: 0 },
  preview: true,
};

// Signal source
export const signalSourceNode: NodeTypeDefinition = {
  type: 'signalSource',
  name: 'Signal Source',
  category: 'input',
  description: 'Generate time-series or sampled data (sine, array)',
  inputs: [{ id: 'value', name: 'Override', type: 'signal' }],
  outputs: [{ id: 'value', name: 'Signal', type: 'signal' }],
  defaultProps: { wave: 'sine', length: 64, frequency: 1, sampleRate: 64 },
  preview: true,
};

// Scheduler (time-based execution)
export const schedulerNode: NodeTypeDefinition = {
  type: 'scheduler',
  name: 'Scheduler',
  category: 'input',
  description: 'Outputs tick count when timeline is playing',
  inputs: [{ id: 'value', name: 'Override', type: 'number' }],
  outputs: [{ id: 'value', name: 'Tick', type: 'number' }],
  defaultProps: { tick: 0 },
  preview: true,
};

// Any input (generic passthrough)
export const anyInputNode: NodeTypeDefinition = {
  type: 'anyInput',
  name: 'Any Input',
  category: 'input',
  description: 'Generic input for unknown or custom payloads',
  inputs: [{ id: 'value', name: 'Override', type: 'any' }],
  outputs: [{ id: 'value', name: 'Value', type: 'any' }],
  defaultProps: { value: '' },
  preview: true,
};

// HTML transform
export const htmlInjectNode: NodeTypeDefinition = {
  type: 'htmlInject',
  name: 'HTML Inject',
  category: 'processing',
  description: 'Inject data into HTML template using {{key}}',
  inputs: [
    { id: 'html', name: 'HTML', type: 'html' },
    { id: 'data', name: 'Data', type: 'json' },
  ],
  outputs: [{ id: 'html', name: 'HTML', type: 'html' }],
  defaultProps: {},
  preview: true,
};

export const htmlWrapNode: NodeTypeDefinition = {
  type: 'htmlWrap',
  name: 'HTML Wrap',
  category: 'processing',
  description: 'Wrap content in a tag with optional attributes',
  inputs: [
    { id: 'html', name: 'Content', type: 'html' },
    { id: 'tag', name: 'Tag', type: 'text', defaultValue: 'div' },
  ],
  outputs: [{ id: 'html', name: 'HTML', type: 'html' }],
  defaultProps: { attributes: '{}' },
  preview: true,
};

// Math trig
export const mathSinNode: NodeTypeDefinition = {
  type: 'mathSin',
  name: 'Sin',
  category: 'processing',
  description: 'Sine (radians)',
  inputs: [{ id: 'value', name: 'Value', type: 'number', defaultValue: 0 }],
  outputs: [{ id: 'result', name: 'Result', type: 'number' }],
  preview: true,
};

export const mathCosNode: NodeTypeDefinition = {
  type: 'mathCos',
  name: 'Cos',
  category: 'processing',
  description: 'Cosine (radians)',
  inputs: [{ id: 'value', name: 'Value', type: 'number', defaultValue: 0 }],
  outputs: [{ id: 'result', name: 'Result', type: 'number' }],
  preview: true,
};

export const mathTanNode: NodeTypeDefinition = {
  type: 'mathTan',
  name: 'Tan',
  category: 'processing',
  description: 'Tangent (radians)',
  inputs: [{ id: 'value', name: 'Value', type: 'number', defaultValue: 0 }],
  outputs: [{ id: 'result', name: 'Result', type: 'number' }],
  preview: true,
};

// Vector input nodes
export const vec2InputNode: NodeTypeDefinition = {
  type: 'vec2Input',
  name: 'Vec2',
  category: 'input',
  description: '2D vector (x, y)',
  inputs: [{ id: 'value', name: 'Override', type: 'vec2' }],
  outputs: [{ id: 'value', name: 'Value', type: 'vec2' }],
  defaultProps: { x: 0, y: 0 },
  preview: true,
};

export const vec3InputNode: NodeTypeDefinition = {
  type: 'vec3Input',
  name: 'Vec3',
  category: 'input',
  description: '3D vector (x, y, z)',
  inputs: [{ id: 'value', name: 'Override', type: 'vec3' }],
  outputs: [{ id: 'value', name: 'Value', type: 'vec3' }],
  defaultProps: { x: 0, y: 0, z: 0 },
  preview: true,
};

export const vec4InputNode: NodeTypeDefinition = {
  type: 'vec4Input',
  name: 'Vec4',
  category: 'input',
  description: '4D vector (x, y, z, w)',
  inputs: [{ id: 'value', name: 'Override', type: 'vec4' }],
  outputs: [{ id: 'value', name: 'Value', type: 'vec4' }],
  defaultProps: { x: 0, y: 0, z: 0, w: 1 },
  preview: true,
};

// Vector processing
export const vecSplitNode: NodeTypeDefinition = {
  type: 'vecSplit',
  name: 'Split Vector',
  category: 'processing',
  description: 'Extract x, y, z, w from vector',
  inputs: [{ id: 'value', name: 'Vector', type: 'any' }],
  outputs: [
    { id: 'x', name: 'X', type: 'number' },
    { id: 'y', name: 'Y', type: 'number' },
    { id: 'z', name: 'Z', type: 'number' },
    { id: 'w', name: 'W', type: 'number' },
  ],
  preview: true,
};

export const vecCombine2Node: NodeTypeDefinition = {
  type: 'vecCombine2',
  name: 'Combine Vec2',
  category: 'processing',
  description: 'Combine two numbers into vec2',
  inputs: [
    { id: 'x', name: 'X', type: 'number', defaultValue: 0 },
    { id: 'y', name: 'Y', type: 'number', defaultValue: 0 },
  ],
  outputs: [{ id: 'value', name: 'Value', type: 'vec2' }],
  preview: true,
};

export const vecCombine3Node: NodeTypeDefinition = {
  type: 'vecCombine3',
  name: 'Combine Vec3',
  category: 'processing',
  description: 'Combine three numbers into vec3',
  inputs: [
    { id: 'x', name: 'X', type: 'number', defaultValue: 0 },
    { id: 'y', name: 'Y', type: 'number', defaultValue: 0 },
    { id: 'z', name: 'Z', type: 'number', defaultValue: 0 },
  ],
  outputs: [{ id: 'value', name: 'Value', type: 'vec3' }],
  preview: true,
};

export const vecCombine4Node: NodeTypeDefinition = {
  type: 'vecCombine4',
  name: 'Combine Vec4',
  category: 'processing',
  description: 'Combine four numbers into vec4',
  inputs: [
    { id: 'x', name: 'X', type: 'number', defaultValue: 0 },
    { id: 'y', name: 'Y', type: 'number', defaultValue: 0 },
    { id: 'z', name: 'Z', type: 'number', defaultValue: 0 },
    { id: 'w', name: 'W', type: 'number', defaultValue: 1 },
  ],
  outputs: [{ id: 'value', name: 'Value', type: 'vec4' }],
  preview: true,
};

export const vecAddNode: NodeTypeDefinition = {
  type: 'vecAdd',
  name: 'Vector Add',
  category: 'processing',
  description: 'Add two vectors (per-component)',
  inputs: [
    { id: 'a', name: 'A', type: 'any' },
    { id: 'b', name: 'B', type: 'any' },
  ],
  outputs: [{ id: 'value', name: 'Value', type: 'any' }],
  preview: true,
};

export const vecScaleNode: NodeTypeDefinition = {
  type: 'vecScale',
  name: 'Vector Scale',
  category: 'processing',
  description: 'Scale vector by number',
  inputs: [
    { id: 'vector', name: 'Vector', type: 'any' },
    { id: 'scale', name: 'Scale', type: 'number', defaultValue: 1 },
  ],
  outputs: [{ id: 'value', name: 'Value', type: 'any' }],
  preview: true,
};

// Vector viewer
export const vectorViewerNode: NodeTypeDefinition = {
  type: 'vectorViewer',
  name: 'Vector Viewer',
  category: 'viewer',
  description: 'Display vec2, vec3, or vec4',
  inputs: [{ id: 'value', name: 'Value', type: 'any' }],
  outputs: [],
};

// Viewer Nodes
export const numberViewerNode: NodeTypeDefinition = {
  type: 'numberViewer',
  name: 'Number Viewer',
  category: 'viewer',
  description: 'Display numeric value',
  inputs: [{ id: 'value', name: 'Value', type: 'number' }],
  outputs: [],
  defaultProps: { precision: 2, format: 'decimal' },
};

export const textViewerNode: NodeTypeDefinition = {
  type: 'textViewer',
  name: 'Text Viewer',
  category: 'viewer',
  description: 'Display text content',
  inputs: [{ id: 'value', name: 'Value', type: 'text' }],
  outputs: [],
};

export const htmlViewerNode: NodeTypeDefinition = {
  type: 'htmlViewer',
  name: 'HTML Viewer',
  category: 'viewer',
  description: 'Render HTML content (use with caution)',
  inputs: [{ id: 'html', name: 'HTML', type: 'html' }],
  outputs: [],
  defaultProps: { sandboxed: true },
};

export const jsonViewerNode: NodeTypeDefinition = {
  type: 'jsonViewer',
  name: 'JSON Inspector',
  category: 'viewer',
  description: 'Display JSON data in a tree view',
  inputs: [{ id: 'data', name: 'Data', type: 'json' }],
  outputs: [],
};

export const timeViewerNode: NodeTypeDefinition = {
  type: 'timeViewer',
  name: 'Time Viewer',
  category: 'viewer',
  description: 'Display Unix timestamp as readable date/time',
  inputs: [{ id: 'value', name: 'Value', type: 'number' }],
  outputs: [],
  defaultProps: { format: 'datetime' },
};

export const imageViewerNode: NodeTypeDefinition = {
  type: 'imageViewer',
  name: 'Image Viewer',
  category: 'viewer',
  description: 'Preview image with zoom and download',
  inputs: [{ id: 'value', name: 'Image', type: 'image' }],
  outputs: [],
  defaultProps: { zoom: 1 },
};

export const videoViewerNode: NodeTypeDefinition = {
  type: 'videoViewer',
  name: 'Video Player',
  category: 'viewer',
  description: 'Play video with controls and frame scrub',
  inputs: [{ id: 'value', name: 'Video', type: 'video' }],
  outputs: [],
  defaultProps: {},
};

export const audioViewerNode: NodeTypeDefinition = {
  type: 'audioViewer',
  name: 'Audio Player',
  category: 'viewer',
  description: 'Play audio with optional waveform',
  inputs: [{ id: 'value', name: 'Audio', type: 'audio' }],
  outputs: [],
  defaultProps: {},
};

export const canvasViewerNode: NodeTypeDefinition = {
  type: 'canvasViewer',
  name: 'Canvas Renderer',
  category: 'viewer',
  description: 'Render image or drawing result on canvas',
  inputs: [{ id: 'value', name: 'Image', type: 'image' }],
  outputs: [],
  defaultProps: {},
};

export const compositeViewerNode: NodeTypeDefinition = {
  type: 'compositeViewer',
  name: 'Composite Viewer',
  category: 'viewer',
  description: 'Layout multiple inputs in a grid',
  inputs: [
    { id: 'a', name: 'A', type: 'any' },
    { id: 'b', name: 'B', type: 'any' },
    { id: 'c', name: 'C', type: 'any' },
    { id: 'd', name: 'D', type: 'any' },
  ],
  outputs: [],
  defaultProps: { layout: 'grid' },
};

export const signalViewerNode: NodeTypeDefinition = {
  type: 'signalViewer',
  name: 'Signal / Waveform',
  category: 'viewer',
  description: 'Plot signal or array as line graph (sine wave, analog, etc.)',
  inputs: [{ id: 'value', name: 'Signal', type: 'signal' }],
  outputs: [],
  defaultProps: { fill: true, style: 'line', samples: 256 },
};

export const universalViewerNode: NodeTypeDefinition = {
  type: 'universalViewer',
  name: 'Universal Viewer',
  category: 'viewer',
  description: 'Display any data type (number, text, image, signal, etc.)',
  inputs: [{ id: 'value', name: 'Value', type: 'any' }],
  outputs: [],
};

// All node definitions
export const nodeRegistry: Map<string, NodeTypeDefinition> = new Map([
  // Inputs
  [numberInputNode.type, numberInputNode],
  [textInputNode.type, textInputNode],
  [htmlInputNode.type, htmlInputNode],
  [jsonInputNode.type, jsonInputNode],
  [timerNode.type, timerNode],
  [fileImageInputNode.type, fileImageInputNode],
  [fileVideoInputNode.type, fileVideoInputNode],
  [fileAudioInputNode.type, fileAudioInputNode],
  // Processing
  [mathAddNode.type, mathAddNode],
  [mathSubtractNode.type, mathSubtractNode],
  [mathMultiplyNode.type, mathMultiplyNode],
  [mathDivideNode.type, mathDivideNode],
  [stringTemplateNode.type, stringTemplateNode],
  [stringConcatNode.type, stringConcatNode],
  [toHtmlNode.type, toHtmlNode],
  [formatTimeNode.type, formatTimeNode],
  [jsonPathNode.type, jsonPathNode],
  [csvParseNode.type, csvParseNode],
  [logicCompareNode.type, logicCompareNode],
  [logicBranchNode.type, logicBranchNode],
  [logicClampNode.type, logicClampNode],
  [logicSwitchNode.type, logicSwitchNode],
  [stringReplaceNode.type, stringReplaceNode],
  [regexReplaceNode.type, regexReplaceNode],
  [imageResizeNode.type, imageResizeNode],
  [signalSourceNode.type, signalSourceNode],
  [schedulerNode.type, schedulerNode],
  [anyInputNode.type, anyInputNode],
  [htmlInjectNode.type, htmlInjectNode],
  [htmlWrapNode.type, htmlWrapNode],
  [mathSinNode.type, mathSinNode],
  [mathCosNode.type, mathCosNode],
  [mathTanNode.type, mathTanNode],
  [vec2InputNode.type, vec2InputNode],
  [vec3InputNode.type, vec3InputNode],
  [vec4InputNode.type, vec4InputNode],
  [vecSplitNode.type, vecSplitNode],
  [vecCombine2Node.type, vecCombine2Node],
  [vecCombine3Node.type, vecCombine3Node],
  [vecCombine4Node.type, vecCombine4Node],
  [vecAddNode.type, vecAddNode],
  [vecScaleNode.type, vecScaleNode],
  [vectorViewerNode.type, vectorViewerNode],
  // Viewers
  [numberViewerNode.type, numberViewerNode],
  [textViewerNode.type, textViewerNode],
  [htmlViewerNode.type, htmlViewerNode],
  [jsonViewerNode.type, jsonViewerNode],
  [timeViewerNode.type, timeViewerNode],
  [imageViewerNode.type, imageViewerNode],
  [videoViewerNode.type, videoViewerNode],
  [audioViewerNode.type, audioViewerNode],
  [canvasViewerNode.type, canvasViewerNode],
  [compositeViewerNode.type, compositeViewerNode],
  [signalViewerNode.type, signalViewerNode],
  [universalViewerNode.type, universalViewerNode],
]);

// Get node definition by type
export function getNodeDefinition(type: string): NodeTypeDefinition | undefined {
  return nodeRegistry.get(type);
}

/** Register plugin node definitions at runtime. Returns the registered type names. */
export function registerPluginNodes(definitions: NodeTypeDefinition[]): string[] {
  const types: string[] = [];
  definitions.forEach((def) => {
    nodeRegistry.set(def.type, def);
    types.push(def.type);
  });
  return types;
}

/** Load plugin from a manifest JSON: { nodes: NodeTypeDefinition[] }. Returns registered type names. */
export function loadPluginFromManifest(json: string): string[] {
  try {
    const data = JSON.parse(json);
    const nodes = Array.isArray(data?.nodes) ? data.nodes : [];
    const valid = nodes.filter(
      (n: unknown) =>
        n != null &&
        typeof n === 'object' &&
        typeof (n as NodeTypeDefinition).type === 'string' &&
        typeof (n as NodeTypeDefinition).name === 'string' &&
        Array.isArray((n as NodeTypeDefinition).inputs) &&
        Array.isArray((n as NodeTypeDefinition).outputs)
    );
    return registerPluginNodes(valid as NodeTypeDefinition[]);
  } catch {
    return [];
  }
}

// Get all nodes by category
export function getNodesByCategory(category: string): NodeTypeDefinition[] {
  return Array.from(nodeRegistry.values()).filter(n => n.category === category);
}

// Get all categories
export function getCategories(): string[] {
  const categories = new Set(Array.from(nodeRegistry.values()).map(n => n.category));
  return Array.from(categories);
}
