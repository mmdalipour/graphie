# Graphie

A powerful and lightweight React graph visualization library with interactive force-directed layouts built on D3-force and Canvas 2D rendering.

[![npm version](https://img.shields.io/npm/v/graphie.svg)](https://www.npmjs.com/package/graphie)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

## Features

- 🚀 **High Performance**: Canvas 2D rendering for smooth interactions with large graphs
- ⚡ **Force-Directed Layout**: Physics-based layout using D3-force simulation
- 🎨 **Customizable**: Custom node colors, sizes, and styling
- 🖱️ **Interactive**: Pan, zoom, click, and hover interactions out of the box
- 📦 **Lightweight**: Minimal dependencies, only requires React and D3-force
- 🎯 **TypeScript**: Full TypeScript support with type definitions
- 🔍 **Neighborhood Exploration**: Click nodes to explore their connected subgraphs

## Installation

```bash
npm install graphie
# or
yarn add graphie
# or
pnpm add graphie
```

## Quick Start

```tsx
import { Graphie, generateSampleGraph } from 'graphie';

function App() {
  const graphData = generateSampleGraph();

  return (
    <Graphie
      data={graphData}
      height={600}
      onNodeClick={(node) => {
        console.log('Node clicked:', node);
      }}
    />
  );
}
```

## API Reference

### Graphie Component

The main component for rendering graph visualizations.

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `data` | `GraphData` | **Required** | The graph data containing nodes and edges |
| `width` | `string \| number` | `"100%"` | Width of the graph container |
| `height` | `number` | `600` | Height of the graph container in pixels |
| `onNodeClick` | `(node: Node) => void` | `undefined` | Callback fired when a node is clicked |
| `options` | `GraphOptions` | `{}` | Additional configuration options |
| `className` | `string` | `""` | Additional CSS classes for the container |

### Types

#### GraphData

```typescript
type GraphData = {
  nodes: Node[];
  edges: Edge[];
};
```

#### Node

```typescript
type Node = {
  id: string;           // Unique identifier for the node
  label?: string;       // Display label for the node
  meta?: Record<string, any>;  // Additional metadata
  x?: number;          // Initial x position
  y?: number;          // Initial y position
  color?: string;      // Custom node color (hex or CSS color)
};
```

#### Edge

```typescript
type Edge = {
  source: string;      // ID of the source node
  target: string;      // ID of the target node
  weight?: number;     // Optional edge weight
  meta?: Record<string, any>;  // Additional metadata
};
```

#### GraphOptions

```typescript
type GraphOptions = {
  maxVisibleNodes?: number;
  animation?: {
    durationMs?: number;
    easing?: string;
  };
};
```

### Utility Functions

#### generateSampleGraph()

Generates a sample hierarchical graph data for testing and demonstration purposes.

```typescript
import { generateSampleGraph } from 'graphie';

const sampleData = generateSampleGraph();
```

#### getNeighborhood(nodeId, data, depth)

Gets the neighborhood subgraph of a specific node up to a certain depth.

```typescript
import { getNeighborhood } from 'graphie';

const neighborhood = getNeighborhood('node-1', graphData, 2);
```

**Parameters:**
- `nodeId` (string): The ID of the node to start from
- `data` (GraphData): The complete graph data
- `depth` (number): How many levels deep to traverse (default: 1)

## Examples

### Basic Usage

```tsx
import { Graphie } from 'graphie';

function BasicExample() {
  const data = {
    nodes: [
      { id: '1', label: 'Node 1' },
      { id: '2', label: 'Node 2' },
      { id: '3', label: 'Node 3' },
    ],
    edges: [
      { source: '1', target: '2' },
      { source: '2', target: '3' },
    ],
  };

  return <Graphie data={data} height={500} />;
}
```

### Custom Node Colors

```tsx
import { Graphie } from 'graphie';

function ColoredGraph() {
  const data = {
    nodes: [
      { id: '1', label: 'Red', color: '#ff6b6b' },
      { id: '2', label: 'Blue', color: '#4ecdc4' },
      { id: '3', label: 'Green', color: '#45b7d1' },
    ],
    edges: [
      { source: '1', target: '2' },
      { source: '2', target: '3' },
    ],
  };

  return <Graphie data={data} height={500} />;
}
```

### Interactive Graph with Callbacks

```tsx
import { Graphie, Node } from 'graphie';
import { useState } from 'react';

function InteractiveGraph() {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const data = {
    nodes: [
      { id: '1', label: 'Node 1' },
      { id: '2', label: 'Node 2' },
      { id: '3', label: 'Node 3' },
    ],
    edges: [
      { source: '1', target: '2' },
      { source: '2', target: '3' },
    ],
  };

  return (
    <div>
      <Graphie
        data={data}
        height={500}
        onNodeClick={(node) => setSelectedNode(node)}
      />
      {selectedNode && (
        <div>
          <h3>Selected Node</h3>
          <p>ID: {selectedNode.id}</p>
          <p>Label: {selectedNode.label}</p>
        </div>
      )}
    </div>
  );
}
```

### Dynamic Graph Updates

```tsx
import { Graphie, GraphData } from 'graphie';
import { useState } from 'react';

function DynamicGraph() {
  const [data, setData] = useState<GraphData>({
    nodes: [{ id: '1', label: 'Node 1' }],
    edges: [],
  });

  const addNode = () => {
    const newId = String(data.nodes.length + 1);
    setData({
      nodes: [...data.nodes, { id: newId, label: `Node ${newId}` }],
      edges: data.edges,
    });
  };

  return (
    <div>
      <button onClick={addNode}>Add Node</button>
      <Graphie data={data} height={500} />
    </div>
  );
}
```

## Features in Detail

### Pan and Zoom

Users can:
- **Pan**: Click and drag the canvas to move around
- **Zoom**: Use mouse wheel to zoom in/out
- The zoom is centered around the cursor position for intuitive navigation

### Node Interaction

- **Click**: Click on nodes to trigger the `onNodeClick` callback and explore neighborhoods
- **Hover**: Visual feedback on hover with color changes and cursor updates

### Force-Directed Layout

The graph uses D3-force simulation with:
- **Link force**: Keeps connected nodes at a comfortable distance
- **Charge force**: Applies repulsion between nodes to prevent overlap
- **Center force**: Pulls nodes toward the center of the canvas
- **Collision force**: Prevents nodes from overlapping

### Neighborhood Exploration

When a node is clicked, the graph automatically:
1. Saves the current state to history
2. Finds all nodes within 2 degrees of separation
3. Smoothly transitions to show only the neighborhood
4. Shows a "Back" button to return to the previous view

## Browser Support

Graphie works in all modern browsers that support:
- Canvas 2D
- ES6+
- React 18+

## Performance

- Optimized Canvas 2D rendering
- Efficient force simulation from D3
- Handles graphs with hundreds of nodes smoothly
- RequestAnimationFrame for smooth animations

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT © Graphie

## Acknowledgments

Built with:
- [React](https://reactjs.org/)
- [D3-force](https://github.com/d3/d3-force)
- Canvas 2D API
