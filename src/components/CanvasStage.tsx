import { useEffect, useMemo, useRef, useState } from "react";
import type { Body, Vector } from "check2d";
import { useLabStore } from "@/stores/labStore";

type Size = { w: number; h: number };

function v(x: number, y: number): Vector {
  return { x, y };
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, zoom: number) {
  const step = 60;
  const left = (-w / 2) / zoom;
  const right = (w / 2) / zoom;
  const top = (-h / 2) / zoom;
  const bottom = (h / 2) / zoom;

  ctx.beginPath();
  for (let x = Math.floor(left / step) * step; x <= right; x += step) {
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
  }
  for (let y = Math.floor(top / step) * step; y <= bottom; y += step) {
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
  }
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(left, 0);
  ctx.lineTo(right, 0);
  ctx.moveTo(0, top);
  ctx.lineTo(0, bottom);
  ctx.stroke();
}

function screenToWorld(size: Size, camera: { x: number; y: number; zoom: number }, clientX: number, clientY: number, rect: DOMRect) {
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const x = (sx - size.w / 2) / camera.zoom + camera.x;
  const y = (sy - size.h / 2) / camera.zoom + camera.y;
  return v(x, y);
}

function findBodyAtPoint(point: Vector) {
  const { bodies } = useLabStore.getState();
  let best: { id: string; area: number } | null = null;

  for (const b of bodies) {
    const bb = b.body.getAABBAsBBox();
    const inside = point.x >= bb.minX && point.x <= bb.maxX && point.y >= bb.minY && point.y <= bb.maxY;
    if (!inside) continue;
    const area = Math.max(1, (bb.maxX - bb.minX) * (bb.maxY - bb.minY));
    if (!best || area < best.area) best = { id: b.id, area };
  }

  return best?.id ?? null;
}

function getBodyId(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const userData = (body as { userData?: unknown }).userData;
  if (!userData || typeof userData !== "object") return null;
  const id = (userData as { id?: unknown }).id;
  return typeof id === "string" ? id : null;
}

export function CanvasStage() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [size, setSize] = useState<Size>({ w: 0, h: 0 });

  const dragRef = useRef<{ id: string; offset: Vector } | null>(null);

  const mode = useLabStore((s) => s.mode);
  const camera = useLabStore((s) => s.camera);
  const selectedId = useLabStore((s) => s.selectedId);
  const actions = useLabStore((s) => s.actions);

  const helpText = useMemo(() => {
    if (mode === "ray") return "射线模式：在画布上点击两次生成射线并检测命中";
    return "拖拽模式：左键拖拽对象；从右侧列表也可选中对象";
  }, [mode]);

  useEffect(() => {
    if (!wrapperRef.current) return;

    const ro = new ResizeObserver(() => {
      const el = wrapperRef.current;
      if (!el) return;
      setSize({ w: Math.max(1, el.clientWidth), h: Math.max(1, el.clientHeight) });
    });
    ro.observe(wrapperRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = Math.floor(size.w * window.devicePixelRatio);
    canvas.height = Math.floor(size.h * window.devicePixelRatio);
    canvas.style.width = `${size.w}px`;
    canvas.style.height = `${size.h}px`;
  }, [size]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const tick = () => {
      const t0 = performance.now();
      const state = useLabStore.getState();
      const dpr = window.devicePixelRatio;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size.w, size.h);

      ctx.setTransform(dpr * state.camera.zoom, 0, 0, dpr * state.camera.zoom, dpr * (size.w / 2 - state.camera.x * state.camera.zoom), dpr * (size.h / 2 - state.camera.y * state.camera.zoom));

      if (state.flags.showGrid) {
        ctx.strokeStyle = "rgba(255,255,255,0.06)";
        ctx.lineWidth = 1 / state.camera.zoom;
        drawGrid(ctx, size.w, size.h, state.camera.zoom);
      }

      ctx.strokeStyle = "rgba(228,228,231,0.85)";
      ctx.lineWidth = 2 / state.camera.zoom;
      ctx.beginPath();
      state.system.draw(ctx);
      ctx.stroke();

      if (state.flags.showBVH) {
        ctx.strokeStyle = "rgba(34,211,238,0.35)";
        ctx.lineWidth = 1 / state.camera.zoom;
        ctx.beginPath();
        state.system.drawBVH(ctx);
        ctx.stroke();
      }

      const collisions: ReturnType<typeof useLabStore.getState>["collisions"] = [];
      const seen = new Set<string>();
      state.system.checkAll((res) => {
        const aId = getBodyId(res.a) ?? "";
        const bId = getBodyId(res.b) ?? "";
        if (!aId || !bId) return;
        const pairKey = aId < bId ? `${aId}|${bId}` : `${bId}|${aId}`;
        if (seen.has(pairKey)) return;
        seen.add(pairKey);
        const id = pairKey;
        const points = state.flags.showCollisionPoints
          ? state.system.getCollisionPoints(res.a as unknown as Body, res.b as unknown as Body)
          : [];
        collisions.push({ id, aId, bId, overlap: res.overlap, points });
      });

      if (state.flags.showCollisionPoints) {
        ctx.fillStyle = "rgba(245,158,11,0.95)";
        for (const c of collisions) {
          for (const p of c.points) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3 / state.camera.zoom, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      const selected = state.bodies.find((b) => b.id === state.selectedId);
      if (selected) {
        ctx.strokeStyle = selected.color;
        ctx.lineWidth = 3 / state.camera.zoom;
        ctx.beginPath();
        selected.body.draw(ctx);
        ctx.stroke();
      }

      if (state.ray.start && state.ray.end) {
        ctx.strokeStyle = "rgba(251,113,133,0.9)";
        ctx.lineWidth = 2 / state.camera.zoom;
        ctx.beginPath();
        ctx.moveTo(state.ray.start.x, state.ray.start.y);
        ctx.lineTo(state.ray.end.x, state.ray.end.y);
        ctx.stroke();

        if (state.ray.hit) {
          ctx.fillStyle = "rgba(34,211,238,0.95)";
          ctx.beginPath();
          ctx.arc(state.ray.hit.point.x, state.ray.hit.point.y, 5 / state.camera.zoom, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const t1 = performance.now();
      actions.setCollisions(collisions, t1 - t0);

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [actions, size.h, size.w]);

  return (
    <div ref={wrapperRef} className="relative h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(34,211,238,0.10),transparent_55%),radial-gradient(circle_at_70%_60%,rgba(244,63,94,0.08),transparent_60%)]">
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        onPointerDown={(e) => {
          const el = wrapperRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const p = screenToWorld(size, camera, e.clientX, e.clientY, rect);

          if (mode === "ray") {
            const state = useLabStore.getState();
            if (!state.ray.start) {
              actions.setRay({ start: p, end: p, hit: null });
            } else {
              const hit = state.system.raycast(state.ray.start, p, () => true);
              actions.setRay({
                end: p,
                hit: hit ? { point: hit.point, bodyId: getBodyId(hit.body) } : null,
              });
            }
            return;
          }

          const hitId = findBodyAtPoint(p);
          actions.setSelected(hitId);
          if (!hitId) return;

          const state = useLabStore.getState();
          const body = state.bodies.find((b) => b.id === hitId)?.body;
          if (!body) return;

          dragRef.current = { id: hitId, offset: v(p.x - body.x, p.y - body.y) };
        }}
        onPointerMove={(e) => {
          const el = wrapperRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const p = screenToWorld(size, camera, e.clientX, e.clientY, rect);

          const state = useLabStore.getState();
          if (state.mode === "ray" && state.ray.start && !state.ray.hit) {
            actions.setRay({ end: p });
            return;
          }

          const drag = dragRef.current;
          if (!drag) return;

          const body = state.bodies.find((b) => b.id === drag.id)?.body;
          if (!body) return;

          body.setPosition(p.x - drag.offset.x, p.y - drag.offset.y, true);
        }}
        onPointerUp={() => {
          dragRef.current = null;
        }}
        onWheel={(e) => {
          e.preventDefault();
          const delta = e.deltaY > 0 ? -0.06 : 0.06;
          actions.setCamera({ zoom: clamp(camera.zoom + delta, 0.25, 3) });
        }}
      />

      <div className="pointer-events-none absolute left-4 top-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs text-zinc-300 backdrop-blur">
        {helpText}
      </div>

      {selectedId ? null : (
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs text-zinc-400 backdrop-blur">
          未选中对象
        </div>
      )}
    </div>
  );
}
