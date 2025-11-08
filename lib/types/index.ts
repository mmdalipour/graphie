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

