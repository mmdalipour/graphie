import React from 'react';
import ReactDOM from 'react-dom/client';
import { Graphie, generateSampleGraph } from '../../lib';

function App() {
  const graphData = generateSampleGraph();

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Graphie - Basic Example</h1>
      <p>Click on any node to explore its neighborhood.</p>
      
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

