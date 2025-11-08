import { useRef, useEffect, useCallback } from "react";
import { SimNode, SimLink, createForceSimulation } from "@/lib/forceLayout";
import { GraphData, Node } from "@/types/graph";

interface Canvas2DRendererProps {
  data: GraphData;
  width: number;
  height: number;
  selectedNode: string | null;
  onNodeClick: (node: Node) => void;
  onNodeHover: (node: Node | null) => void;
}

export const Canvas2DRenderer = ({
  data,
  width,
  height,
  selectedNode,
  onNodeClick,
  onNodeHover,
}: Canvas2DRendererProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<{ nodes: SimNode[]; links: SimLink[] } | null>(null);
  const animationRef = useRef<number>();
  const transformRef = useRef({ x: 0, y: 0, scale: 1 });
  const isDraggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const hoveredNodeRef = useRef<SimNode | null>(null);

  useEffect(() => {
    const { simulation, nodes, links } = createForceSimulation(
      data.nodes,
      data.edges,
      width,
      height
    );
    simRef.current = { nodes, links };

    const animate = () => {
      render();
      animationRef.current = requestAnimationFrame(animate);
    };

    simulation.on("tick", () => {
      render();
    });

    animate();

    return () => {
      simulation.stop();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [data, width, height]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !simRef.current) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { nodes, links } = simRef.current;
    const transform = transformRef.current;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Apply transform
    ctx.save();
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.scale, transform.scale);

    // Draw links
    ctx.strokeStyle = "hsl(var(--graph-edge))";
    ctx.lineWidth = 1.5 / transform.scale;
    links.forEach((link) => {
      ctx.beginPath();
      ctx.moveTo(link.source.x, link.source.y);
      ctx.lineTo(link.target.x, link.target.y);
      ctx.stroke();
    });

    // Draw nodes
    nodes.forEach((node) => {
      const isSelected = node.id === selectedNode;
      const isHovered = hoveredNodeRef.current?.id === node.id;
      const nodeRadius = 8;

      // Shadow
      if (isSelected || isHovered) {
        ctx.shadowColor = "hsl(var(--graph-shadow) / 0.3)";
        ctx.shadowBlur = isSelected ? 20 : 15;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 2;
      }

      // Node fill
      ctx.beginPath();
      ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
      ctx.fillStyle = isSelected
        ? "hsl(var(--graph-node-active))"
        : isHovered
        ? "hsl(var(--graph-node-hover))"
        : "hsl(var(--graph-node))";
      ctx.fill();

      // Node border
      ctx.strokeStyle = isSelected || isHovered
        ? "hsl(var(--graph-node-hover))"
        : "hsl(var(--graph-node-border))";
      ctx.lineWidth = (isSelected ? 2.5 : 1.5) / transform.scale;
      ctx.stroke();

      ctx.shadowBlur = 0;

      // Label
      if (node.label) {
        const fontSize = 12 / transform.scale;
        ctx.font = `${fontSize}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = "hsl(var(--foreground))";
        ctx.fillText(node.label, node.x, node.y + nodeRadius + 4);
      }
    });

    ctx.restore();
  }, [width, height, selectedNode]);

  const getNodeAtPosition = useCallback(
    (x: number, y: number): SimNode | null => {
      if (!simRef.current) return null;

      const transform = transformRef.current;
      const scaledX = (x - transform.x) / transform.scale;
      const scaledY = (y - transform.y) / transform.scale;

      for (const node of simRef.current.nodes) {
        const dx = scaledX - node.x;
        const dy = scaledY - node.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 12) return node;
      }
      return null;
    },
    []
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const node = getNodeAtPosition(x, y);
      if (node) {
        onNodeClick(node);
      } else {
        isDraggingRef.current = true;
        lastPosRef.current = { x: e.clientX, y: e.clientY };
      }
    },
    [getNodeAtPosition, onNodeClick]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (isDraggingRef.current) {
        const dx = e.clientX - lastPosRef.current.x;
        const dy = e.clientY - lastPosRef.current.y;
        transformRef.current.x += dx;
        transformRef.current.y += dy;
        lastPosRef.current = { x: e.clientX, y: e.clientY };
        render();
      } else {
        const node = getNodeAtPosition(x, y);
        if (node !== hoveredNodeRef.current) {
          hoveredNodeRef.current = node;
          onNodeHover(node);
          render();
        }
      }
    },
    [getNodeAtPosition, onNodeHover, render]
  );

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const scaleFactor = e.deltaY > 0 ? 0.9 : 1.1;
      const newScale = Math.max(
        0.1,
        Math.min(5, transformRef.current.scale * scaleFactor)
      );

      transformRef.current.x =
        mouseX - ((mouseX - transformRef.current.x) * newScale) / transformRef.current.scale;
      transformRef.current.y =
        mouseY - ((mouseY - transformRef.current.y) * newScale) / transformRef.current.scale;
      transformRef.current.scale = newScale;

      render();
    },
    [render]
  );

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      style={{ cursor: hoveredNodeRef.current ? "pointer" : "grab" }}
    />
  );
};
