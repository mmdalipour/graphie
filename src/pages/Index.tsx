import { useState } from "react";
import { Graphie } from "../../lib/components/Graphie";
import {
  generateSampleGraph,
  generateMultipleGraphs,
  detectGraphComponents,
} from "../../lib/utils/graphData";
import { GraphData } from "../../lib/types";

const Index = () => {
  const [mode, setMode] = useState<"single" | "multi">("single");
  const [graphData, setGraphData] = useState<GraphData>(() =>
    generateSampleGraph()
  );

  const components = detectGraphComponents(graphData);

  const handleModeToggle = (newMode: "single" | "multi") => {
    setMode(newMode);
    setGraphData(
      newMode === "single" ? generateSampleGraph() : generateMultipleGraphs()
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold tracking-tight">Graphie</h1>
              <p className="text-xs text-muted-foreground">
                Interactive graph visualization library
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight mb-3">
            Explore Connected Data
          </h2>
          <p className="text-muted-foreground text-lg">
            Click any node to explore its neighborhood. Use controls to pan,
            zoom, and navigate. Watch smooth animations as the graph transforms.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="mb-6 flex gap-4 items-center">
          <div className="flex gap-2 p-1 bg-card rounded-lg border border-border">
            <button
              onClick={() => handleModeToggle("single")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                mode === "single"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Single Graph
            </button>
            <button
              onClick={() => handleModeToggle("multi")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                mode === "multi"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Multiple Graphs
            </button>
          </div>

          {mode === "multi" && (
            <div className="text-sm text-muted-foreground">
              Detected {components.length} separated graph
              {components.length !== 1 ? "s" : ""}
            </div>
          )}
        </div>

        <Graphie
          data={graphData}
          config={{
            node: {
              defaultColor: "#6366f1",
              hoveredColor: "#f59e0b",
              selectedColor: "#10b981",
              connectedColor: "#fcd34d",
              radius: 8,
              // Custom node renderer example (commented out - uncomment to test)
              // render: ({ ctx, node, state, config, colors }) => {
              //   const { isHovered, isSelected, isConnected } = state;
              //   
              //   // Choose color based on state
              //   let fillColor = node.color || colors.defaultColor;
              //   if (isHovered) fillColor = colors.hoveredColor;
              //   else if (isSelected) fillColor = colors.selectedColor;
              //   else if (isConnected) fillColor = colors.connectedColor;
              //   
              //   // Draw custom hexagon shape
              //   ctx.beginPath();
              //   for (let i = 0; i < 6; i++) {
              //     const angle = (Math.PI / 3) * i;
              //     const x = node.x + config.radius * Math.cos(angle);
              //     const y = node.y + config.radius * Math.sin(angle);
              //     if (i === 0) ctx.moveTo(x, y);
              //     else ctx.lineTo(x, y);
              //   }
              //   ctx.closePath();
              //   ctx.fillStyle = fillColor;
              //   ctx.fill();
              //   
              //   // Draw label
              //   if (node.label) {
              //     ctx.font = `${config.fontSize}px Inter, sans-serif`;
              //     ctx.textAlign = "center";
              //     ctx.textBaseline = "top";
              //     ctx.fillStyle = colors.labelColor;
              //     ctx.fillText(node.label, node.x, node.y + config.radius + 4);
              //   }
              // }
            },
            edge: {
              defaultColor: "#94a3b8",
              highlightedColor: "#fb923c",
            },
            stats: {
              show: true,
              position: "bottom-left",
            },
            backButton: {
              position: "top-right",
            },
          }}
          height={700}
          onNodeClick={(node) => {
            console.log("Clicked node:", node);
          }}
        />

        {/* Features */}
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-card border border-border">
            <h3 className="font-semibold mb-2">Interactive Exploration</h3>
            <p className="text-sm text-muted-foreground">
              Click nodes to drill down into neighborhoods. Navigate back
              through your exploration history.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border">
            <h3 className="font-semibold mb-2">Multiple Separated Graphs</h3>
            <p className="text-sm text-muted-foreground">
              Automatically detects and displays multiple disconnected graphs in
              a single canvas. Each graph maintains its own layout and physics.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border">
            <h3 className="font-semibold mb-2">Clean API</h3>
            <p className="text-sm text-muted-foreground">
              Simple component interface with TypeScript support. Designed for
              reusability and type safety.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-border bg-card/30">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-sm text-muted-foreground">
            Graphie - A powerful React graph visualization library
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
