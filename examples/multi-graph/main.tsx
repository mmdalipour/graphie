import React from 'react';
import ReactDOM from 'react-dom/client';
import { Graphie, generateMultipleGraphs, detectGraphComponents } from '../../lib';

function App() {
  const graphData = generateMultipleGraphs();
  const components = detectGraphComponents(graphData);

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Graphie - Multiple Separated Graphs</h1>
      <p>
        This example demonstrates how to display multiple completely separated 
        graphs within a single canvas. The system automatically detects disconnected 
        components and arranges them in a grid layout.
      </p>
      
      <div style={{ 
        marginBottom: '20px', 
        padding: '15px', 
        background: '#f8fafc',
        borderRadius: '8px',
        border: '1px solid #e2e8f0'
      }}>
        <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Detected Components:</h3>
        <ul style={{ margin: 0, paddingLeft: '20px' }}>
          {components.map((comp, idx) => (
            <li key={comp.id} style={{ marginBottom: '5px' }}>
              <strong>{comp.label || `Component ${idx + 1}`}</strong>: {comp.nodeIds.length} nodes
            </li>
          ))}
        </ul>
      </div>
      
      <Graphie
        data={graphData}
        height={700}
        onNodeClick={(node) => {
          console.log('Node clicked:', node);
        }}
      />
      
      <div style={{ 
        marginTop: '20px',
        padding: '15px',
        background: '#f0fdf4',
        borderRadius: '8px',
        border: '1px solid #86efac'
      }}>
        <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Features:</h3>
        <ul style={{ margin: 0, paddingLeft: '20px' }}>
          <li>🔍 <strong>Auto-detection</strong>: Automatically identifies disconnected graph components</li>
          <li>📐 <strong>Smart layout</strong>: Arranges components in a grid for optimal viewing</li>
          <li>🎨 <strong>Color coding</strong>: Different graphs use different colors</li>
          <li>🔄 <strong>Independent physics</strong>: Each graph has its own force simulation</li>
          <li>✨ <strong>Component separation</strong>: Forces keep graphs from overlapping</li>
        </ul>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

