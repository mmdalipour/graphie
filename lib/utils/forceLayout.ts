import { Node, Edge, GraphData, GraphGroup } from "../types";
import { detectGraphComponents } from "./graphData";

export interface SimNode extends Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx?: number | null;
  fy?: number | null;
}

export interface SimLink {
  source: SimNode;
  target: SimNode;
  weight?: number;
  meta?: Record<string, unknown>;
}

export interface ForceSimulation {
  nodes: SimNode[];
  links: SimLink[];
  alpha: number;
  alphaMin: number;
  alphaDecay: number;
  alphaTarget: number;
  velocityDecay: number;
  tick: () => void;
  stop: () => void;
  on: (event: string, callback: () => void) => void;
}

// Calculate grid layout positions for multiple graph components
function calculateComponentPositions(
  components: GraphGroup[],
  canvasWidth: number,
  canvasHeight: number
): Map<string, { x: number; y: number; width: number; height: number }> {
  const positions = new Map<string, { x: number; y: number; width: number; height: number }>();
  
  if (components.length === 0) return positions;
  
  // For single component, use full canvas
  if (components.length === 1) {
    positions.set(components[0].id, {
      x: canvasWidth / 2,
      y: canvasHeight / 2,
      width: canvasWidth * 0.9,
      height: canvasHeight * 0.9
    });
    return positions;
  }
  
  // Calculate grid dimensions for multiple components
  const cols = Math.ceil(Math.sqrt(components.length));
  const rows = Math.ceil(components.length / cols);
  
  const cellWidth = canvasWidth / cols;
  const cellHeight = canvasHeight / rows;
  const padding = 50; // Padding between components
  
  components.forEach((component, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    
    // Check if component has explicit position
    if (component.position) {
      positions.set(component.id, {
        x: component.position.x,
        y: component.position.y,
        width: cellWidth - padding * 2,
        height: cellHeight - padding * 2
      });
    } else {
      // Calculate grid position
      const centerX = cellWidth * col + cellWidth / 2;
      const centerY = cellHeight * row + cellHeight / 2;
      
      positions.set(component.id, {
        x: centerX,
        y: centerY,
        width: cellWidth - padding * 2,
        height: cellHeight - padding * 2
      });
    }
  });
  
  return positions;
}

// Calculate angular wedges for radial tree layout
interface TreeNode {
  id: string;
  children: string[];
  parent?: string;
  subtreeSize: number;
  angle: number;
  wedgeStart: number;
  wedgeEnd: number;
}

function buildTreeStructure(nodes: Node[], edges: Edge[]): Map<string, TreeNode> {
  const treeNodes = new Map<string, TreeNode>();
  
  // Initialize tree nodes
  nodes.forEach(node => {
    treeNodes.set(node.id, {
      id: node.id,
      children: [],
      subtreeSize: 1,
      angle: 0,
      wedgeStart: 0,
      wedgeEnd: 0
    });
  });
  
  // Build parent-child relationships
  edges.forEach(edge => {
    const sourceLevel = nodes.find(n => n.id === edge.source)?.meta?.level ?? 0;
    const targetLevel = nodes.find(n => n.id === edge.target)?.meta?.level ?? 0;
    
    // Parent is the node with lower level
    if (sourceLevel < targetLevel) {
      treeNodes.get(edge.source)?.children.push(edge.target);
      const targetNode = treeNodes.get(edge.target);
      if (targetNode) targetNode.parent = edge.source;
    } else if (targetLevel < sourceLevel) {
      treeNodes.get(edge.target)?.children.push(edge.source);
      const sourceNode = treeNodes.get(edge.source);
      if (sourceNode) sourceNode.parent = edge.target;
    }
  });
  
  return treeNodes;
}

function calculateSubtreeSizes(nodeId: string, treeNodes: Map<string, TreeNode>): number {
  const node = treeNodes.get(nodeId);
  if (!node) return 0;
  
  if (node.children.length === 0) {
    node.subtreeSize = 1;
    return 1;
  }
  
  let size = 1;
  node.children.forEach(childId => {
    size += calculateSubtreeSizes(childId, treeNodes);
  });
  
  node.subtreeSize = size;
  return size;
}

function assignAngularWedges(
  nodeId: string,
  treeNodes: Map<string, TreeNode>,
  startAngle: number,
  endAngle: number
) {
  const node = treeNodes.get(nodeId);
  if (!node) return;
  
  // This node gets the center of its wedge
  node.wedgeStart = startAngle;
  node.wedgeEnd = endAngle;
  node.angle = (startAngle + endAngle) / 2;
  
  if (node.children.length === 0) return;
  
  // Divide wedge among children based on their subtree sizes
  const totalSubtreeSize = node.children.reduce((sum, childId) => {
    return sum + (treeNodes.get(childId)?.subtreeSize ?? 0);
  }, 0);
  
  let currentAngle = startAngle;
  const wedgeSize = endAngle - startAngle;
  
  node.children.forEach(childId => {
    const child = treeNodes.get(childId);
    if (!child) return;
    
    const childWedgeSize = (child.subtreeSize / totalSubtreeSize) * wedgeSize;
    const childStartAngle = currentAngle;
    const childEndAngle = currentAngle + childWedgeSize;
    
    assignAngularWedges(childId, treeNodes, childStartAngle, childEndAngle);
    currentAngle = childEndAngle;
  });
}

// Custom force-directed graph simulation with multi-component support
export function createForceSimulation(
  data: GraphData,
  width: number,
  height: number
): { simulation: ForceSimulation; nodes: SimNode[]; links: SimLink[] } {
  const nodes = data.nodes;
  const edges = data.edges;
  
  // Detect disconnected graph components
  const components = detectGraphComponents(data);
  const componentPositions = calculateComponentPositions(components, width, height);
  
  // Create a map of node ID to its component
  const nodeToComponent = new Map<string, { 
    id: string; 
    center: { x: number; y: number }; 
    bounds: { width: number; height: number } 
  }>();
  
  components.forEach(component => {
    const pos = componentPositions.get(component.id);
    if (pos) {
      component.nodeIds.forEach(nodeId => {
        nodeToComponent.set(nodeId, {
          id: component.id,
          center: { x: pos.x, y: pos.y },
          bounds: { width: pos.width, height: pos.height }
        });
      });
    }
  });
  
  // Group nodes by level within each component
  const nodesByComponentAndLevel = new Map<string, Map<number, Node[]>>();
  
  components.forEach(component => {
    const levelMap = new Map<number, Node[]>();
    component.nodeIds.forEach(nodeId => {
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        const level = node.meta?.level ?? 0;
        if (!levelMap.has(level)) {
          levelMap.set(level, []);
        }
        levelMap.get(level)!.push(node);
      }
    });
    nodesByComponentAndLevel.set(component.id, levelMap);
  });
  
  // Create DETERMINISTIC position map using radial tree algorithm
  const nodePositions = new Map<string, { x: number; y: number }>();
  
  components.forEach(component => {
    const componentInfo = nodeToComponent.get(component.nodeIds[0]);
    if (!componentInfo) return;
    
    const centerX = componentInfo.center.x;
    const centerY = componentInfo.center.y;
    const componentSize = Math.min(componentInfo.bounds.width, componentInfo.bounds.height);
    
    // Scale radii based on component size
    const baseRadius = componentSize * 0.12;
    const radiusIncrement = componentSize * 0.18;
    
    // Build tree structure for this component
    const componentNodes = component.nodeIds.map(id => nodes.find(n => n.id === id)!).filter(n => n);
    const componentEdges = edges.filter(e => 
      component.nodeIds.includes(e.source) && component.nodeIds.includes(e.target)
    );
    
    const treeNodes = buildTreeStructure(componentNodes, componentEdges);
    
    // Find root node (level 0)
    const rootNode = componentNodes.find(n => (n.meta?.level ?? 0) === 0);
    if (!rootNode) return;
    
    // Calculate subtree sizes
    calculateSubtreeSizes(rootNode.id, treeNodes);
    
    // Assign angular wedges starting from root
    assignAngularWedges(rootNode.id, treeNodes, 0, 2 * Math.PI);
    
    // Position nodes based on their level (radius) and calculated angle
    componentNodes.forEach(node => {
      const level = node.meta?.level ?? 0;
      const radius = level === 0 ? 0 : baseRadius + (level - 1) * radiusIncrement;
      
      const treeNode = treeNodes.get(node.id);
      const angle = treeNode?.angle ?? 0;
      
      nodePositions.set(node.id, {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      });
    });
  });
  
  // Initialize nodes with hexagonal positions
  const simNodes: SimNode[] = nodes.map((n) => {
    const componentInfo = nodeToComponent.get(n.id);
    const defaultPos = componentInfo 
      ? { x: componentInfo.center.x, y: componentInfo.center.y }
      : { x: width / 2, y: height / 2 };
    
    const pos = nodePositions.get(n.id) || defaultPos;
    return {
      ...n,
      x: n.x ?? pos.x,
      y: n.y ?? pos.y,
      vx: 0,
      vy: 0,
    };
  });

  const nodeMap = new Map(simNodes.map((n) => [n.id, n]));

  // Initialize links
  const simLinks: SimLink[] = edges
    .map((e) => {
      const source = nodeMap.get(e.source);
      const target = nodeMap.get(e.target);
      if (!source || !target) return null;
      return {
        source,
        target,
        weight: e.weight,
        meta: e.meta,
      };
    })
    .filter((l): l is SimLink => l !== null);

  // Simulation parameters - fast convergence with no lag
  const simulation: ForceSimulation = {
    nodes: simNodes,
    links: simLinks,
    alpha: 0.3, // Start with lower alpha since positions are deterministic
    alphaMin: 0.001,
    alphaDecay: 1 - Math.pow(0.001, 1 / 80), // Much faster convergence (80 ticks instead of 200)
    alphaTarget: 0,
    velocityDecay: 0.85, // Higher decay for snappier movement
    tick: () => {},
    stop: () => {},
    on: () => {},
  };

  // Force parameters - DETERMINISTIC LAYOUT with minimal adjustment forces
  const linkDistance = 100; 
  const linkStrength = 0.0; // DISABLED - positions are calculated deterministically
  const chargeStrength = -50; // Reduced for less spring effect
  const radialStrength = 0.5; // Reduced - positions are already correct
  const centerStrength = 0.003; // Very weak
  const collideRadius = 35; 
  const collideStrength = 0.5; // Reduced for less spring-like behavior

  let tickCallback: (() => void) | null = null;
  let animationId: number | null = null;
  let isStopped = false;

  // Store target radius and component center for each node
  const nodeTargetRadius = new Map<string, number>();
  const nodeComponentCenter = new Map<string, { x: number; y: number }>();
  
  simNodes.forEach(node => {
    const componentInfo = nodeToComponent.get(node.id);
    if (componentInfo) {
      const level = node.meta?.level ?? 0;
      const componentSize = Math.min(componentInfo.bounds.width, componentInfo.bounds.height);
      const baseRadius = componentSize * 0.12;
      const radiusIncrement = componentSize * 0.15;
      const radius = level === 0 ? 0 : baseRadius + (level - 1) * radiusIncrement;
      
      nodeTargetRadius.set(node.id, radius);
      nodeComponentCenter.set(node.id, componentInfo.center);
    }
  });

  // Apply gentle radial force to maintain layers (positions are already correct)
  function applyRadialForce() {
    for (const node of simNodes) {
      const targetRadius = nodeTargetRadius.get(node.id) ?? 0;
      const componentCenter = nodeComponentCenter.get(node.id);
      if (!componentCenter) continue;
      
      // Calculate current distance from component center
      const dx = node.x - componentCenter.x;
      const dy = node.y - componentCenter.y;
      const currentRadius = Math.sqrt(dx * dx + dy * dy);
      
      if (currentRadius < 0.1) continue; // Skip if at center
      
      // Gentle correction force - positions are already deterministically set
      const radiusDiff = targetRadius - currentRadius;
      const force = radiusDiff * radialStrength * simulation.alpha;
      
      // Apply force in radial direction
      node.vx += (dx / currentRadius) * force;
      node.vy += (dy / currentRadius) * force;
    }
  }
  
  // Apply component separation force to keep different graphs apart
  function applyComponentSeparationForce() {
    const componentSeparationStrength = 0.5;
    
    for (const node of simNodes) {
      const nodeComponentId = nodeToComponent.get(node.id)?.id;
      if (!nodeComponentId) continue;
      
      // Apply repulsion from nodes in other components
      for (const otherNode of simNodes) {
        const otherComponentId = nodeToComponent.get(otherNode.id)?.id;
        if (!otherComponentId || nodeComponentId === otherComponentId) continue;
        
        const dx = node.x - otherNode.x;
        const dy = node.y - otherNode.y;
        const distanceSq = dx * dx + dy * dy;
        const minDistance = 200; // Minimum distance between components
        
        if (distanceSq < minDistance * minDistance) {
          const distance = Math.sqrt(distanceSq);
          if (distance < 0.1) continue;
          
          const force = ((minDistance - distance) / distance) * componentSeparationStrength * simulation.alpha;
          node.vx += (dx / distance) * force;
          node.vy += (dy / distance) * force;
        }
      }
    }
  }

  // Apply link force
  function applyLinkForce() {
    for (const link of simLinks) {
      const { source, target } = link;
      const dx = target.x - source.x;
      const dy = target.y - source.y;
      const distance = Math.sqrt(dx * dx + dy * dy) || 1;
      const force = ((distance - linkDistance) / distance) * simulation.alpha * linkStrength;

      const fx = dx * force;
      const fy = dy * force;

      target.vx -= fx;
      target.vy -= fy;
      source.vx += fx;
      source.vy += fy;
    }
  }

  // Apply minimal charge force - just for aesthetic separation
  function applyChargeForce() {
    const alpha = simulation.alpha;
    const minDistanceSq = 1;
    
    for (let i = 0; i < simNodes.length; i++) {
      const nodeA = simNodes[i];
      const componentA = nodeToComponent.get(nodeA.id)?.id;
      
      for (let j = i + 1; j < simNodes.length; j++) {
        const nodeB = simNodes[j];
        const componentB = nodeToComponent.get(nodeB.id)?.id;
        
        // Only apply charge between nodes in same component
        if (componentA !== componentB) continue;
        
        const dx = nodeB.x - nodeA.x;
        const dy = nodeB.y - nodeA.y;
        const distanceSq = Math.max(dx * dx + dy * dy, minDistanceSq);
        
        // Minimal uniform repulsion - positions are already optimal
        const force = (chargeStrength * alpha) / distanceSq;
        const distance = Math.sqrt(distanceSq);
        
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;

        nodeA.vx -= fx;
        nodeA.vy -= fy;
        nodeB.vx += fx;
        nodeB.vy += fy;
      }
    }
  }

  // Apply center force per component
  function applyCenterForce() {
    // Group nodes by component and calculate center offsets
    const componentNodes = new Map<string, SimNode[]>();
    
    simNodes.forEach(node => {
      const componentId = nodeToComponent.get(node.id)?.id;
      if (componentId) {
        if (!componentNodes.has(componentId)) {
          componentNodes.set(componentId, []);
        }
        componentNodes.get(componentId)!.push(node);
      }
    });
    
    // Apply centering force within each component
    componentNodes.forEach((nodes, componentId) => {
      const componentInfo = nodeToComponent.get(nodes[0].id);
      if (!componentInfo) return;
      
      let sx = 0, sy = 0;
      for (const node of nodes) {
        sx += node.x;
        sy += node.y;
      }
      sx = (sx / nodes.length - componentInfo.center.x) * centerStrength;
      sy = (sy / nodes.length - componentInfo.center.y) * centerStrength;

      for (const node of nodes) {
        node.vx -= sx;
        node.vy -= sy;
      }
    });
  }

  // Apply collision force
  function applyCollisionForce() {
    for (let i = 0; i < simNodes.length; i++) {
      const nodeA = simNodes[i];
      for (let j = i + 1; j < simNodes.length; j++) {
        const nodeB = simNodes[j];
        const dx = nodeB.x - nodeA.x;
        const dy = nodeB.y - nodeA.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = collideRadius * 2;

        if (distance < minDistance && distance > 0) {
          const force = ((minDistance - distance) / distance) * collideStrength;
          const fx = dx * force;
          const fy = dy * force;

          nodeA.vx -= fx;
          nodeA.vy -= fy;
          nodeB.vx += fx;
          nodeB.vy += fy;
        }
      }
    }
  }

  // Apply edge-node avoidance force to prevent nodes from overlapping with unrelated edges
  function applyEdgeNodeAvoidance() {
    const edgeAvoidanceDistance = 25; // Distance to maintain from edges
    const edgeAvoidanceStrength = 0.3; // Very gentle - deterministic positions are already optimal
    
    for (const node of simNodes) {
      for (const link of simLinks) {
        // Skip if node is part of this edge
        if (node.id === link.source.id || node.id === link.target.id) {
          continue;
        }
        
        // Calculate perpendicular distance from node to edge (line segment)
        const x1 = link.source.x;
        const y1 = link.source.y;
        const x2 = link.target.x;
        const y2 = link.target.y;
        const px = node.x;
        const py = node.y;
        
        // Vector from source to target
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lengthSq = dx * dx + dy * dy;
        
        if (lengthSq === 0) continue; // Edge has zero length
        
        // Project point onto line segment
        const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSq));
        
        // Closest point on line segment
        const closestX = x1 + t * dx;
        const closestY = y1 + t * dy;
        
        // Distance from node to closest point on edge
        const distX = px - closestX;
        const distY = py - closestY;
        const distance = Math.sqrt(distX * distX + distY * distY);
        
        // Apply repulsion if too close
        if (distance < edgeAvoidanceDistance && distance > 0.1) {
          const force = ((edgeAvoidanceDistance - distance) / distance) * 
                       edgeAvoidanceStrength * simulation.alpha;
          
          node.vx += (distX / distance) * force;
          node.vy += (distY / distance) * force;
        }
      }
    }
  }
  
  // Angular spacing not needed - positions are calculated deterministically based on subtree sizes

  // Main simulation tick
  function tick() {
    if (isStopped) return;

    // Cool down the simulation
    simulation.alpha += (simulation.alphaTarget - simulation.alpha) * simulation.alphaDecay;

    // Apply minimal forces - positions are already deterministically calculated
    applyRadialForce(); // Maintain exact radius
    applyCollisionForce(); // Prevent node overlap
    applyEdgeNodeAvoidance(); // Push nodes away from edges
    applyChargeForce(); // Minimal aesthetic repulsion
    applyComponentSeparationForce(); // Keep components separated
    applyCenterForce(); // Very weak centering

    // Update positions with velocity limiting
    const maxVelocity = 8; // Lower limit for snappier movement
    
    for (const node of simNodes) {
      // Apply velocity decay
      node.vx *= simulation.velocityDecay;
      node.vy *= simulation.velocityDecay;
      
      // Limit maximum velocity for stability
      const velocityMag = Math.sqrt(node.vx * node.vx + node.vy * node.vy);
      if (velocityMag > maxVelocity) {
        const scale = maxVelocity / velocityMag;
        node.vx *= scale;
        node.vy *= scale;
      }

      // Update position
      node.x += node.vx;
      node.y += node.vy;

      // Apply fixed positions if set
      if (node.fx != null) node.x = node.fx;
      if (node.fy != null) node.y = node.fy;
    }

    // Trigger callback
    if (tickCallback) {
      tickCallback();
    }

    // Continue animation if alpha is above minimum
    if (simulation.alpha > simulation.alphaMin) {
      animationId = requestAnimationFrame(tick);
    }
  }

  // Start simulation
  simulation.tick = tick;
  simulation.stop = () => {
    isStopped = true;
    if (animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  };
  simulation.on = (event: string, callback: () => void) => {
    if (event === "tick") {
      tickCallback = callback;
    }
  };

  // Start the animation loop
  animationId = requestAnimationFrame(tick);

  return { simulation, nodes: simNodes, links: simLinks };
}

