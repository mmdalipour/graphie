import { GraphData, Node, Edge } from "@/types/graph";

// Generate sample hierarchical graph data
export function generateSampleGraph(): GraphData {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Central node
  nodes.push({
    id: "company-a",
    label: "Company A",
    meta: { type: "company", level: 0 },
  });

  // First level: departments
  const departments = ["Engineering", "Marketing", "Sales", "HR", "Finance"];
  departments.forEach((dept, i) => {
    const deptId = `dept-${i}`;
    nodes.push({
      id: deptId,
      label: dept,
      meta: { type: "department", level: 1 },
    });
    edges.push({ source: "company-a", target: deptId });

    // Second level: teams per department
    const teamCount = 3 + Math.floor(Math.random() * 3);
    for (let j = 0; j < teamCount; j++) {
      const teamId = `team-${i}-${j}`;
      nodes.push({
        id: teamId,
        label: `Team ${j + 1}`,
        meta: { type: "team", level: 2, department: dept },
      });
      edges.push({ source: deptId, target: teamId });

      // Third level: people per team
      const peopleCount = 4 + Math.floor(Math.random() * 6);
      for (let k = 0; k < peopleCount; k++) {
        const personId = `person-${i}-${j}-${k}`;
        nodes.push({
          id: personId,
          label: `Employee ${k + 1}`,
          meta: { type: "person", level: 3, team: teamId },
        });
        edges.push({ source: teamId, target: personId });
      }
    }
  });

  return { nodes, edges };
}

// Get connected nodes for a given node
export function getNeighborhood(
  nodeId: string,
  data: GraphData,
  depth: number = 1
): GraphData {
  const visitedNodes = new Set<string>();
  const visitedEdges = new Set<string>();
  const queue: Array<{ id: string; currentDepth: number }> = [
    { id: nodeId, currentDepth: 0 },
  ];

  visitedNodes.add(nodeId);

  while (queue.length > 0) {
    const { id: currentId, currentDepth } = queue.shift()!;

    if (currentDepth >= depth) continue;

    data.edges.forEach((edge) => {
      const edgeKey = `${edge.source}-${edge.target}`;
      if (visitedEdges.has(edgeKey)) return;

      if (edge.source === currentId || edge.target === currentId) {
        visitedEdges.add(edgeKey);

        const neighborId = edge.source === currentId ? edge.target : edge.source;
        if (!visitedNodes.has(neighborId)) {
          visitedNodes.add(neighborId);
          queue.push({ id: neighborId, currentDepth: currentDepth + 1 });
        }
      }
    });
  }

  const nodes = data.nodes.filter((n) => visitedNodes.has(n.id));
  const edges = data.edges.filter((e) =>
    visitedEdges.has(`${e.source}-${e.target}`)
  );

  return { nodes, edges };
}
