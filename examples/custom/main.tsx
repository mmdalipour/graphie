import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Graphie, GraphData, Node } from '../../lib';

function App() {
  const [selectedNodeInfo, setSelectedNodeInfo] = useState<Node | null>(null);

  // Custom graph data representing a social network
  const socialNetworkData: GraphData = {
    nodes: [
      { id: 'alice', label: 'Alice', color: '#ff6b6b' },
      { id: 'bob', label: 'Bob', color: '#4ecdc4' },
      { id: 'charlie', label: 'Charlie', color: '#45b7d1' },
      { id: 'diana', label: 'Diana', color: '#f9ca24' },
      { id: 'eve', label: 'Eve', color: '#6c5ce7' },
      { id: 'frank', label: 'Frank', color: '#a29bfe' },
      { id: 'grace', label: 'Grace', color: '#fd79a8' },
      { id: 'henry', label: 'Henry', color: '#fdcb6e' },
    ],
    edges: [
      { source: 'alice', target: 'bob' },
      { source: 'alice', target: 'charlie' },
      { source: 'bob', target: 'diana' },
      { source: 'charlie', target: 'diana' },
      { source: 'diana', target: 'eve' },
      { source: 'eve', target: 'frank' },
      { source: 'frank', target: 'grace' },
      { source: 'grace', target: 'henry' },
      { source: 'henry', target: 'alice' },
      { source: 'charlie', target: 'eve' },
    ],
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Graphie - Custom Data Example</h1>
      <p>A social network with custom node colors</p>
      
      <div style={{ display: 'flex', gap: '20px' }}>
        <div style={{ flex: 1 }}>
          <Graphie
            data={socialNetworkData}
            height={600}
            onNodeClick={(node) => {
              setSelectedNodeInfo(node);
            }}
          />
        </div>
        
        <div 
          style={{ 
            width: '250px', 
            padding: '20px', 
            background: '#f8f9fa',
            borderRadius: '8px'
          }}
        >
          <h3>Node Info</h3>
          {selectedNodeInfo ? (
            <div>
              <p><strong>ID:</strong> {selectedNodeInfo.id}</p>
              <p><strong>Label:</strong> {selectedNodeInfo.label}</p>
              <p><strong>Color:</strong> {selectedNodeInfo.color}</p>
            </div>
          ) : (
            <p>Click on a node to see its details</p>
          )}
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

