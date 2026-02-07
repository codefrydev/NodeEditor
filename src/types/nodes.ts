// Data types supported by the node system
export type DataType =
  | 'number'
  | 'text'
  | 'html'
  | 'image'
  | 'video'
  | 'audio'
  | 'json'
  | 'signal'
  | 'vec2'
  | 'vec3'
  | 'vec4'
  | 'any';

// Port definition for inputs/outputs
export interface PortDefinition {
  id: string;
  name: string;
  type: DataType;
  defaultValue?: unknown;
}

// Node category for organization
export type NodeCategory = 
  | 'input' 
  | 'processing' 
  | 'viewer' 
  | 'utility' 
  | 'composite';

// Node type definition (metadata about a node type)
export interface NodeTypeDefinition {
  type: string;
  name: string;
  category: NodeCategory;
  description: string;
  inputs: PortDefinition[];
  outputs: PortDefinition[];
  defaultProps?: Record<string, unknown>;
  preview?: boolean; // Whether node shows inline preview
}

// Connection between nodes
export interface Connection {
  id: string;
  sourceNodeId: string;
  sourcePortId: string;
  targetNodeId: string;
  targetPortId: string;
}

// Node instance in the graph
export interface NodeInstance {
  id: string;
  type: string;
  position: { x: number; y: number };
  props: Record<string, unknown>;
  outputs: Record<string, unknown>; // Cached output values
}

// Complete graph state
export interface Graph {
  id: string;
  name: string;
  nodes: NodeInstance[];
  connections: Connection[];
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
}

// Port position for rendering connections
export interface PortPosition {
  nodeId: string;
  portId: string;
  x: number;
  y: number;
  type: DataType;
  isInput: boolean;
}

// Type compatibility matrix (numeric family: number and vec2/3/4 are mutually compatible)
export const typeCompatibility: Record<DataType, DataType[]> = {
  number: ['number', 'vec2', 'vec3', 'vec4', 'signal', 'any'],
  text: ['text', 'any'],
  html: ['html', 'text', 'any'],
  image: ['image', 'any'],
  video: ['video', 'any'],
  audio: ['audio', 'any'],
  json: ['json', 'any'],
  signal: ['signal', 'json', 'number', 'any'],
  vec2: ['number', 'vec2', 'vec3', 'vec4', 'signal', 'any'],
  vec3: ['number', 'vec2', 'vec3', 'vec4', 'signal', 'any'],
  vec4: ['number', 'vec2', 'vec3', 'vec4', 'signal', 'any'],
  any: ['number', 'text', 'html', 'image', 'video', 'audio', 'json', 'signal', 'vec2', 'vec3', 'vec4', 'any'],
};

// Check if two types are compatible for connection
export function areTypesCompatible(sourceType: DataType, targetType: DataType): boolean {
  if (targetType === 'any') return true;
  if (sourceType === 'any') return true;
  return typeCompatibility[sourceType].includes(targetType);
}

// Get CSS class for port color
export function getPortColorClass(type: DataType): string {
  return `port-${type}`;
}

// Get port color value for connections
export function getPortColor(type: DataType): string {
  const colors: Record<DataType, string> = {
    number: 'hsl(190, 95%, 55%)',
    text: 'hsl(145, 70%, 50%)',
    html: 'hsl(25, 95%, 55%)',
    image: 'hsl(280, 75%, 60%)',
    video: 'hsl(330, 80%, 60%)',
    audio: 'hsl(45, 95%, 55%)',
    json: 'hsl(200, 80%, 60%)',
    signal: 'hsl(160, 70%, 50%)',
    vec2: 'hsl(300, 70%, 55%)',
    vec3: 'hsl(270, 70%, 55%)',
    vec4: 'hsl(260, 65%, 55%)',
    any: 'hsl(220, 15%, 60%)',
  };
  return colors[type] || colors.any;
}
