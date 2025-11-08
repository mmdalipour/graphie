import { useRef, useCallback, useState, useEffect } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { GraphData, Node, Edge, GraphOptions } from "@/types/graph";
import { GraphControls } from "./GraphControls";
import { GraphStats } from "./GraphStats";
import { getNeighborhood } from "@/lib/graphData";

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
  const graphRef = useRef<any>();
  const [graphData, setGraphData] = useState(() => ({
    nodes: data.nodes,
    links: data.edges,
  }));
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<{ nodes: Node[]; edges: Edge[] }>>([]);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setGraphData({
      nodes: data.nodes,
      links: data.edges,
    });
  }, [data]);

  const handleNodeClick = useCallback(
    (node: any) => {
      if (isAnimating) return;

      setIsAnimating(true);
      setSelectedNode(node.id);

      // Save current state to history
      setHistory((prev) => [...prev, { nodes: data.nodes, edges: data.edges }]);

      // Get neighborhood
      const neighborhood = getNeighborhood(node.id, data, 2);

      // Animate transition
      setTimeout(() => {
        setGraphData({
          nodes: neighborhood.nodes,
          links: neighborhood.edges,
        });
        setIsAnimating(false);

        // Center on clicked node
        setTimeout(() => {
          if (graphRef.current) {
            graphRef.current.centerAt(node.x, node.y, 1000);
            graphRef.current.zoom(2, 1000);
          }
        }, 100);
      }, 300);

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
      setGraphData({
        nodes: previousState.nodes,
        links: previousState.edges,
      });
      setSelectedNode(null);
      setIsAnimating(false);

      setTimeout(() => {
        if (graphRef.current) {
          graphRef.current.zoomToFit(1000);
        }
      }, 100);
    }, 300);
  }, [history, isAnimating]);

  const handleZoomIn = useCallback(() => {
    if (graphRef.current) {
      const currentZoom = graphRef.current.zoom();
      graphRef.current.zoom(currentZoom * 1.3, 300);
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    if (graphRef.current) {
      const currentZoom = graphRef.current.zoom();
      graphRef.current.zoom(currentZoom / 1.3, 300);
    }
  }, []);

  const handleFitView = useCallback(() => {
    if (graphRef.current) {
      graphRef.current.zoomToFit(400);
    }
  }, []);

  return (
    <div
      className="relative rounded-2xl overflow-hidden shadow-xl border border-border"
      style={{ width, height }}
    >
      <div className="absolute inset-0 bg-graph-bg">
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          width={typeof width === "string" ? undefined : width}
          height={height}
          nodeLabel="label"
          nodeColor={(node: any) =>
            node.id === selectedNode
              ? "hsl(var(--graph-node-active))"
              : "hsl(var(--graph-node))"
          }
          nodeRelSize={6}
          nodeCanvasObject={(node: any, ctx, globalScale) => {
            const label = node.label || node.id;
            const fontSize = 12 / globalScale;
            const isSelected = node.id === selectedNode;
            const nodeRadius = 6;

            // Node shadow
            ctx.shadowColor = "hsl(var(--graph-shadow) / 0.3)";
            ctx.shadowBlur = isSelected ? 20 : 10;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 2;

            // Node fill
            ctx.beginPath();
            ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
            ctx.fillStyle = isSelected
              ? "hsl(var(--graph-node-active))"
              : "hsl(var(--graph-node))";
            ctx.fill();

            // Node border
            ctx.strokeStyle = isSelected
              ? "hsl(var(--graph-node-hover))"
              : "hsl(var(--graph-node-border))";
            ctx.lineWidth = isSelected ? 2.5 / globalScale : 1.5 / globalScale;
            ctx.stroke();

            ctx.shadowBlur = 0;

            // Label
            ctx.font = `${fontSize}px Inter, sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "hsl(var(--foreground))";
            ctx.fillText(label, node.x, node.y + nodeRadius + fontSize);
          }}
          nodeCanvasObjectMode={() => "replace"}
          linkColor={() => "hsl(var(--graph-edge))"}
          linkWidth={1.5}
          linkDirectionalParticles={2}
          linkDirectionalParticleWidth={2}
          linkDirectionalParticleSpeed={0.004}
          onNodeClick={handleNodeClick}
          onNodeHover={(node) => {
            document.body.style.cursor = node ? "pointer" : "default";
          }}
          cooldownTicks={100}
          warmupTicks={100}
          enableNodeDrag={true}
          enableZoomInteraction={true}
          enablePanInteraction={true}
        />
      </div>

      <GraphControls
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFitView={handleFitView}
        onBack={handleBack}
        showBack={history.length > 0}
      />

      <GraphStats
        data={{ nodes: graphData.nodes, edges: graphData.links || [] }}
        selectedNode={selectedNode}
      />
    </div>
  );
};
