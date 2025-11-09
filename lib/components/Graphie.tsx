import { useCallback, useState, useEffect, useRef } from "react";
import { GraphData, Node, GraphieProps } from "../types";
import { getNeighborhood } from "../utils/graphData";
import { Canvas2DRenderer } from "./Canvas2DRenderer";

export const Graphie = ({
  data,
  width = "100%",
  height = 600,
  onNodeClick,
  options = {},
  className = "",
}: GraphieProps) => {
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

  return (
    <div
      ref={containerRef}
      className={combinedClassName}
      style={{ 
        position: 'relative',
        width, 
        height,
        border: '1px solid #e2e8f0',
        background: '#ffffff'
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
      />

      {/* Stats overlay */}
      <div 
        className="graphie-stats"
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '16px',
          zIndex: 100,
          padding: '12px',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(8px)',
          borderRadius: '8px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          fontSize: '14px',
          pointerEvents: 'none'
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#6366f1' }} />
            <span style={{ color: '#64748b' }}>Nodes:</span>
            <span style={{ fontWeight: 600 }}>{graphData.nodes.length}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#94a3b8' }} />
            <span style={{ color: '#64748b' }}>Edges:</span>
            <span style={{ fontWeight: 600 }}>{graphData.edges.length}</span>
          </div>
          {selectedNode && (
            <div style={{ marginTop: '4px', paddingTop: '4px', borderTop: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                Selected: {selectedNode}
              </span>
            </div>
          )}
        </div>
      </div>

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
            setResetCamera(prev => prev + 1); // Trigger camera reset
            setSelectedNode(null);
            
            // Short cooldown to prevent accidental double-clicks
            setTimeout(() => {
              setIsAnimating(false);
            }, 100);
          }}
          className="graphie-back-button"
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            zIndex: 100,
            padding: '8px 16px',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(8px)',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            color: '#334155',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          }}
          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 1)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.95)'}
        >
          ← Back
        </button>
      )}
    </div>
  );
};

