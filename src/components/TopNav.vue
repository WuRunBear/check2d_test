<template>
  <div class="flex h-14 items-center justify-between border-b border-zinc-800 bg-zinc-950/80 px-4 backdrop-blur">
    <div class="flex items-center gap-3">
      <div class="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
        <Compass class="h-5 w-5 text-cyan-300" />
      </div>
      <div class="leading-tight">
        <div class="font-semibold tracking-tight">Check2D Lab</div>
        <div class="text-xs text-zinc-400">碰撞检测学习实验室</div>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <RouterLink
        to="/"
        class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors"
        :class="route.name === 'playground' ? 'bg-zinc-900 text-zinc-100' : 'text-zinc-300 hover:bg-zinc-900/60 hover:text-zinc-100'"
      >
        <Compass class="h-4 w-4" />
        实验台
      </RouterLink>
      <RouterLink
        to="/cheatsheet"
        class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors"
        :class="route.name === 'cheatsheet' ? 'bg-zinc-900 text-zinc-100' : 'text-zinc-300 hover:bg-zinc-900/60 hover:text-zinc-100'"
      >
        <BookOpen class="h-4 w-4" />
        速查
      </RouterLink>

      <button
        type="button"
        class="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-200 transition-colors hover:bg-zinc-800"
        @click="toggleTheme"
      >
        <Sun v-if="isDark" class="h-4 w-4" />
        <Moon v-else class="h-4 w-4" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BookOpen, Compass, Moon, Sun } from "lucide-vue-next";
import { RouterLink, useRoute } from "vue-router";
import { useTheme } from "@/hooks/useTheme";

const route = useRoute();
const { isDark, toggleTheme } = useTheme();
</script>

