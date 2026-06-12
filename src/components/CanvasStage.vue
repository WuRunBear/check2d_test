<template>
  <div
    ref="wrapperRef"
    class="relative h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(34,211,238,0.10),transparent_55%),radial-gradient(circle_at_70%_60%,rgba(244,63,94,0.08),transparent_60%)]"
  >
    <canvas
      ref="canvasRef"
      class="h-full w-full"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @wheel.prevent="onWheel"
    />

    <div class="pointer-events-none absolute left-4 top-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs text-zinc-300 backdrop-blur">
      {{ helpText }}
    </div>

    <div
      v-if="!store.selectedId"
      class="pointer-events-none absolute bottom-4 left-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs text-zinc-400 backdrop-blur"
    >
      未选中对象
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { Body, Vector } from "check2d";
import { useLabStore } from "@/stores/lab";

type Size = { w: number; h: number };

const store = useLabStore();

const wrapperRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);

const size = ref<Size>({ w: 0, h: 0 });

const dragRef = ref<{ id: string; offset: Vector } | null>(null);

const helpText = computed(() => {
  if (store.mode === "ray") return "射线模式：在画布上点击两次生成射线并检测命中";
  return "拖拽模式：左键拖拽对象；从右侧列表也可选中对象";
});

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

function screenToWorld(clientX: number, clientY: number, rect: DOMRect) {
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const x = (sx - size.value.w / 2) / store.camera.zoom + store.camera.x;
  const y = (sy - size.value.h / 2) / store.camera.zoom + store.camera.y;
  return v(x, y);
}

function findBodyAtPoint(point: Vector) {
  let best: { id: string; area: number } | null = null;

  for (const b of store.bodies) {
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

function syncCanvasSize() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  canvas.width = Math.floor(size.value.w * window.devicePixelRatio);
  canvas.height = Math.floor(size.value.h * window.devicePixelRatio);
  canvas.style.width = `${size.value.w}px`;
  canvas.style.height = `${size.value.h}px`;
}

let raf = 0;
let ro: ResizeObserver | null = null;

function renderFrame() {
  const canvas = canvasRef.value;
  const wrapper = wrapperRef.value;
  if (!canvas || !wrapper) {
    raf = requestAnimationFrame(renderFrame);
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    raf = requestAnimationFrame(renderFrame);
    return;
  }

  const t0 = performance.now();
  const dpr = window.devicePixelRatio;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size.value.w, size.value.h);

  ctx.setTransform(
    dpr * store.camera.zoom,
    0,
    0,
    dpr * store.camera.zoom,
    dpr * (size.value.w / 2 - store.camera.x * store.camera.zoom),
    dpr * (size.value.h / 2 - store.camera.y * store.camera.zoom),
  );

  if (store.flags.showGrid) {
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1 / store.camera.zoom;
    drawGrid(ctx, size.value.w, size.value.h, store.camera.zoom);
  }

  ctx.strokeStyle = "rgba(228,228,231,0.85)";
  ctx.lineWidth = 2 / store.camera.zoom;
  ctx.beginPath();
  store.system.draw(ctx);
  ctx.stroke();

  if (store.flags.showBVH) {
    ctx.strokeStyle = "rgba(34,211,238,0.35)";
    ctx.lineWidth = 1 / store.camera.zoom;
    ctx.beginPath();
    store.system.drawBVH(ctx);
    ctx.stroke();
  }

  const collisions: typeof store.collisions = [];
  const seen = new Set<string>();

  store.system.checkAll((res) => {
    const aId = getBodyId(res.a) ?? "";
    const bId = getBodyId(res.b) ?? "";
    if (!aId || !bId) return;

    const pairKey = aId < bId ? `${aId}|${bId}` : `${bId}|${aId}`;
    if (seen.has(pairKey)) return;
    seen.add(pairKey);

    const points = store.flags.showCollisionPoints
      ? store.system.getCollisionPoints(res.a as unknown as Body, res.b as unknown as Body)
      : [];

    collisions.push({ id: pairKey, aId, bId, overlap: res.overlap, points });
  });

  if (store.flags.showCollisionPoints) {
    ctx.fillStyle = "rgba(245,158,11,0.95)";
    for (const c of collisions) {
      for (const p of c.points) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 / store.camera.zoom, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const selected = store.bodies.find((b) => b.id === store.selectedId) ?? null;
  if (selected) {
    ctx.strokeStyle = selected.color;
    ctx.lineWidth = 3 / store.camera.zoom;
    ctx.beginPath();
    selected.body.draw(ctx);
    ctx.stroke();
  }

  if (store.ray.start && store.ray.end) {
    ctx.strokeStyle = "rgba(251,113,133,0.9)";
    ctx.lineWidth = 2 / store.camera.zoom;
    ctx.beginPath();
    ctx.moveTo(store.ray.start.x, store.ray.start.y);
    ctx.lineTo(store.ray.end.x, store.ray.end.y);
    ctx.stroke();

    if (store.ray.hit) {
      ctx.fillStyle = "rgba(34,211,238,0.95)";
      ctx.beginPath();
      ctx.arc(store.ray.hit.point.x, store.ray.hit.point.y, 5 / store.camera.zoom, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const t1 = performance.now();
  store.setCollisions(collisions, t1 - t0);

  raf = requestAnimationFrame(renderFrame);
}

function onPointerDown(e: PointerEvent) {
  const wrapper = wrapperRef.value;
  if (!wrapper) return;
  const rect = wrapper.getBoundingClientRect();
  const p = screenToWorld(e.clientX, e.clientY, rect);

  if (store.mode === "ray") {
    if (!store.ray.start) {
      store.setRay({ start: p, end: p, hit: null });
    } else {
      const hit = store.system.raycast(store.ray.start, p, () => true);
      store.setRay({
        end: p,
        hit: hit ? { point: hit.point, bodyId: getBodyId(hit.body) } : null,
      });
    }
    return;
  }

  const hitId = findBodyAtPoint(p);
  store.setSelected(hitId);
  if (!hitId) return;

  const body = store.bodies.find((b) => b.id === hitId)?.body;
  if (!body) return;

  dragRef.value = { id: hitId, offset: v(p.x - body.x, p.y - body.y) };
}

function onPointerMove(e: PointerEvent) {
  const wrapper = wrapperRef.value;
  if (!wrapper) return;
  const rect = wrapper.getBoundingClientRect();
  const p = screenToWorld(e.clientX, e.clientY, rect);

  if (store.mode === "ray" && store.ray.start && !store.ray.hit) {
    store.setRay({ end: p });
    return;
  }

  const drag = dragRef.value;
  if (!drag) return;

  const body = store.bodies.find((b) => b.id === drag.id)?.body;
  if (!body) return;

  body.setPosition(p.x - drag.offset.x, p.y - drag.offset.y, true);
}

function onPointerUp() {
  dragRef.value = null;
}

function onWheel(e: WheelEvent) {
  const delta = e.deltaY > 0 ? -0.06 : 0.06;
  store.setCamera({ zoom: clamp(store.camera.zoom + delta, 0.25, 3) });
}

onMounted(() => {
  if (!wrapperRef.value) return;

  ro = new ResizeObserver(() => {
    const el = wrapperRef.value;
    if (!el) return;
    size.value = { w: Math.max(1, el.clientWidth), h: Math.max(1, el.clientHeight) };
  });
  ro.observe(wrapperRef.value);

  const el = wrapperRef.value;
  size.value = { w: Math.max(1, el.clientWidth), h: Math.max(1, el.clientHeight) };
  syncCanvasSize();

  raf = requestAnimationFrame(renderFrame);
});

watch(
  () => [size.value.w, size.value.h],
  () => syncCanvasSize(),
);

onBeforeUnmount(() => {
  if (raf) cancelAnimationFrame(raf);
  if (ro && wrapperRef.value) ro.unobserve(wrapperRef.value);
  ro?.disconnect();
  ro = null;
});
</script>

