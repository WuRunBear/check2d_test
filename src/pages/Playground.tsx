import { useEffect } from "react";
import { CanvasStage } from "@/components/CanvasStage";
import { LeftPanel } from "@/components/LeftPanel";
import { RightPanel } from "@/components/RightPanel";
import { useLabStore } from "@/stores/labStore";

export default function Playground() {
  const bodiesCount = useLabStore((s) => s.bodies.length);
  const loadPreset = useLabStore((s) => s.actions.loadPreset);

  useEffect(() => {
    if (bodiesCount === 0) loadPreset("basic");
  }, [bodiesCount, loadPreset]);

  return (
    <div className="flex h-[calc(100vh-56px)]">
      <LeftPanel />
      <div className="relative flex-1">
        <CanvasStage />
      </div>
      <RightPanel />
    </div>
  );
}

