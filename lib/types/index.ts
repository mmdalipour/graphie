export interface Node {
  id: string;
  label?: string;
  meta?: Record<string, any>;
  x?: number;
  y?: number;
  color?: string;
}

export interface Edge {
  source: string;
  target: string;
  weight?: number;
  meta?: Record<string, any>;
}

export interface GraphData {
  nodes: Node[];
  edges: Edge[];
  // Optional: explicitly define separate graph groups
  // If not provided, disconnected components will be auto-detected
  groups?: GraphGroup[];
}

export interface GraphGroup {
  id: string;
  nodeIds: string[];
  position?: { x: number; y: number }; // Optional fixed position for the group center
  label?: string;
}

export interface GraphOptions {
  maxVisibleNodes?: number;
  animation?: {
    durationMs?: number;
    easing?: string;
  };
}

export interface GraphieProps {
  data: GraphData;
  width?: string | number;
  height?: number;
  onNodeClick?: (node: Node) => void;
  options?: GraphOptions;
  className?: string;
}

