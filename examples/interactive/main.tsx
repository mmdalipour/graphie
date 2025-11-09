import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Graphie, GraphData } from '../../lib';

function App() {
  const [graphData, setGraphData] = useState<GraphData>({
    nodes: [
      { id: '1', label: 'Node 1' },
      { id: '2', label: 'Node 2' },
      { id: '3', label: 'Node 3' },
    ],
    edges: [
      { source: '1', target: '2' },
      { source: '2', target: '3' },
    ],
  });

  const [newNodeId, setNewNodeId] = useState('4');

  const addNode = () => {
    const newNode = { id: newNodeId, label: `Node ${newNodeId}` };
    setGraphData((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));
    setNewNodeId(String(Number(newNodeId) + 1));
  };

  const addEdge = () => {
    if (graphData.nodes.length < 2) return;
    
    const randomSource = graphData.nodes[Math.floor(Math.random() * graphData.nodes.length)];
    const randomTarget = graphData.nodes[Math.floor(Math.random() * graphData.nodes.length)];
    
    if (randomSource.id === randomTarget.id) return;
    
    const edgeExists = graphData.edges.some(
      (e) => 
        (e.source === randomSource.id && e.target === randomTarget.id) ||
        (e.source === randomTarget.id && e.target === randomSource.id)
    );
    
    if (!edgeExists) {
      setGraphData((prev) => ({
        ...prev,
        edges: [...prev.edges, { source: randomSource.id, target: randomTarget.id }],
      }));
    }
  };

  const resetGraph = () => {
    setGraphData({
      nodes: [
        { id: '1', label: 'Node 1' },
        { id: '2', label: 'Node 2' },
        { id: '3', label: 'Node 3' },
      ],
      edges: [
        { source: '1', target: '2' },
        { source: '2', target: '3' },
      ],
    });
    setNewNodeId('4');
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Graphie - Interactive Example</h1>
      <p>Dynamically add nodes and edges to the graph</p>
      
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button
          onClick={addNode}
          style={{
            padding: '10px 20px',
            background: '#4ecdc4',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Add Node
        </button>
        
        <button
          onClick={addEdge}
          style={{
            padding: '10px 20px',
            background: '#45b7d1',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Add Random Edge
        </button>
        
        <button
          onClick={resetGraph}
          style={{
            padding: '10px 20px',
            background: '#ff6b6b',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Reset
        </button>
        
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '15px', alignItems: 'center' }}>
            <span>Nodes: <strong>{graphData.nodes.length}</strong></span>
            <span>Edges: <strong>{graphData.edges.length}</strong></span>
          </div>
      </div>
      
      <Graphie
        data={graphData}
        height={600}
        onNodeClick={(node) => {
          console.log('Node clicked:', node);
        }}
      />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

