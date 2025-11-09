import { GraphData, Node, Edge, GraphGroup } from "../types";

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

  // First level: departments (reduced from 5 to 3)
  const departments = ["Engineering", "Marketing", "Sales"];
  departments.forEach((dept, i) => {
    const deptId = `dept-${i}`;
    nodes.push({
      id: deptId,
      label: dept,
      meta: { type: "department", level: 1 },
    });
    edges.push({ source: "company-a", target: deptId });

    // Second level: teams per department (reduced to 2-3 teams)
    const teamCount = 2 + Math.floor(Math.random() * 2);
    for (let j = 0; j < teamCount; j++) {
      const teamId = `team-${i}-${j}`;
      nodes.push({
        id: teamId,
        label: `Team ${j + 1}`,
        meta: { type: "team", level: 2, department: dept },
      });
      edges.push({ source: deptId, target: teamId });

      // Third level: people per team (reduced to 2-4 people)
      const peopleCount = 2 + Math.floor(Math.random() * 3);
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

// Get connected nodes for a given node with recalculated levels for hexagonal layout
export function getNeighborhood(
  nodeId: string,
  data: GraphData,
  depth: number = 1
): GraphData {
  const visitedNodes = new Set<string>();
  const visitedEdges = new Set<string>();
  const nodeLevels = new Map<string, number>(); // Track new levels
  const queue: Array<{ id: string; currentDepth: number }> = [
    { id: nodeId, currentDepth: 0 },
  ];

  visitedNodes.add(nodeId);
  nodeLevels.set(nodeId, 0); // Root node is level 0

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
          nodeLevels.set(neighborId, currentDepth + 1); // Set new level
          queue.push({ id: neighborId, currentDepth: currentDepth + 1 });
        }
      }
    });
  }

  // Create new nodes with updated levels for hexagonal layout
  const nodes = data.nodes
    .filter((n) => visitedNodes.has(n.id))
    .map((n) => ({
      ...n,
      meta: {
        ...n.meta,
        level: nodeLevels.get(n.id) ?? 0, // Update level based on distance from clicked node
      },
    }));
    
  const edges = data.edges.filter((e) =>
    visitedEdges.has(`${e.source}-${e.target}`)
  );

  return { nodes, edges };
}

// Generate multiple separated graphs for demonstration
export function generateMultipleGraphs(): GraphData {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Graph 1: Small hierarchical structure (Company)
  nodes.push({
    id: "company",
    label: "Company",
    meta: { type: "company", level: 0 },
  });
  
  const depts = ["Eng", "Sales"];
  depts.forEach((dept, i) => {
    const deptId = `dept-${i}`;
    nodes.push({
      id: deptId,
      label: dept,
      meta: { type: "department", level: 1 },
    });
    edges.push({ source: "company", target: deptId });
    
    // Add 2 team members
    for (let j = 0; j < 2; j++) {
      const memberId = `member-${i}-${j}`;
      nodes.push({
        id: memberId,
        label: `T${j + 1}`,
        meta: { type: "person", level: 2 },
      });
      edges.push({ source: deptId, target: memberId });
    }
  });

  // Graph 2: Simple star network (Social network)
  const centerNode = "user-center";
  nodes.push({
    id: centerNode,
    label: "Alice",
    meta: { type: "user", level: 0 },
    color: "#f59e0b"
  });
  
  for (let i = 0; i < 5; i++) {
    const friendId = `friend-${i}`;
    nodes.push({
      id: friendId,
      label: `F${i + 1}`,
      meta: { type: "friend", level: 1 },
      color: "#fbbf24"
    });
    edges.push({ source: centerNode, target: friendId });
  }

  // Graph 3: Small tree (File system)
  nodes.push({
    id: "root",
    label: "Root",
    meta: { type: "folder", level: 0 },
    color: "#10b981"
  });
  
  const folders = ["docs", "src"];
  folders.forEach((folder, i) => {
    const folderId = `folder-${i}`;
    nodes.push({
      id: folderId,
      label: folder,
      meta: { type: "folder", level: 1 },
      color: "#34d399"
    });
    edges.push({ source: "root", target: folderId });
    
    // Add files
    for (let j = 0; j < 2; j++) {
      const fileId = `file-${i}-${j}`;
      nodes.push({
        id: fileId,
        label: `file${j}`,
        meta: { type: "file", level: 2 },
        color: "#6ee7b7"
      });
      edges.push({ source: folderId, target: fileId });
    }
  });

  // Graph 4: Simple chain (Process flow)
  const processSteps = ["Start", "Process", "Review", "End"];
  processSteps.forEach((step, i) => {
    nodes.push({
      id: `step-${i}`,
      label: step,
      meta: { type: "step", level: i },
      color: "#8b5cf6"
    });
    
    if (i > 0) {
      edges.push({ source: `step-${i - 1}`, target: `step-${i}` });
    }
  });

  return { nodes, edges };
}

// Detect disconnected graph components using Union-Find algorithm
export function detectGraphComponents(data: GraphData): GraphGroup[] {
  if (data.groups) {
    // If groups are explicitly defined, use them
    return data.groups;
  }

  if (data.nodes.length === 0) {
    return [];
  }

  // Build adjacency list
  const adjacencyList = new Map<string, Set<string>>();
  data.nodes.forEach(node => {
    adjacencyList.set(node.id, new Set());
  });

  data.edges.forEach(edge => {
    adjacencyList.get(edge.source)?.add(edge.target);
    adjacencyList.get(edge.target)?.add(edge.source);
  });

  // Find connected components using BFS
  const visited = new Set<string>();
  const components: GraphGroup[] = [];
  let componentIndex = 0;

  data.nodes.forEach(node => {
    if (visited.has(node.id)) return;

    // Start BFS from this node
    const component: string[] = [];
    const queue = [node.id];
    visited.add(node.id);

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      component.push(currentId);

      const neighbors = adjacencyList.get(currentId) || new Set();
      neighbors.forEach(neighborId => {
        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          queue.push(neighborId);
        }
      });
    }

    components.push({
      id: `component-${componentIndex}`,
      nodeIds: component,
      label: `Graph ${componentIndex + 1}`
    });
    componentIndex++;
  });

  return components;
}

// Calculate bounding box for a set of nodes
export function calculateBoundingBox(nodes: Node[]): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
} {
  if (nodes.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0, centerX: 0, centerY: 0 };
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  nodes.forEach(node => {
    if (node.x !== undefined) {
      minX = Math.min(minX, node.x);
      maxX = Math.max(maxX, node.x);
    }
    if (node.y !== undefined) {
      minY = Math.min(minY, node.y);
      maxY = Math.max(maxY, node.y);
    }
  });

  const width = maxX - minX;
  const height = maxY - minY;
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  return { minX, minY, maxX, maxY, width, height, centerX, centerY };
}

