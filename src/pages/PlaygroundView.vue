<template>
  <div class="flex h-[calc(100vh-56px)]">
    <LeftPanel />
    <div class="relative flex-1">
      <CanvasStage />
    </div>
    <RightPanel />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import LeftPanel from "@/components/LeftPanel.vue";
import RightPanel from "@/components/RightPanel.vue";
import CanvasStage from "@/components/CanvasStage.vue";
import { useLabStore } from "@/stores/lab";

const store = useLabStore();

onMounted(() => {
  if (store.bodies.length === 0) store.loadPreset("basic");
});
</script>

