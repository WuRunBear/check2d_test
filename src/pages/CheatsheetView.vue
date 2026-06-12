<template>
  <div class="mx-auto w-full max-w-5xl px-6 py-8">
    <div class="flex items-end justify-between gap-6">
      <div>
        <div class="text-sm text-zinc-400">速查</div>
        <h1 class="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">check2d 常用 API 片段</h1>
        <div class="mt-2 text-sm text-zinc-400">优先覆盖实验台里用到的核心：创建、变换、检测、射线、可视化。</div>
      </div>
    </div>

    <div class="mt-8 grid gap-4">
      <CodeBlock title="安装" language="bash" code="npm i check2d" />

      <CodeBlock
        title="Node.js：初始化与创建"
        language="js"
        :code="`const { System, Circle } = require('check2d')\n\nconst system = new System()\n\nconst box = system.createBox({ x: 0, y: 0 }, 10, 10)\nconst circle = new Circle({ x: 5, y: 0 }, 5)\nsystem.insert(circle)`"
      />

      <CodeBlock
        title="变换：批量更新（updateNow=false）"
        language="js"
        :code="`const updateNow = false\n\nbox.setPosition(10, 5, updateNow)\nbox.setAngle(Math.PI / 4, updateNow)\nbox.setScale(2, 1, updateNow)\nbox.updateBody()`"
      />

      <CodeBlock
        title="检测：checkAll / checkOne"
        language="js"
        :code="`system.checkAll((result) => {\n  console.log(result.a, result.b, result.overlap)\n})\n\nsystem.checkOne(box, (result) => {\n  console.log(result)\n})`"
      />

      <CodeBlock
        title="碰撞点：getCollisionPoints"
        language="js"
        :code="`system.checkAll((result) => {\n  const points = system.getCollisionPoints(result.a, result.b)\n  console.log(points)\n})`"
      />

      <CodeBlock
        title="射线：raycast"
        language="js"
        :code="`const hit = system.raycast(\n  { x: 0, y: 0 },\n  { x: 0, y: -10 },\n  () => true\n)\n\nif (hit) {\n  console.log(hit.point, hit.body)\n}`"
      />

      <CodeBlock
        title="浏览器：ESM 直引"
        language="js"
        :code="`import { System } from 'https://esm.sh/check2d'\n\nconst system = new System()`"
      />

      <CodeBlock
        title="Canvas 可视化：draw / drawBVH"
        language="js"
        :code="`context.beginPath()\nsystem.draw(context)\ncontext.stroke()\n\ncontext.beginPath()\nsystem.drawBVH(context)\ncontext.stroke()`"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeBlock from "@/components/CodeBlock.vue";
</script>
