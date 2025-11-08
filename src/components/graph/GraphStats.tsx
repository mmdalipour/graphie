import { Card } from "@/components/ui/card";
import { GraphData } from "@/types/graph";

interface GraphStatsProps {
  data: GraphData;
  selectedNode?: string | null;
}

export const GraphStats = ({ data, selectedNode }: GraphStatsProps) => {
  return (
    <Card className="absolute bottom-4 left-4 z-10 p-3 bg-card/80 backdrop-blur-sm shadow-lg">
      <div className="flex flex-col gap-1 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-muted-foreground">Nodes:</span>
          <span className="font-semibold">{data.nodes.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent" />
          <span className="text-muted-foreground">Edges:</span>
          <span className="font-semibold">{data.edges.length}</span>
        </div>
        {selectedNode && (
          <div className="mt-1 pt-1 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Selected: {selectedNode}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
};
