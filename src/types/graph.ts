export type Node = {
  id: string;
  label?: string;
  meta?: Record<string, any>;
  x?: number;
  y?: number;
  color?: string;
};

export type Edge = {
  source: string;
  target: string;
  weight?: number;
  meta?: Record<string, any>;
};

export type GraphData = {
  nodes: Node[];
  edges: Edge[];
};

export type GraphOptions = {
  maxVisibleNodes?: number;
  animation?: {
    durationMs?: number;
    easing?: string;
  };
};
