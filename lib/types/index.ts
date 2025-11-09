export interface Node {
  id: string;
  label?: string;
  meta?: Record<string, unknown>;
  x?: number;
  y?: number;
  color?: string;
}

export interface Edge {
  source: string;
  target: string;
  weight?: number;
  meta?: Record<string, unknown>;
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

export interface NodeRenderProps {
  ctx: CanvasRenderingContext2D;
  node: Node & { x: number; y: number };
  state: {
    isHovered: boolean;
    isSelected: boolean;
    isConnected: boolean;
  };
  config: {
    radius: number;
    fontSize: number;
    scale: number;
  };
  colors: {
    defaultColor: string;
    selectedColor: string;
    hoveredColor: string;
    connectedColor: string;
    borderColor: string;
    hoveredBorderColor: string;
    selectedBorderColor: string;
    connectedBorderColor: string;
    labelColor: string;
  };
}

export interface GraphConfig {
  // Node styling
  node?: {
    defaultColor?: string;
    selectedColor?: string;
    hoveredColor?: string;
    connectedColor?: string;
    radius?: number;
    borderColor?: string;
    hoveredBorderColor?: string;
    selectedBorderColor?: string;
    connectedBorderColor?: string;
    borderWidth?: number;
    fontSize?: number;
    labelColor?: string;
    // Custom render function for nodes
    render?: (props: NodeRenderProps) => void;
  };
  // Edge styling
  edge?: {
    defaultColor?: string;
    highlightedColor?: string;
    defaultWidth?: number;
    highlightedWidth?: number;
  };
  // Container styling
  container?: {
    background?: string;
    border?: string;
  };
  // Stats overlay styling
  stats?: {
    show?: boolean;
    background?: string;
    textColor?: string;
    secondaryTextColor?: string;
    position?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
  };
  // Back button styling
  backButton?: {
    background?: string;
    textColor?: string;
    border?: string;
    position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  };
  // Camera and animation
  camera?: {
    initialZoom?: number;
    minZoom?: number;
    maxZoom?: number;
    fitPadding?: number;
    animationDuration?: number;
  };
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
  config?: GraphConfig;
  options?: GraphOptions;
  className?: string;
}

