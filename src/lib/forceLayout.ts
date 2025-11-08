import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
  SimulationNodeDatum,
  SimulationLinkDatum,
} from "d3-force";
import { Node, Edge } from "@/types/graph";

export interface SimNode extends SimulationNodeDatum, Node {
  x: number;
  y: number;
}

export type SimLink = SimulationLinkDatum<SimNode> & {
  weight?: number;
  meta?: Record<string, any>;
};

export function createForceSimulation(
  nodes: Node[],
  edges: Edge[],
  width: number,
  height: number
) {
  const simNodes: SimNode[] = nodes.map((n) => ({
    ...n,
    x: n.x ?? width / 2 + (Math.random() - 0.5) * 100,
    y: n.y ?? height / 2 + (Math.random() - 0.5) * 100,
  }));

  const nodeMap = new Map(simNodes.map((n) => [n.id, n]));

  const simLinks: SimLink[] = edges
    .map((e) => {
      const source = nodeMap.get(e.source);
      const target = nodeMap.get(e.target);
      if (!source || !target) return null;
      return {
        source: source as SimNode,
        target: target as SimNode,
        weight: e.weight,
        meta: e.meta,
      } as SimLink;
    })
    .filter((l): l is SimLink => l !== null);

  const simulation = forceSimulation(simNodes)
    .force(
      "link",
      forceLink<SimNode, SimLink>(simLinks)
        .id((d) => d.id)
        .distance(80)
    )
    .force("charge", forceManyBody().strength(-300))
    .force("center", forceCenter(width / 2, height / 2))
    .force("collide", forceCollide().radius(30));

  return { simulation, nodes: simNodes, links: simLinks };
}
