import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ChevronLeft,
  Plus,
  Calculator,
  Eye,
  FileJson,
  Search,
  GripVertical,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { nodeRegistry, getNodesByCategory } from '@/nodes/registry';
import { useGraphStore } from '@/store/graphStore';
import { Input } from '@/components/ui/input';
import { examples } from '@/data/examples';

const categoryIcons: Record<string, React.ReactNode> = {
  input: <Plus className="w-4 h-4" />,
  processing: <Calculator className="w-4 h-4" />,
  viewer: <Eye className="w-4 h-4" />,
  utility: <FileJson className="w-4 h-4" />,
};

const categoryColors: Record<string, string> = {
  input: 'text-port-text',
  processing: 'text-primary',
  viewer: 'text-port-html',
  utility: 'text-port-json',
};

const PANEL_WIDTH = 256; // w-64

export function NodePalette() {
  const [minimized, setMinimized] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [examplesExpanded, setExamplesExpanded] = useState(false);
  const [search, setSearch] = useState('');
  const addNode = useGraphStore((state) => state.addNode);
  const importGraph = useGraphStore((state) => state.importGraph);
  
  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };
  
  const handleDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };
  
  const handleAddNode = (type: string) => {
    // Add node at center of viewport
    addNode(type, { x: 400, y: 200 });
  };

  const handleLoadExample = (graph: { nodes: unknown[]; edges: unknown[] }) => {
    const payload = JSON.stringify({ version: 1, nodes: graph.nodes, edges: graph.edges });
    importGraph(payload);
  };

  const categories = ['input', 'processing', 'viewer'];
  
  const filteredNodes = search
    ? Array.from(nodeRegistry.values()).filter(
        (n) =>
          n.name.toLowerCase().includes(search.toLowerCase()) ||
          n.description.toLowerCase().includes(search.toLowerCase())
      )
    : null;
  
  if (minimized) {
    return (
      <div
        className="w-10 h-full bg-sidebar border-r border-sidebar-border flex flex-col items-center pt-4 shrink-0"
        title="Expand node palette"
      >
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setMinimized(false)}
          aria-label="Expand palette"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
        <span className="mt-4 text-[10px] font-medium text-sidebar-foreground [writing-mode:vertical-rl] rotate-180">
          Nodes
        </span>
      </div>
    );
  }

  return (
    <div
      className="h-full bg-sidebar border-r border-sidebar-border flex flex-col shrink-0"
      style={{ width: PANEL_WIDTH }}
    >
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-semibold text-sidebar-foreground mb-3">Nodes</h2>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search nodes..."
              className="pl-9 h-9 bg-sidebar-accent border-sidebar-border text-sm"
            />
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={() => setMinimized(true)}
          aria-label="Minimize palette"
          title="Minimize"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
      </div>
      
      {/* Node list */}
      <div className="flex-1 overflow-y-auto p-2">
        {filteredNodes ? (
          // Search results
          <div className="space-y-1">
            {filteredNodes.map((node) => (
              <button
                key={node.type}
                className="palette-item w-full text-left"
                onClick={() => handleAddNode(node.type)}
                draggable
                onDragStart={(e) => handleDragStart(e, node.type)}
              >
                <GripVertical className="w-3 h-3 text-muted-foreground" />
                <span className={categoryColors[node.category]}>
                  {categoryIcons[node.category]}
                </span>
                <span className="text-sidebar-foreground">{node.name}</span>
              </button>
            ))}
            {filteredNodes.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No nodes found
              </p>
            )}
          </div>
        ) : (
          // Category list
          <div className="space-y-1">
            {categories.map((category) => {
              const nodes = getNodesByCategory(category);
              const isExpanded = expandedCategories.has(category);
              
              return (
                <div key={category} className="palette-category">
                  <button
                    className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                    onClick={() => toggleCategory(category)}
                  >
                    <motion.div
                      animate={{ rotate: isExpanded ? 90 : 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </motion.div>
                    <span className={categoryColors[category]}>
                      {categoryIcons[category]}
                    </span>
                    <span className="capitalize">{category}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {nodes.length}
                    </span>
                  </button>
                  
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="pl-4 space-y-0.5 pt-1">
                          {nodes.map((node) => (
                            <button
                              key={node.type}
                              className="palette-item w-full text-left"
                              onClick={() => handleAddNode(node.type)}
                              draggable
                              onDragStart={(e) => handleDragStart(e, node.type)}
                              title={node.description}
                            >
                              <GripVertical className="w-3 h-3 text-muted-foreground" />
                              <div className={`w-2 h-2 rounded-full ${categoryColors[category]}`} 
                                   style={{ backgroundColor: 'currentColor' }} />
                              <span className="text-sidebar-foreground">{node.name}</span>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Examples */}
      <div className="border-t border-sidebar-border">
        <button
          className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          onClick={() => setExamplesExpanded(!examplesExpanded)}
        >
          <motion.div
            animate={{ rotate: examplesExpanded ? 90 : 0 }}
            transition={{ duration: 0.15 }}
          >
            <ChevronRight className="w-4 h-4" />
          </motion.div>
          <BookOpen className="w-4 h-4 text-port-html" />
          <span>Examples</span>
          <span className="ml-auto text-xs text-muted-foreground">
            {examples.length}
          </span>
        </button>
        <AnimatePresence>
          {examplesExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="pl-4 space-y-0.5 pt-1 pb-2">
                {examples.map((ex) => (
                  <button
                    key={ex.id}
                    className="palette-item w-full text-left"
                    onClick={() => handleLoadExample(ex.graph)}
                    title={ex.description}
                  >
                    <GripVertical className="w-3 h-3 text-muted-foreground" />
                    <span className="text-sidebar-foreground">{ex.name}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
