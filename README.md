# Graphie

A powerful and lightweight React graph visualization library with interactive force-directed layouts built with a custom physics simulation engine and Canvas 2D rendering.

[![npm version](https://img.shields.io/npm/v/graphie.svg)](https://www.npmjs.com/package/graphie)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

## Features

- 🚀 **High Performance**: Canvas 2D rendering for smooth interactions with large graphs
- ⚡ **Force-Directed Layout**: Physics-based layout using custom simulation engine
- 🎨 **Customizable**: Custom node colors, sizes, and styling
- 🖱️ **Interactive**: Pan, zoom, click, and hover interactions out of the box
- 📦 **Lightweight**: Zero dependencies, only requires React
- 🎯 **TypeScript**: Full TypeScript support with type definitions
- 🔍 **Neighborhood Exploration**: Click nodes to explore their connected subgraphs
- ⚙️ **Custom Physics**: Built-in force simulation with link, charge, center, and collision forces
- 🔀 **Multiple Separated Graphs**: Automatically detects and displays disconnected graph components in a single canvas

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
  groups?: GraphGroup[];  // Optional: explicitly define separate graph groups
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

#### GraphGroup

```typescript
type GraphGroup = {
  id: string;                          // Unique identifier for the group
  nodeIds: string[];                   // IDs of nodes in this group
  position?: { x: number; y: number }; // Optional fixed position for the group center
  label?: string;                      // Optional label for the group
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

#### generateMultipleGraphs()

Generates multiple separated graphs for demonstration of the multi-graph feature.

```typescript
import { generateMultipleGraphs } from 'graphie';

const multiGraphData = generateMultipleGraphs();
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

#### detectGraphComponents(data)

Automatically detects disconnected graph components using a breadth-first search algorithm.

```typescript
import { detectGraphComponents } from 'graphie';

const components = detectGraphComponents(graphData);
console.log(`Found ${components.length} separated graphs`);
```

**Parameters:**
- `data` (GraphData): The graph data to analyze

**Returns:** Array of `GraphGroup` objects representing disconnected components

#### calculateBoundingBox(nodes)

Calculates the bounding box for a set of nodes.

```typescript
import { calculateBoundingBox } from 'graphie';

const bbox = calculateBoundingBox(nodes);
console.log(`Width: ${bbox.width}, Height: ${bbox.height}`);
```

**Parameters:**
- `nodes` (Node[]): Array of nodes with x and y positions

**Returns:** Object containing `minX`, `minY`, `maxX`, `maxY`, `width`, `height`, `centerX`, `centerY`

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

### Multiple Separated Graphs

Graphie automatically detects and displays disconnected graph components in a single canvas. Each component is positioned in its own region and maintains independent physics simulation.

```tsx
import { Graphie, generateMultipleGraphs, detectGraphComponents } from 'graphie';

function MultiGraphExample() {
  const graphData = generateMultipleGraphs();
  const components = detectGraphComponents(graphData);

  return (
    <div>
      <p>Detected {components.length} separated graphs</p>
      <Graphie data={graphData} height={700} />
    </div>
  );
}
```

You can also manually define graph groups with custom positions:

```tsx
import { Graphie, GraphData } from 'graphie';

function CustomGroupedGraphs() {
  const data: GraphData = {
    nodes: [
      // Graph 1
      { id: '1', label: 'A', color: '#ff6b6b' },
      { id: '2', label: 'B', color: '#ff6b6b' },
      // Graph 2
      { id: '3', label: 'C', color: '#4ecdc4' },
      { id: '4', label: 'D', color: '#4ecdc4' },
    ],
    edges: [
      { source: '1', target: '2' },
      { source: '3', target: '4' },
    ],
    groups: [
      {
        id: 'group1',
        nodeIds: ['1', '2'],
        label: 'Team A',
        position: { x: 200, y: 300 } // Optional fixed position
      },
      {
        id: 'group2',
        nodeIds: ['3', '4'],
        label: 'Team B',
        position: { x: 600, y: 300 }
      }
    ]
  };

  return <Graphie data={data} height={600} />;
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

The graph uses a custom physics simulation engine with:
- **Link force**: Keeps connected nodes at a comfortable distance using spring-like forces
- **Charge force**: Applies repulsion between nodes to prevent overlap
- **Center force**: Pulls nodes toward the center of the canvas
- **Collision force**: Prevents nodes from overlapping with configurable collision radius

### Neighborhood Exploration

When a node is clicked, the graph automatically:
1. Saves the current state to history
2. Finds all nodes within 2 degrees of separation
3. Smoothly transitions to show only the neighborhood
4. Shows a "Back" button to return to the previous view

### Multiple Separated Graphs

Graphie intelligently handles disconnected graph components:

#### Automatic Detection
- Uses breadth-first search to identify disconnected components
- No configuration needed - works automatically with any graph data
- Components are detected when there are no edges connecting different groups of nodes

#### Smart Layout
- Multiple graphs are arranged in a grid layout for optimal viewing
- Grid dimensions automatically calculated based on number of components
- Each component gets its own space with configurable padding

#### Independent Physics
- Each graph component has its own force simulation
- Nodes within a component interact with each other
- Components are kept separated by repulsion forces
- Maintains the hexagonal layout pattern within each component

#### Manual Control (Optional)
- Optionally specify graph groups explicitly via the `groups` property
- Define custom positions for each component
- Add labels to identify different graph groups

## Browser Support

Graphie works in all modern browsers that support:
- Canvas 2D
- ES6+
- React 18+

## Performance

- Optimized Canvas 2D rendering
- Efficient custom force simulation with optimized physics calculations
- Handles graphs with hundreds of nodes smoothly
- RequestAnimationFrame for smooth 60fps animations
- No external dependencies for maximum performance

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT © Graphie

## Acknowledgments

Built with:
- [React](https://reactjs.org/)
- Canvas 2D API
- Custom physics simulation engine
