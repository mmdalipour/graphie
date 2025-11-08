import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, Maximize2, ArrowLeft } from "lucide-react";

interface GraphControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onBack?: () => void;
  showBack?: boolean;
}

export const GraphControls = ({
  onZoomIn,
  onZoomOut,
  onFitView,
  onBack,
  showBack = false,
}: GraphControlsProps) => {
  return (
    <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
      {showBack && onBack && (
        <Button
          variant="secondary"
          size="icon"
          onClick={onBack}
          className="bg-card/80 backdrop-blur-sm shadow-lg hover:bg-card"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
      )}
      <Button
        variant="secondary"
        size="icon"
        onClick={onZoomIn}
        className="bg-card/80 backdrop-blur-sm shadow-lg hover:bg-card"
      >
        <ZoomIn className="h-4 w-4" />
      </Button>
      <Button
        variant="secondary"
        size="icon"
        onClick={onZoomOut}
        className="bg-card/80 backdrop-blur-sm shadow-lg hover:bg-card"
      >
        <ZoomOut className="h-4 w-4" />
      </Button>
      <Button
        variant="secondary"
        size="icon"
        onClick={onFitView}
        className="bg-card/80 backdrop-blur-sm shadow-lg hover:bg-card"
      >
        <Maximize2 className="h-4 w-4" />
      </Button>
    </div>
  );
};
