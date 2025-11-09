import { useCallback, useState, useEffect, useRef } from "react";
import { GraphData, Node, GraphieProps, GraphConfig } from "../types";
import { getNeighborhood } from "../utils/graphData";
import { Canvas2DRenderer } from "./Canvas2DRenderer";

const defaultConfig: GraphConfig = {
  node: {
    defaultColor: "#6366f1",
    selectedColor: "#10b981",
    hoveredColor: "#f59e0b",
    connectedColor: "#fcd34d",
    radius: 8,
    borderColor: "#e2e8f0",
    hoveredBorderColor: "#fbbf24",
    selectedBorderColor: "#34d399",
    connectedBorderColor: "#fde68a",
    borderWidth: 1.5,
    fontSize: 12,
    labelColor: "#1e293b",
  },
  edge: {
    defaultColor: "#94a3b8",
    highlightedColor: "#fb923c",
    defaultWidth: 1.5,
    highlightedWidth: 2.5,
  },
  container: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
  },
  stats: {
    show: true,
    background: "rgba(255, 255, 255, 0.95)",
    textColor: "#1e293b",
    secondaryTextColor: "#64748b",
    position: "bottom-left",
  },
  backButton: {
    background: "rgba(255, 255, 255, 0.95)",
    textColor: "#334155",
    border: "1px solid #e2e8f0",
    position: "top-right",
  },
  camera: {
    initialZoom: 1,
    minZoom: 0.1,
    maxZoom: 5,
    fitPadding: 60,
    animationDuration: 300,
  },
};

export const Graphie = ({
  data,
  width = "100%",
  height = 600,
  onNodeClick,
  config = {},
  options = {},
  className = "",
}: GraphieProps) => {
  // Merge user config with defaults
  const mergedConfig: GraphConfig = {
    node: { ...defaultConfig.node, ...config.node },
    edge: { ...defaultConfig.edge, ...config.edge },
    container: { ...defaultConfig.container, ...config.container },
    stats: { ...defaultConfig.stats, ...config.stats },
    backButton: { ...defaultConfig.backButton, ...config.backButton },
    camera: { ...defaultConfig.camera, ...config.camera },
  };
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);
  const [graphData, setGraphData] = useState(data);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [history, setHistory] = useState<GraphData[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [resetCamera, setResetCamera] = useState(0);

  useEffect(() => {
    if (containerRef.current) {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          setContainerWidth(entry.contentRect.width);
        }
      });
      observer.observe(containerRef.current);
      return () => observer.disconnect();
    }
  }, []);

  useEffect(() => {
    setGraphData(data);
  }, [data]);

  const handleNodeClick = useCallback(
    (node: Node) => {
      if (isAnimating) return;

      setIsAnimating(true);
      setSelectedNode(node.id);

      // Save current state to history
      setHistory((prev) => [...prev, graphData]);

      // Get neighborhood
      const neighborhood = getNeighborhood(node.id, data, 2);

      // Immediate transition - no animation delay
      setGraphData(neighborhood);
      setResetCamera(prev => prev + 1); // Trigger camera reset
      
      // Short cooldown to prevent accidental double-clicks
      setTimeout(() => {
        setIsAnimating(false);
      }, 100);

      onNodeClick?.(node);
    },
    [data, graphData, isAnimating, onNodeClick]
  );

  const handleNodeHover = useCallback((node: Node | null) => {
    // Cursor is now handled by Canvas2DRenderer
  }, []);

  const baseClassName = "graphie-container relative rounded-2xl overflow-hidden shadow-xl";
  const combinedClassName = className ? `${baseClassName} ${className}` : baseClassName;

  // Helper to get position styles
  const getPositionStyles = (position?: string) => {
    switch (position) {
      case 'top-left':
        return { top: '16px', left: '16px' };
      case 'top-right':
        return { top: '16px', right: '16px' };
      case 'bottom-left':
        return { bottom: '16px', left: '16px' };
      case 'bottom-right':
        return { bottom: '16px', right: '16px' };
      default:
        return {};
    }
  };

  return (
    <div
      ref={containerRef}
      className={combinedClassName}
      style={{ 
        position: 'relative',
        width, 
        height,
        border: mergedConfig.container?.border,
        background: mergedConfig.container?.background,
      }}
    >
      <Canvas2DRenderer
        data={graphData}
        width={containerWidth}
        height={height}
        selectedNode={selectedNode}
        onNodeClick={handleNodeClick}
        onNodeHover={handleNodeHover}
        resetCamera={resetCamera}
        config={mergedConfig}
      />

      {/* Stats overlay */}
      {mergedConfig.stats?.show !== false && (
        <div 
          className="graphie-stats"
          style={{
            position: 'absolute',
            ...getPositionStyles(mergedConfig.stats?.position),
            zIndex: 100,
            padding: '12px',
            background: mergedConfig.stats?.background,
            backdropFilter: 'blur(8px)',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            fontSize: '14px',
            pointerEvents: 'none'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: mergedConfig.node?.defaultColor }} />
              <span style={{ color: mergedConfig.stats?.secondaryTextColor }}>Nodes:</span>
              <span style={{ fontWeight: 600, color: mergedConfig.stats?.textColor }}>{graphData.nodes.length}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: mergedConfig.edge?.defaultColor }} />
              <span style={{ color: mergedConfig.stats?.secondaryTextColor }}>Edges:</span>
              <span style={{ fontWeight: 600, color: mergedConfig.stats?.textColor }}>{graphData.edges.length}</span>
            </div>
            {selectedNode && (
              <div style={{ marginTop: '4px', paddingTop: '4px', borderTop: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '12px', color: mergedConfig.stats?.secondaryTextColor }}>
                  Selected: {selectedNode}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Back button */}
      {history.length > 0 && (
        <button
          onClick={() => {
            if (isAnimating) return;
            setIsAnimating(true);
            const previousState = history[history.length - 1];
            setHistory((prev) => prev.slice(0, -1));
            
            // Immediate transition - no animation delay
            setGraphData(previousState);
            setResetCamera(prev => prev + 1);
            setSelectedNode(null);
            
            // Short cooldown to prevent accidental double-clicks
            setTimeout(() => {
              setIsAnimating(false);
            }, 100);
          }}
          className="graphie-back-button"
          style={{
            position: 'absolute',
            ...getPositionStyles(mergedConfig.backButton?.position),
            zIndex: 100,
            padding: '8px 16px',
            background: mergedConfig.backButton?.background,
            backdropFilter: 'blur(8px)',
            borderRadius: '8px',
            border: mergedConfig.backButton?.border,
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            color: mergedConfig.backButton?.textColor,
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          }}
          onMouseOver={(e) => {
            const bg = mergedConfig.backButton?.background || 'rgba(255, 255, 255, 0.95)';
            e.currentTarget.style.background = bg.replace('0.95', '1');
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = mergedConfig.backButton?.background || 'rgba(255, 255, 255, 0.95)';
          }}
        >
          ← Back
        </button>
      )}
    </div>
  );
};

