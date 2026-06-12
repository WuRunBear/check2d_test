<template>
  <div class="rounded-2xl border border-zinc-800 bg-zinc-950/40">
    <div class="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
      <div class="text-sm font-medium text-zinc-100">{{ title }}</div>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        @click="copy"
      >
        <Copy class="h-4 w-4" />
        复制
      </button>
    </div>
    <pre class="overflow-auto p-4 text-xs leading-5 text-zinc-200">
      <code :class="language ? `language-${language}` : ''">{{ code }}</code>
    </pre>
  </div>
</template>

<script setup lang="ts">
import { Copy } from "lucide-vue-next";

type Props = {
  title: string;
  code: string;
  language?: string;
};

const props = defineProps<Props>();

function copy() {
  navigator.clipboard.writeText(props.code);
}
</script>

