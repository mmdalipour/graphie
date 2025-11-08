import { useState } from "react";
import { Graphie } from "../../lib/components/Graphie";
import { generateSampleGraph } from "../../lib/utils/graphData";
import { GraphData } from "../../lib/types";
import { Button } from "@/components/ui/button";
import { Network, Sparkles } from "lucide-react";

const Index = () => {
  const [graphData] = useState<GraphData>(() => generateSampleGraph());

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Network className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  Graphie
                </h1>
                <p className="text-xs text-muted-foreground">
                  Interactive graph visualization library
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="gap-2">
              <Sparkles className="w-4 h-4" />
              Get Started
            </Button>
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

        <div className="mb-6 flex flex-wrap gap-4">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border">
            <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
            <span className="text-sm font-medium">
              {graphData.nodes.length} nodes
            </span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border">
            <div className="w-3 h-3 rounded-full bg-accent" />
            <span className="text-sm font-medium">
              {graphData.edges.length} connections
            </span>
          </div>
        </div>

        <Graphie
          data={graphData}
          height={700}
          onNodeClick={(node) => {
            console.log("Clicked node:", node);
          }}
          options={{
            animation: {
              durationMs: 350,
            },
          }}
        />

        {/* Features */}
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-card border border-border">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
              <Network className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Interactive Exploration</h3>
            <p className="text-sm text-muted-foreground">
              Click nodes to drill down into neighborhoods. Navigate back through
              your exploration history.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-accent" />
            </div>
            <h3 className="font-semibold mb-2">Smooth Animations</h3>
            <p className="text-sm text-muted-foreground">
              Organic transitions with 300-400ms easings. Every interaction feels
              tactile and immediate.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
              <Network className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Clean API</h3>
            <p className="text-sm text-muted-foreground">
              Simple component interface with TypeScript support. Designed for reusability and
              type safety.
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
