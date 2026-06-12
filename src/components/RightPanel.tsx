import { BodyType, rad2deg, deg2rad } from "check2d";
import { ChevronRight, Crosshair, Layers, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLabStore } from "@/stores/labStore";

function readNumber(value: string, fallback: number) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function typeLabel(type: BodyType) {
  if (type === BodyType.Box) return "Box";
  if (type === BodyType.Circle) return "Circle";
  if (type === BodyType.Ellipse) return "Ellipse";
  if (type === BodyType.Polygon) return "Polygon";
  if (type === BodyType.Line) return "Line";
  return "Point";
}

export function RightPanel() {
  const bodies = useLabStore((s) => s.bodies);
  const selectedId = useLabStore((s) => s.selectedId);
  const collisions = useLabStore((s) => s.collisions);
  const ray = useLabStore((s) => s.ray);
  const frameMs = useLabStore((s) => s.frameMs);
  const actions = useLabStore((s) => s.actions);

  const selected = bodies.find((b) => b.id === selectedId) ?? null;

  const type = selected?.body.type ?? null;
  const x = selected ? selected.body.x : 0;
  const y = selected ? selected.body.y : 0;
  const angleDeg = selected ? rad2deg(selected.body.angle ?? 0) : 0;
  const scaleX = selected ? selected.body.scaleX : 1;
  const scaleY = selected ? selected.body.scaleY : 1;
  const group = selected ? selected.body.group : 0;
  const isStatic = selected ? Boolean(selected.body.isStatic) : false;
  const isTrigger = selected ? Boolean(selected.body.isTrigger) : false;

  return (
    <div className="w-[360px] shrink-0 border-l border-zinc-800 bg-zinc-950/40">
      <div className="flex h-14 items-center justify-between border-b border-zinc-800 px-4">
        <div className="text-sm font-medium text-zinc-100">检查器</div>
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Timer className="h-4 w-4" />
          {frameMs.toFixed(2)}ms
        </div>
      </div>

      <div className="h-[calc(100vh-56px)] overflow-auto p-4">
        <div className="text-xs font-medium text-zinc-400">对象</div>
        <div className="mt-2 grid gap-2">
          {bodies.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3 text-sm text-zinc-400">
              先加载一个预置场景，或从左侧新增形状
            </div>
          ) : (
            bodies.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => actions.setSelected(b.id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                  b.id === selectedId
                    ? "border-cyan-400/60 bg-cyan-400/10 text-zinc-100"
                    : "border-zinc-800 bg-zinc-900/30 text-zinc-200 hover:bg-zinc-900",
                )}
              >
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                  {b.name}
                  <span className="text-xs text-zinc-500">{typeLabel(b.body.type)}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-zinc-500" />
              </button>
            ))
          )}
        </div>

        <div className="mt-6 text-xs font-medium text-zinc-400">参数</div>
        <div className="mt-2 rounded-xl border border-zinc-800 bg-zinc-900/30 p-3">
          {!selected ? (
            <div className="text-sm text-zinc-400">未选中</div>
          ) : (
            <div className="grid gap-3">
              <div className="flex items-center justify-between">
                <div className="text-sm text-zinc-100">{typeLabel(type!)}</div>
                <div className="text-xs text-zinc-500">{selected.id.slice(0, 8)}</div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1 text-xs text-zinc-400">
                  X
                  <input
                    className="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                    value={x.toFixed(2)}
                    onChange={(e) => selected.body.setPosition(readNumber(e.target.value, x), y, true)}
                  />
                </label>
                <label className="grid gap-1 text-xs text-zinc-400">
                  Y
                  <input
                    className="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                    value={y.toFixed(2)}
                    onChange={(e) => selected.body.setPosition(x, readNumber(e.target.value, y), true)}
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1 text-xs text-zinc-400">
                  角度(°)
                  <input
                    className="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                    value={angleDeg.toFixed(2)}
                    onChange={(e) => selected.body.setAngle(deg2rad(readNumber(e.target.value, angleDeg)), true)}
                  />
                </label>
                <label className="grid gap-1 text-xs text-zinc-400">
                  组(group)
                  <input
                    className="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                    value={group}
                    onChange={(e) => {
                      selected.body.group = readNumber(e.target.value, group);
                    }}
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1 text-xs text-zinc-400">
                  scaleX
                  <input
                    className="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                    value={scaleX.toFixed(3)}
                    onChange={(e) => selected.body.setScale(readNumber(e.target.value, scaleX), scaleY, true)}
                  />
                </label>
                <label className="grid gap-1 text-xs text-zinc-400">
                  scaleY
                  <input
                    className="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                    value={scaleY.toFixed(3)}
                    onChange={(e) => selected.body.setScale(scaleX, readNumber(e.target.value, scaleY), true)}
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    selected.body.isStatic = !selected.body.isStatic;
                  }}
                  className={cn(
                    "flex h-10 items-center justify-center rounded-lg border text-sm transition-colors",
                    isStatic ? "border-cyan-400/60 bg-cyan-400/10 text-zinc-100" : "border-zinc-800 bg-zinc-950 text-zinc-200 hover:bg-zinc-900",
                  )}
                >
                  静态
                </button>
                <button
                  type="button"
                  onClick={() => {
                    selected.body.isTrigger = !selected.body.isTrigger;
                  }}
                  className={cn(
                    "flex h-10 items-center justify-center rounded-lg border text-sm transition-colors",
                    isTrigger ? "border-amber-400/60 bg-amber-400/10 text-zinc-100" : "border-zinc-800 bg-zinc-950 text-zinc-200 hover:bg-zinc-900",
                  )}
                >
                  触发器
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="text-xs font-medium text-zinc-400">碰撞结果</div>
          <div className="flex items-center gap-1 text-xs text-zinc-500">
            <Layers className="h-4 w-4" />
            {collisions.length}
          </div>
        </div>
        <div className="mt-2 grid gap-2">
          {collisions.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3 text-sm text-zinc-400">当前无碰撞</div>
          ) : (
            collisions.slice(0, 24).map((c) => (
              <div key={c.id} className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3 text-sm text-zinc-200">
                <div className="flex items-center justify-between">
                  <div className="font-medium">
                    {c.aId.slice(0, 6)} ↔ {c.bId.slice(0, 6)}
                  </div>
                  <div className="text-xs text-zinc-500">overlap {c.overlap.toFixed(2)}</div>
                </div>
                <div className="mt-1 text-xs text-zinc-500">points {c.points.length}</div>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="text-xs font-medium text-zinc-400">射线</div>
          <div className="flex items-center gap-1 text-xs text-zinc-500">
            <Crosshair className="h-4 w-4" />
            {ray.hit ? "命中" : "未命中"}
          </div>
        </div>
        <div className="mt-2 rounded-xl border border-zinc-800 bg-zinc-900/30 p-3 text-sm text-zinc-200">
          <div className="text-xs text-zinc-500">
            start {ray.start ? `${ray.start.x.toFixed(1)}, ${ray.start.y.toFixed(1)}` : "-"}
          </div>
          <div className="mt-1 text-xs text-zinc-500">end {ray.end ? `${ray.end.x.toFixed(1)}, ${ray.end.y.toFixed(1)}` : "-"}</div>
          <div className="mt-2 text-sm">
            {ray.hit ? (
              <div>
                命中点 {ray.hit.point.x.toFixed(1)}, {ray.hit.point.y.toFixed(1)}
              </div>
            ) : (
              <div className="text-zinc-400">无命中</div>
            )}
          </div>
          <button
            type="button"
            onClick={() => actions.resetRay()}
            className="mt-3 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
          >
            清空射线
          </button>
        </div>
      </div>
    </div>
  );
}

