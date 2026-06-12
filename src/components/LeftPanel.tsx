import { BodyType } from "check2d";
import { Circle, Hexagon, LineChart, Minus, Plus, Square, Trash2 } from "lucide-react";
import { PRESETS } from "@/collision/presets";
import { cn } from "@/lib/utils";
import { useLabStore } from "@/stores/labStore";

type ToolButtonProps = {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
};

function ToolButton({ active, onClick, children }: ToolButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-colors",
        active ? "border-cyan-400/60 bg-cyan-400/10 text-zinc-100" : "border-zinc-800 bg-zinc-900/30 text-zinc-200 hover:bg-zinc-900",
      )}
    >
      {children}
    </button>
  );
}

export function LeftPanel() {
  const mode = useLabStore((s) => s.mode);
  const flags = useLabStore((s) => s.flags);
  const camera = useLabStore((s) => s.camera);
  const actions = useLabStore((s) => s.actions);

  return (
    <div className="w-[320px] shrink-0 border-r border-zinc-800 bg-zinc-950/40 p-4">
      <div className="text-xs font-medium text-zinc-400">预置场景</div>
      <div className="mt-2 grid gap-2">
        {PRESETS.map((p) => (
          <ToolButton key={p.id} onClick={() => actions.loadPreset(p.id)}>
            <span>{p.name}</span>
            <span className="text-xs text-zinc-500">加载</span>
          </ToolButton>
        ))}
      </div>

      <div className="mt-6 text-xs font-medium text-zinc-400">快速新增</div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => actions.addBody(BodyType.Box)}
          className="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        >
          <Square className="h-4 w-4 text-sky-300" />
          Box
        </button>
        <button
          type="button"
          onClick={() => actions.addBody(BodyType.Circle)}
          className="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        >
          <Circle className="h-4 w-4 text-emerald-300" />
          Circle
        </button>
        <button
          type="button"
          onClick={() => actions.addBody(BodyType.Polygon)}
          className="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        >
          <Hexagon className="h-4 w-4 text-amber-300" />
          Polygon
        </button>
        <button
          type="button"
          onClick={() => actions.addBody(BodyType.Line)}
          className="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        >
          <LineChart className="h-4 w-4 text-rose-300" />
          Line
        </button>
      </div>

      <div className="mt-6 text-xs font-medium text-zinc-400">操作模式</div>
      <div className="mt-2 grid gap-2">
        <ToolButton active={mode === "drag"} onClick={() => actions.setMode("drag")}>
          <span>拖拽移动</span>
          <span className="text-xs text-zinc-500">左键</span>
        </ToolButton>
        <ToolButton active={mode === "ray"} onClick={() => actions.setMode("ray")}>
          <span>射线检测</span>
          <span className="text-xs text-zinc-500">两次点击</span>
        </ToolButton>
      </div>

      <div className="mt-6 text-xs font-medium text-zinc-400">可视化</div>
      <div className="mt-2 grid gap-2">
        <ToolButton active={flags.showGrid} onClick={() => actions.setFlags({ showGrid: !flags.showGrid })}>
          <span>网格</span>
          <span className="text-xs text-zinc-500">{flags.showGrid ? "开" : "关"}</span>
        </ToolButton>
        <ToolButton active={flags.showBVH} onClick={() => actions.setFlags({ showBVH: !flags.showBVH })}>
          <span>BVH 包围盒</span>
          <span className="text-xs text-zinc-500">{flags.showBVH ? "开" : "关"}</span>
        </ToolButton>
        <ToolButton
          active={flags.showCollisionPoints}
          onClick={() => actions.setFlags({ showCollisionPoints: !flags.showCollisionPoints })}
        >
          <span>碰撞点</span>
          <span className="text-xs text-zinc-500">{flags.showCollisionPoints ? "开" : "关"}</span>
        </ToolButton>
      </div>

      <div className="mt-6 text-xs font-medium text-zinc-400">视图</div>
      <div className="mt-2 rounded-xl border border-zinc-800 bg-zinc-900/30 p-3">
        <div className="flex items-center justify-between text-sm text-zinc-200">
          <span>缩放</span>
          <span className="text-xs text-zinc-500">{Math.round(camera.zoom * 100)}%</span>
        </div>
        <input
          className="mt-2 w-full accent-cyan-400"
          type="range"
          min={0.3}
          max={2.5}
          step={0.05}
          value={camera.zoom}
          onChange={(e) => actions.setCamera({ zoom: Number(e.target.value) })}
        />
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => actions.setCamera({ zoom: Math.min(3, camera.zoom + 0.1) })}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-2 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
          >
            <Plus className="h-4 w-4" />
            放大
          </button>
          <button
            type="button"
            onClick={() => actions.setCamera({ zoom: Math.max(0.2, camera.zoom - 0.1) })}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-2 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
          >
            <Minus className="h-4 w-4" />
            缩小
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => actions.clear()}
          className="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        >
          <Trash2 className="h-4 w-4" />
          清空
        </button>
        <button
          type="button"
          onClick={() => actions.removeSelected()}
          className="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        >
          <Trash2 className="h-4 w-4 text-rose-300" />
          删除选中
        </button>
      </div>
    </div>
  );
}

