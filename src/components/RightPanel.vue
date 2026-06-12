<template>
  <div class="flex h-full w-[360px] shrink-0 flex-col border-l border-zinc-800 bg-zinc-950/40">
    <div class="flex h-14 items-center justify-between border-b border-zinc-800 px-4">
      <div class="text-sm font-medium text-zinc-100">检查器</div>
      <div class="flex items-center gap-2 text-xs text-zinc-400">
        <Timer class="h-4 w-4" />
        {{ store.frameMs.toFixed(2) }}ms
      </div>
    </div>

    <div class="min-h-0 flex-1 overflow-auto p-4">
      <div class="text-xs font-medium text-zinc-400">对象</div>
      <div class="mt-2 grid gap-2">
        <div v-if="store.bodies.length === 0" class="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3 text-sm text-zinc-400">
          先加载一个预置场景，或从左侧新增形状
        </div>
        <button
          v-for="b in store.bodies"
          v-else
          :key="b.id"
          type="button"
          class="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-colors"
          :class="b.id === store.selectedId ? 'border-cyan-400/60 bg-cyan-400/10 text-zinc-100' : 'border-zinc-800 bg-zinc-900/30 text-zinc-200 hover:bg-zinc-900'"
          @click="store.setSelected(b.id)"
        >
          <span class="flex items-center gap-2">
            <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: b.color }" />
            {{ b.name }}
            <span class="text-xs text-zinc-500">{{ typeLabel(b.body.type) }}</span>
          </span>
          <ChevronRight class="h-4 w-4 text-zinc-500" />
        </button>
      </div>

      <div class="mt-6 text-xs font-medium text-zinc-400">参数</div>
      <div class="mt-2 rounded-xl border border-zinc-800 bg-zinc-900/30 p-3">
        <div v-if="!selected" class="text-sm text-zinc-400">未选中</div>
        <div v-else class="grid gap-3">
          <div class="flex items-center justify-between">
            <div class="text-sm text-zinc-100">{{ typeLabel(selected.body.type) }}</div>
            <div class="text-xs text-zinc-500">{{ selected.id.slice(0, 8) }}</div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <label class="grid gap-1 text-xs text-zinc-400">
              X
              <input
                class="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                :value="selected.body.x.toFixed(2)"
                @change="(e) => setXY('x', (e.target as HTMLInputElement).value)"
              />
            </label>
            <label class="grid gap-1 text-xs text-zinc-400">
              Y
              <input
                class="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                :value="selected.body.y.toFixed(2)"
                @change="(e) => setXY('y', (e.target as HTMLInputElement).value)"
              />
            </label>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <label class="grid gap-1 text-xs text-zinc-400">
              角度(°)
              <input
                class="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                :value="rad2deg(selected.body.angle ?? 0).toFixed(2)"
                @change="(e) => setAngle((e.target as HTMLInputElement).value)"
              />
            </label>
            <label class="grid gap-1 text-xs text-zinc-400">
              组(group)
              <input
                class="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                :value="selected.body.group"
                @change="(e) => setGroup((e.target as HTMLInputElement).value)"
              />
            </label>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <label class="grid gap-1 text-xs text-zinc-400">
              scaleX
              <input
                class="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                :value="selected.body.scaleX.toFixed(3)"
                @change="(e) => setScale('x', (e.target as HTMLInputElement).value)"
              />
            </label>
            <label class="grid gap-1 text-xs text-zinc-400">
              scaleY
              <input
                class="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-sm text-zinc-100"
                :value="selected.body.scaleY.toFixed(3)"
                @change="(e) => setScale('y', (e.target as HTMLInputElement).value)"
              />
            </label>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              class="flex h-10 items-center justify-center rounded-lg border text-sm transition-colors"
              :class="selected.body.isStatic ? 'border-cyan-400/60 bg-cyan-400/10 text-zinc-100' : 'border-zinc-800 bg-zinc-950 text-zinc-200 hover:bg-zinc-900'"
              @click="selected.body.isStatic = !selected.body.isStatic"
            >
              静态
            </button>
            <button
              type="button"
              class="flex h-10 items-center justify-center rounded-lg border text-sm transition-colors"
              :class="selected.body.isTrigger ? 'border-amber-400/60 bg-amber-400/10 text-zinc-100' : 'border-zinc-800 bg-zinc-950 text-zinc-200 hover:bg-zinc-900'"
              @click="selected.body.isTrigger = !selected.body.isTrigger"
            >
              触发器
            </button>
          </div>
        </div>
      </div>

      <div class="mt-6 flex items-center justify-between">
        <div class="text-xs font-medium text-zinc-400">碰撞结果</div>
        <div class="flex items-center gap-1 text-xs text-zinc-500">
          <Layers class="h-4 w-4" />
          {{ store.collisions.length }}
        </div>
      </div>
      <div class="mt-2 grid gap-2">
        <div v-if="store.collisions.length === 0" class="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3 text-sm text-zinc-400">
          当前无碰撞
        </div>
        <div
          v-for="c in store.collisions.slice(0, 24)"
          v-else
          :key="c.id"
          class="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3 text-sm text-zinc-200"
        >
          <div class="flex items-center justify-between">
            <div class="font-medium">{{ c.aId.slice(0, 6) }} ↔ {{ c.bId.slice(0, 6) }}</div>
            <div class="text-xs text-zinc-500">overlap {{ c.overlap.toFixed(2) }}</div>
          </div>
          <div class="mt-1 text-xs text-zinc-500">points {{ c.points.length }}</div>
        </div>
      </div>

      <div class="mt-6 flex items-center justify-between">
        <div class="text-xs font-medium text-zinc-400">射线</div>
        <div class="flex items-center gap-1 text-xs text-zinc-500">
          <Crosshair class="h-4 w-4" />
          {{ store.ray.hit ? "命中" : "未命中" }}
        </div>
      </div>
      <div class="mt-2 rounded-xl border border-zinc-800 bg-zinc-900/30 p-3 text-sm text-zinc-200">
        <div class="text-xs text-zinc-500">
          start
          {{ store.ray.start ? `${store.ray.start.x.toFixed(1)}, ${store.ray.start.y.toFixed(1)}` : "-" }}
        </div>
        <div class="mt-1 text-xs text-zinc-500">
          end
          {{ store.ray.end ? `${store.ray.end.x.toFixed(1)}, ${store.ray.end.y.toFixed(1)}` : "-" }}
        </div>
        <div class="mt-2 text-sm">
          <div v-if="store.ray.hit">
            命中点 {{ store.ray.hit.point.x.toFixed(1) }}, {{ store.ray.hit.point.y.toFixed(1) }}
          </div>
          <div v-else class="text-zinc-400">无命中</div>
        </div>
        <button
          type="button"
          class="mt-3 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
          @click="store.resetRay()"
        >
          清空射线
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { deg2rad, rad2deg, BodyType } from "check2d";
import { ChevronRight, Crosshair, Layers, Timer } from "lucide-vue-next";
import { useLabStore } from "@/stores/lab";

const store = useLabStore();

const selected = computed(() => store.bodies.find((b) => b.id === store.selectedId) ?? null);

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

function setXY(axis: "x" | "y", raw: string) {
  if (!selected.value) return;
  const body = selected.value.body;
  const next = readNumber(raw, axis === "x" ? body.x : body.y);
  body.setPosition(axis === "x" ? next : body.x, axis === "y" ? next : body.y, true);
}

function setAngle(raw: string) {
  if (!selected.value) return;
  const body = selected.value.body;
  const deg = readNumber(raw, rad2deg(body.angle ?? 0));
  body.setAngle(deg2rad(deg), true);
}

function setGroup(raw: string) {
  if (!selected.value) return;
  const body = selected.value.body;
  body.group = readNumber(raw, body.group);
}

function setScale(axis: "x" | "y", raw: string) {
  if (!selected.value) return;
  const body = selected.value.body;
  const next = readNumber(raw, axis === "x" ? body.scaleX : body.scaleY);
  body.setScale(axis === "x" ? next : body.scaleX, axis === "y" ? next : body.scaleY, true);
}
</script>
