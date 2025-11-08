import { useCallback, useState, useEffect, useRef } from "react";
import { GraphData, Node, Edge, GraphOptions } from "@/types/graph";
import { GraphControls } from "./GraphControls";
import { GraphStats } from "./GraphStats";
import { getNeighborhood } from "@/lib/graphData";
import { Canvas2DRenderer } from "./Canvas2DRenderer";

interface RelationGraphProps {
  data: GraphData;
  width?: string | number;
  height?: number;
  onNodeClick?: (node: Node) => void;
  options?: GraphOptions;
}

export const RelationGraph = ({
  data,
  width = "100%",
  height = 600,
  onNodeClick,
  options = {},
}: RelationGraphProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);
  const [graphData, setGraphData] = useState(data);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [history, setHistory] = useState<GraphData[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);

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

      // Animate transition
      setTimeout(() => {
        setGraphData(neighborhood);
        setIsAnimating(false);
      }, 350);

      onNodeClick?.(node);
    },
    [data, graphData, isAnimating, onNodeClick]
  );

  const handleBack = useCallback(() => {
    if (history.length === 0 || isAnimating) return;

    setIsAnimating(true);
    const previousState = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));

    setTimeout(() => {
      setGraphData(previousState);
      setSelectedNode(null);
      setIsAnimating(false);
    }, 350);
  }, [history, isAnimating]);

  const handleZoomIn = useCallback(() => {
    // Handled by Canvas2DRenderer
  }, []);

  const handleZoomOut = useCallback(() => {
    // Handled by Canvas2DRenderer
  }, []);

  const handleFitView = useCallback(() => {
    // Handled by Canvas2DRenderer
  }, []);

  const handleNodeHover = useCallback((node: Node | null) => {
    document.body.style.cursor = node ? "pointer" : "grab";
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative rounded-2xl overflow-hidden shadow-xl border border-border bg-graph-bg"
      style={{ width, height }}
    >
      <Canvas2DRenderer
        data={graphData}
        width={containerWidth}
        height={height}
        selectedNode={selectedNode}
        onNodeClick={handleNodeClick}
        onNodeHover={handleNodeHover}
      />

      <GraphControls
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFitView={handleFitView}
        onBack={handleBack}
        showBack={history.length > 0}
      />

      <GraphStats data={graphData} selectedNode={selectedNode} />
    </div>
  );
};
