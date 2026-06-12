<template>
  <div class="h-screen bg-zinc-950 text-zinc-100">
    <TopNav />
    <RouterView />
  </div>
</template>

<script setup lang="ts">
import { RouterView } from "vue-router";
import TopNav from "@/components/TopNav.vue";
</script>

