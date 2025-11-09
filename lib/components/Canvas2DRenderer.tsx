import { useRef, useEffect, useCallback, useState } from "react";
import { SimNode, SimLink, createForceSimulation } from "../utils/forceLayout";
import { GraphData, Node, GraphConfig } from "../types";

interface Canvas2DRendererProps {
  data: GraphData;
  width: number;
  height: number;
  selectedNode: string | null;
  onNodeClick: (node: Node) => void;
  onNodeHover: (node: Node | null) => void;
  resetCamera?: number;
  config: GraphConfig;
}

export const Canvas2DRenderer = ({
  data,
  width,
  height,
  selectedNode,
  onNodeClick,
  onNodeHover,
  resetCamera,
  config,
}: Canvas2DRendererProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<{ nodes: SimNode[]; links: SimLink[] } | null>(null);
  const transformRef = useRef({ x: 0, y: 0, scale: 1 });
  const isDraggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const hoveredNodeRef = useRef<SimNode | null>(null);
  const connectedNodesRef = useRef<Set<string>>(new Set());
  
  // Use state for cursor to ensure it updates across all browsers
  const [cursor, setCursor] = useState<string>("grab");

  // Get directly connected nodes (1st layer children/neighbors)
  const getConnectedNodes = useCallback((nodeId: string): Set<string> => {
    const connected = new Set<string>();
    if (!simRef.current) return connected;

    simRef.current.links.forEach((link) => {
      if (link.source.id === nodeId) {
        connected.add(link.target.id);
      } else if (link.target.id === nodeId) {
        connected.add(link.source.id);
      }
    });

    return connected;
  }, [config]);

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

    // Draw links - regular links first
    const hoveredNode = hoveredNodeRef.current;
    const connectedNodes = connectedNodesRef.current;
    
    ctx.beginPath();
    ctx.strokeStyle = config.edge?.defaultColor || "#94a3b8";
    ctx.lineWidth = (config.edge?.defaultWidth || 1.5) / transform.scale;
    links.forEach((link) => {
      // Skip links connected to hovered node (draw them later)
      if (hoveredNode && (link.source.id === hoveredNode.id || link.target.id === hoveredNode.id)) {
        return;
      }
      ctx.moveTo(link.source.x, link.source.y);
      ctx.lineTo(link.target.x, link.target.y);
    });
    ctx.stroke();
    
    // Draw highlighted links connected to hovered node
    if (hoveredNode) {
      ctx.beginPath();
      ctx.strokeStyle = config.edge?.highlightedColor || "#fb923c";
      ctx.lineWidth = (config.edge?.highlightedWidth || 2.5) / transform.scale;
      links.forEach((link) => {
        if (link.source.id === hoveredNode.id || link.target.id === hoveredNode.id) {
          ctx.moveTo(link.source.x, link.source.y);
          ctx.lineTo(link.target.x, link.target.y);
        }
      });
      ctx.stroke();
    }

    // Draw nodes - optimized rendering with connection highlighting
    const nodeRadius = config.node?.radius || 8;
    const fontSize = (config.node?.fontSize || 12) / transform.scale;
    const borderWidth = (config.node?.borderWidth || 1.5) / transform.scale;
    
    // Colors object for custom render functions
    const colors = {
      defaultColor: config.node?.defaultColor || "#6366f1",
      selectedColor: config.node?.selectedColor || "#10b981",
      hoveredColor: config.node?.hoveredColor || "#f59e0b",
      connectedColor: config.node?.connectedColor || "#fcd34d",
      borderColor: config.node?.borderColor || "#e2e8f0",
      hoveredBorderColor: config.node?.hoveredBorderColor || "#fbbf24",
      selectedBorderColor: config.node?.selectedBorderColor || "#34d399",
      connectedBorderColor: config.node?.connectedBorderColor || "#fde68a",
      labelColor: config.node?.labelColor || "#1e293b",
    };
    
    // Default node renderer
    const defaultNodeRenderer = (
      node: SimNode,
      isSelected: boolean,
      isHovered: boolean,
      isConnected: boolean
    ) => {
      if (!isSelected && !isHovered && !isConnected) {
        // Regular node
        ctx.beginPath();
        ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
        ctx.fillStyle = node.color || colors.defaultColor;
        ctx.fill();
        ctx.strokeStyle = colors.borderColor;
        ctx.lineWidth = borderWidth;
        ctx.stroke();
      } else if (isConnected && !isSelected && !isHovered) {
        // Connected node
        ctx.beginPath();
        ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
        ctx.fillStyle = node.color || colors.connectedColor;
        ctx.fill();
      } else if (isSelected || isHovered) {
        // Selected/hovered node
        ctx.beginPath();
        ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
        ctx.fillStyle = node.color || (isHovered ? colors.hoveredColor : colors.selectedColor);
        ctx.fill();
        
        // Border only for selected nodes, not hovered
        if (isSelected && !isHovered) {
          ctx.strokeStyle = colors.selectedBorderColor;
          ctx.lineWidth = borderWidth * 1.6;
          ctx.stroke();
        }
      }
      
      // Draw label
      if (node.label) {
        ctx.font = `${fontSize}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = colors.labelColor;
        ctx.fillText(node.label, node.x, node.y + nodeRadius + 4);
      }
    };
    
    // Render all nodes
    const customRender = config.node?.render;
    nodes.forEach((node) => {
      const isSelected = node.id === selectedNode;
      const isHovered = hoveredNodeRef.current?.id === node.id;
      const isConnected = connectedNodes.has(node.id);
      
      if (customRender) {
        // Use custom render function
        customRender({
          ctx,
          node,
          state: { isHovered, isSelected, isConnected },
          config: {
            radius: nodeRadius,
            fontSize,
            scale: transform.scale,
          },
          colors,
        });
      } else {
        // Use default renderer
        defaultNodeRenderer(node, isSelected, isHovered, isConnected);
      }
    });

    ctx.restore();
  }, [width, height, selectedNode, config]);

  useEffect(() => {
    const { simulation, nodes, links } = createForceSimulation(
      data,
      width,
      height
    );
    simRef.current = { nodes, links };

    // Only use simulation tick for rendering - removes duplicate render loop
    simulation.on("tick", () => {
      render();
    });

    // Initial render
    render();

    return () => {
      simulation.stop();
    };
  }, [data, width, height, render]);

  // Fit graph to screen - centers and zooms to show all nodes
  const fitToScreen = useCallback((animated: boolean = true) => {
    if (!simRef.current || simRef.current.nodes.length === 0) return;
    
    const padding = config.camera?.fitPadding || 60;
    
    // Calculate bounding box of all nodes
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    
    simRef.current.nodes.forEach(node => {
      minX = Math.min(minX, node.x);
      maxX = Math.max(maxX, node.x);
      minY = Math.min(minY, node.y);
      maxY = Math.max(maxY, node.y);
    });
    
    // Add some padding to bounding box
    const graphWidth = maxX - minX + padding * 2;
    const graphHeight = maxY - minY + padding * 2;
    
    // Calculate optimal scale to fit graph in viewport
    const scaleX = width / graphWidth;
    const scaleY = height / graphHeight;
    const targetScale = Math.min(scaleX, scaleY, 1.2); // Cap at 1.2x to avoid over-zooming
    
    // Calculate center of the graph
    const graphCenterX = (minX + maxX) / 2;
    const graphCenterY = (minY + maxY) / 2;
    
    // Calculate canvas center
    const canvasCenterX = width / 2;
    const canvasCenterY = height / 2;
    
    // Calculate required translation to center the graph at target scale
    const targetX = canvasCenterX - graphCenterX * targetScale;
    const targetY = canvasCenterY - graphCenterY * targetScale;
    
    if (animated) {
      // Smooth animation to new position
      const startX = transformRef.current.x;
      const startY = transformRef.current.y;
      const startScale = transformRef.current.scale;
      
      const duration = config.camera?.animationDuration || 300;
      const startTime = Date.now();
      
      const animateTransition = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (ease-out-quad for snappier feel)
        const easeProgress = 1 - Math.pow(1 - progress, 2);
        
        transformRef.current.x = startX + (targetX - startX) * easeProgress;
        transformRef.current.y = startY + (targetY - startY) * easeProgress;
        transformRef.current.scale = startScale + (targetScale - startScale) * easeProgress;
        
        render();
        
        if (progress < 1) {
          requestAnimationFrame(animateTransition);
        }
      };
      
      animateTransition();
    } else {
      // Instant update
      transformRef.current.x = targetX;
      transformRef.current.y = targetY;
      transformRef.current.scale = targetScale;
      render();
    }
  }, [width, height, render, config]);

  // Fit to screen on initial mount
  useEffect(() => {
    if (!simRef.current) return;
    
    // Wait for simulation to position nodes before fitting
    const timer = setTimeout(() => {
      fitToScreen(false); // No animation on initial load
    }, 150); // Reduced from 300ms to 150ms
    
    return () => clearTimeout(timer);
  }, [data, fitToScreen]);

  // Fit to screen when resetCamera changes (stage changes, node clicks)
  useEffect(() => {
    if (resetCamera === undefined || !simRef.current) return;
    
    const { nodes } = simRef.current;
    if (nodes.length === 0) return;

    // Wait a bit for the simulation to stabilize after data change
    const timer = setTimeout(() => {
      fitToScreen(true); // Animated for user-triggered actions
    }, 100); // Reduced from 250ms to 100ms for immediate response
    
    return () => clearTimeout(timer);
  }, [resetCamera, fitToScreen]);

  // Handle zoom with native wheel event for better control
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const scaleFactor = e.deltaY > 0 ? 0.9 : 1.1;
      const minZoom = config.camera?.minZoom || 0.1;
      const maxZoom = config.camera?.maxZoom || 5;
      const newScale = Math.max(
        minZoom,
        Math.min(maxZoom, transformRef.current.scale * scaleFactor)
      );

      transformRef.current.x =
        mouseX - ((mouseX - transformRef.current.x) * newScale) / transformRef.current.scale;
      transformRef.current.y =
        mouseY - ((mouseY - transformRef.current.y) * newScale) / transformRef.current.scale;
      transformRef.current.scale = newScale;

      render();
    };

    canvas.addEventListener("wheel", handleWheelNative, { passive: false });

    return () => {
      canvas.removeEventListener("wheel", handleWheelNative);
    };
  }, [render]);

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
        setCursor("grabbing");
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
        
        // Always update cursor based on what's under the mouse
        setCursor(node ? "pointer" : "grab");
        
        // Only update hover state and render if node changed
        if (node !== hoveredNodeRef.current) {
          hoveredNodeRef.current = node;
          
          // Update connected nodes when hovering
          if (node) {
            connectedNodesRef.current = getConnectedNodes(node.id);
          } else {
            connectedNodesRef.current = new Set();
          }
          
          onNodeHover(node);
          render();
        }
      }
    },
    [getNodeAtPosition, onNodeHover, render, getConnectedNodes]
  );

  const handleMouseUp = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      
      // Check if mouse is over a node after releasing
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const node = getNodeAtPosition(x, y);
        setCursor(node ? "pointer" : "grab");
      }
    }
  }, [getNodeAtPosition]);

  const handleMouseLeave = useCallback(() => {
    // Reset dragging state
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
    }
    
    // Clear hover state when mouse leaves
    if (hoveredNodeRef.current) {
      hoveredNodeRef.current = null;
      connectedNodesRef.current = new Set();
      onNodeHover(null);
      render();
    }
    
    // Reset cursor
    setCursor("grab");
  }, [onNodeHover, render]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      style={{ cursor }}
    />
  );
};

