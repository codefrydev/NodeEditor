# NodeFlow – Agent guide

This document guides AI agents and developers on how to add and maintain **nodes** and related pieces in the NodeFlow visual computing platform.

---

## 1. Overview

- **Nodes** are the building blocks of the graph. Each node has a **type** (e.g. `numberInput`, `mathAdd`, `numberViewer`).
- A new node type requires **four touchpoints**:
  1. **Registry** – metadata (name, category, inputs/outputs, defaultProps).
  2. **Types** – optional: new `DataType` or compatibility only in `src/types/nodes.ts`.
  3. **Executor** – runtime logic: given `node` and `inputs`, return `outputs` (or `_error`).
  4. **UI component** – React component used by React Flow, wrapped by `BaseNode`.

---

## 2. Folder layout

```
src/
├── components/nodes/          # UI: one component per node (or shared)
│   ├── BaseNode.tsx          # Shared wrapper (handles, header, error strip)
│   ├── index.ts              # Builds nodeTypes map + re-exports
│   ├── inputs/               # Input nodes (no input ports)
│   ├── processing/            # Processing nodes
│   └── viewers/               # Viewer nodes (no output ports)
├── nodes/
│   └── registry.ts            # NodeTypeDefinition for every type + nodeRegistry Map
├── types/
│   └── nodes.ts               # DataType, NodeTypeDefinition, PortDefinition, typeCompatibility
├── engine/
│   └── executor.ts            # executeNodeInner switch + executeGraph
└── store/
    └── graphStore.ts          # addNode uses registry; NodeData type
```

---

## 3. Step-by-step: add a new node type

### 3.1 Define metadata in the registry

**File:** `src/nodes/registry.ts`

- Create a `NodeTypeDefinition` object.
- Add it to the `nodeRegistry` Map.

**NodeTypeDefinition shape:**

- `type` (string) – unique ID, camelCase (e.g. `myCustomNode`).
- `name` (string) – display name in the palette and node header.
- `category` – one of: `'input' | 'processing' | 'viewer' | 'utility' | 'composite'`.
- `description` (string) – tooltip / palette description.
- `inputs` – array of `PortDefinition`: `{ id, name, type: DataType, defaultValue? }`.
- `outputs` – same shape; use `[]` for viewer-only nodes.
- `defaultProps` (optional) – initial `node.data.props`.
- `preview` (optional boolean) – whether the node shows an inline preview.

**PortDefinition:** `id` must match what the executor and UI use (e.g. `value`, `a`, `b`, `result`, `html`, `data`).  
**DataType:** use one of `number | text | html | image | video | audio | json | signal | vec2 | vec3 | vec4 | any` from `@/types/nodes`. For a new data kind, add it in `types/nodes.ts` and to `typeCompatibility` and port colors.

**Example (processing node with two inputs, one output):**

```ts
export const myCustomNode: NodeTypeDefinition = {
  type: 'myCustom',
  name: 'My Custom',
  category: 'processing',
  description: 'Does something with two inputs',
  inputs: [
    { id: 'a', name: 'A', type: 'number', defaultValue: 0 },
    { id: 'b', name: 'B', type: 'text', defaultValue: '' },
  ],
  outputs: [{ id: 'result', name: 'Result', type: 'text' }],
  defaultProps: { option: true },
  preview: true,
};

// In nodeRegistry Map:
[myCustomNode.type, myCustomNode],
```

---

### 3.2 Add execution logic

**File:** `src/engine/executor.ts`

- In `executeNodeInner`, add a `case` for your `type`.
- **Inputs:** read from `inputs` by port `id` (e.g. `inputs.a`, `inputs.value`). Unconnected ports get `definition.inputs[].defaultValue`.
- **Props:** read from `node.data.props` (e.g. `props.option`).
- **Return:** an object whose keys are **output port ids** (e.g. `{ result: ... }`). For **viewer** nodes that only display input, return `{ _display: inputs.value ?? inputs.html ?? inputs.data }` so the UI can show it.
- **Errors:** throw or return `{ _error: string }`; the executor wraps in try/catch and the UI shows the error in the node.

**Example:**

```ts
case 'myCustom':
  return {
    result: String(inputs.b || '').repeat(Number(inputs.a) || 0),
  };
```

---

### 3.3 Create the UI component

**Placement:**

- **input** nodes → `src/components/nodes/inputs/`
- **processing** nodes → `src/components/nodes/processing/`
- **viewer** nodes → `src/components/nodes/viewers/`

**Conventions:**

- One file per node (or one file for a family, e.g. `MathNode.tsx` for add/subtract/multiply/divide).
- File name: PascalCase matching the component (e.g. `MyCustomNode.tsx`).
- Use `BaseNode` for layout: pass `id`, `data`, `selected`, and render only the **content** as children (inputs/outputs/handles come from the registry and BaseNode).
- Use `NodeData` from `@/store/graphStore` and `NodeProps` from `@xyflow/react`.
- Mark interactive controls with `className="nodrag"` so dragging the canvas doesn’t trigger them.
- For HTML content from the pipeline, sanitize with `DOMPurify.sanitize()` before `dangerouslySetInnerHTML`.

**Minimal component template:**

```tsx
// src/components/nodes/processing/MyCustomNode.tsx
import React, { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { BaseNode } from '../BaseNode';
import type { NodeData } from '@/store/graphStore';

export const MyCustomNode = memo(function MyCustomNode({ id, data, selected }: NodeProps) {
  const nodeData = data as NodeData;

  return (
    <BaseNode id={id} data={nodeData} selected={selected}>
      <div className="px-2 py-1 rounded bg-secondary/50 text-sm">
        {nodeData.outputs.result != null ? (
          String(nodeData.outputs.result)
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    </BaseNode>
  );
});
```

**Then:**

1. Export the component from the category `index.ts` (e.g. `processing/index.ts`).
2. In `src/components/nodes/index.ts`: import the component and add it to the `nodeTypes` object with the same key as in the registry (e.g. `myCustom: MyCustomNode`).

---

### 3.4 (Optional) New DataType or type compatibility

**File:** `src/types/nodes.ts`

- To allow a new port **data kind**: add a new value to the `DataType` union, then add it to `typeCompatibility` and to the color maps used by `getPortColor` / `getHandleStyle` (in `BaseNode.tsx` the handle style uses types from here).
- Connection validation uses `areTypesCompatible(sourceType, targetType)`; compatibility is defined in `typeCompatibility`.

---

## 4. Checklist for a new node

| Step | File(s) | Action |
|------|--------|--------|
| 1 | `src/nodes/registry.ts` | Add `NodeTypeDefinition` and register in `nodeRegistry` Map. |
| 2 | `src/engine/executor.ts` | Add `case 'yourType':` in `executeNodeInner`; return object keyed by output port ids. |
| 3 | `src/components/nodes/<category>/YourNode.tsx` | Create component using `BaseNode`; export from category `index.ts`. |
| 4 | `src/components/nodes/index.ts` | Import component and add `yourType: YourNode` to `nodeTypes`. |
| 5 | (Optional) `src/types/nodes.ts` | Add or extend `DataType` and `typeCompatibility` if needed. |

---

## 5. Important details

- **Per-node data view:** Each node is designed to show what data it is giving currently. Nodes with `preview: true` show an inline preview of their output; a collapse/expand control in the node header (chevron) toggles `previewCollapsed` in props so the preview can be hidden to reduce clutter. Use the shared `PreviewStrip` component (by `DataType` and value) for consistent one-line previews.
- **Port IDs:** Input/output port `id`s in the registry must match the keys used in the executor (`inputs[id]`, return object) and in React Flow handles (Handle `id` is set from definition in BaseNode).
- **Viewer nodes:** No outputs; executor returns `{ _display: ... }`. The UI reads `nodeData.outputs._display`.
- **Errors:** Executor can return `{ _error: string }`. BaseNode shows it above the content. Clear `_error` when execution succeeds (executor already does this).
- **Shared components:** Multiple registry types can point to the same React component (e.g. `mathAdd`, `mathSubtract` → `MathNode`).
- **Categories:** Palette and BaseNode styling use `definition.category`; keep it in sync with the folder (`inputs/`, `processing/`, `viewers/`).
- **Multi-connection semantics:** Multiple edges to the same input port are allowed; the executor uses the **last** connected value (by edge application order). See `getInputValues` in [src/engine/executor.ts](src/engine/executor.ts).
- **Live mode:** The toolbar "Live" toggle (`liveMode` in the graph store) runs the graph on a fixed interval (60ms) so time-dependent nodes (e.g. reading `Date.now()`) update continuously without the Scheduler or Timer.
- **View output in Inspector:** When a node is selected, the Node Inspector shows an "Output preview" section with the node’s current output (primary value) rendered by type (number, text, vector, samples, etc.).

---

## 6. Adding a new category

1. Add the category to `NodeCategory` in `src/types/nodes.ts`.
2. In `BaseNode.tsx`, extend `getCategoryColor()` for the new category.
3. In `NodePalette`, add the category to the list and to `categoryIcons` / `categoryColors` if you use them.
4. Create a new folder under `src/components/nodes/` (e.g. `utility/`) and add an `index.ts` that re-exports the nodes; then register those nodes in `src/components/nodes/index.ts` and in the registry.

---

## 7. References

- **Node type definition:** `NodeTypeDefinition`, `PortDefinition`, `DataType` in [src/types/nodes.ts](src/types/nodes.ts).
- **Registry:** [src/nodes/registry.ts](src/nodes/registry.ts).
- **Execution:** [src/engine/executor.ts](src/engine/executor.ts) (`executeNodeInner`, `getInputValues`).
- **UI base:** [src/components/nodes/BaseNode.tsx](src/components/nodes/BaseNode.tsx).
- **Preview helper:** [src/components/nodes/PreviewStrip.tsx](src/components/nodes/PreviewStrip.tsx) (one-line preview by DataType).
- **Node types map:** [src/components/nodes/index.ts](src/components/nodes/index.ts).
