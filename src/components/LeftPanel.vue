<template>
  <div class="w-[320px] shrink-0 border-r border-zinc-800 bg-zinc-950/40 p-4">
    <div class="text-xs font-medium text-zinc-400">预置场景</div>
    <div class="mt-2 grid gap-2">
      <button
        v-for="p in PRESETS"
        :key="p.id"
        type="button"
        class="flex w-full items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-left text-sm text-zinc-200 transition-colors hover:bg-zinc-900"
        @click="store.loadPreset(p.id)"
      >
        <span>{{ p.name }}</span>
        <span class="text-xs text-zinc-500">加载</span>
      </button>
    </div>

    <div class="mt-6 text-xs font-medium text-zinc-400">快速新增</div>
    <div class="mt-2 grid grid-cols-2 gap-2">
      <button
        type="button"
        class="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        @click="store.addBody(BodyType.Box)"
      >
        <Square class="h-4 w-4 text-sky-300" />
        Box
      </button>
      <button
        type="button"
        class="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        @click="store.addBody(BodyType.Circle)"
      >
        <Circle class="h-4 w-4 text-emerald-300" />
        Circle
      </button>
      <button
        type="button"
        class="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        @click="store.addBody(BodyType.Polygon)"
      >
        <Hexagon class="h-4 w-4 text-amber-300" />
        Polygon
      </button>
      <button
        type="button"
        class="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        @click="store.addBody(BodyType.Line)"
      >
        <LineChart class="h-4 w-4 text-rose-300" />
        Line
      </button>
    </div>

    <div class="mt-6 text-xs font-medium text-zinc-400">操作模式</div>
    <div class="mt-2 grid gap-2">
      <button
        type="button"
        class="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-colors"
        :class="store.mode === 'drag' ? 'border-cyan-400/60 bg-cyan-400/10 text-zinc-100' : 'border-zinc-800 bg-zinc-900/30 text-zinc-200 hover:bg-zinc-900'"
        @click="store.setMode('drag')"
      >
        <span>拖拽移动</span>
        <span class="text-xs text-zinc-500">左键</span>
      </button>
      <button
        type="button"
        class="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-colors"
        :class="store.mode === 'ray' ? 'border-cyan-400/60 bg-cyan-400/10 text-zinc-100' : 'border-zinc-800 bg-zinc-900/30 text-zinc-200 hover:bg-zinc-900'"
        @click="store.setMode('ray')"
      >
        <span>射线检测</span>
        <span class="text-xs text-zinc-500">两次点击</span>
      </button>
    </div>

    <div class="mt-6 text-xs font-medium text-zinc-400">可视化</div>
    <div class="mt-2 grid gap-2">
      <button
        type="button"
        class="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-colors"
        :class="store.flags.showGrid ? 'border-cyan-400/60 bg-cyan-400/10 text-zinc-100' : 'border-zinc-800 bg-zinc-900/30 text-zinc-200 hover:bg-zinc-900'"
        @click="store.setFlags({ showGrid: !store.flags.showGrid })"
      >
        <span>网格</span>
        <span class="text-xs text-zinc-500">{{ store.flags.showGrid ? "开" : "关" }}</span>
      </button>
      <button
        type="button"
        class="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-colors"
        :class="store.flags.showBVH ? 'border-cyan-400/60 bg-cyan-400/10 text-zinc-100' : 'border-zinc-800 bg-zinc-900/30 text-zinc-200 hover:bg-zinc-900'"
        @click="store.setFlags({ showBVH: !store.flags.showBVH })"
      >
        <span>BVH 包围盒</span>
        <span class="text-xs text-zinc-500">{{ store.flags.showBVH ? "开" : "关" }}</span>
      </button>
      <button
        type="button"
        class="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-colors"
        :class="store.flags.showCollisionPoints ? 'border-cyan-400/60 bg-cyan-400/10 text-zinc-100' : 'border-zinc-800 bg-zinc-900/30 text-zinc-200 hover:bg-zinc-900'"
        @click="store.setFlags({ showCollisionPoints: !store.flags.showCollisionPoints })"
      >
        <span>碰撞点</span>
        <span class="text-xs text-zinc-500">{{ store.flags.showCollisionPoints ? "开" : "关" }}</span>
      </button>
    </div>

    <div class="mt-6 text-xs font-medium text-zinc-400">视图</div>
    <div class="mt-2 rounded-xl border border-zinc-800 bg-zinc-900/30 p-3">
      <div class="flex items-center justify-between text-sm text-zinc-200">
        <span>缩放</span>
        <span class="text-xs text-zinc-500">{{ Math.round(store.camera.zoom * 100) }}%</span>
      </div>
      <input
        class="mt-2 w-full accent-cyan-400"
        type="range"
        :min="0.3"
        :max="2.5"
        :step="0.05"
        :value="store.camera.zoom"
        @input="onZoomInput"
      />
      <div class="mt-2 flex gap-2">
        <button
          type="button"
          class="flex flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-2 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
          @click="store.setCamera({ zoom: Math.min(3, store.camera.zoom + 0.1) })"
        >
          <Plus class="h-4 w-4" />
          放大
        </button>
        <button
          type="button"
          class="flex flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-2 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
          @click="store.setCamera({ zoom: Math.max(0.2, store.camera.zoom - 0.1) })"
        >
          <Minus class="h-4 w-4" />
          缩小
        </button>
      </div>
    </div>

    <div class="mt-6 grid grid-cols-2 gap-2">
      <button
        type="button"
        class="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        @click="store.clear()"
      >
        <Trash2 class="h-4 w-4" />
        清空
      </button>
      <button
        type="button"
        class="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        @click="store.removeSelected()"
      >
        <Trash2 class="h-4 w-4 text-rose-300" />
        删除选中
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BodyType } from "check2d";
import { Circle, Hexagon, LineChart, Minus, Plus, Square, Trash2 } from "lucide-vue-next";
import { PRESETS } from "@/collision/presets";
import { useLabStore } from "@/stores/lab";

const store = useLabStore();

function onZoomInput(e: Event) {
  store.setCamera({ zoom: Number((e.target as HTMLInputElement).value) });
}
</script>
