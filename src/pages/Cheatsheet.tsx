import { Copy } from "lucide-react";
import { cn } from "@/lib/utils";

type CodeBlockProps = {
  title: string;
  code: string;
  language?: string;
};

function CodeBlock({ title, code, language }: CodeBlockProps) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/40">
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div className="text-sm font-medium text-zinc-100">{title}</div>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(code)}
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/30 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
        >
          <Copy className="h-4 w-4" />
          复制
        </button>
      </div>
      <pre className="overflow-auto p-4 text-xs leading-5 text-zinc-200">
        <code className={cn(language ? `language-${language}` : "")}>{code}</code>
      </pre>
    </div>
  );
}

export default function Cheatsheet() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-8">
      <div className="flex items-end justify-between gap-6">
        <div>
          <div className="text-sm text-zinc-400">速查</div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">check2d 常用 API 片段</h1>
          <div className="mt-2 text-sm text-zinc-400">优先覆盖实验台里用到的核心：创建、变换、检测、射线、可视化。</div>
        </div>
      </div>

      <div className="mt-8 grid gap-4">
        <CodeBlock
          title="安装"
          language="bash"
          code={`npm i check2d`}
        />

        <CodeBlock
          title="Node.js：初始化与创建"
          language="js"
          code={`const { System, Circle } = require('check2d')

const system = new System()

const box = system.createBox({ x: 0, y: 0 }, 10, 10)
const circle = new Circle({ x: 5, y: 0 }, 5)
system.insert(circle)`}
        />

        <CodeBlock
          title="变换：批量更新（updateNow=false）"
          language="js"
          code={`const updateNow = false

box.setPosition(10, 5, updateNow)
box.setAngle(Math.PI / 4, updateNow)
box.setScale(2, 1, updateNow)
box.updateBody()`}
        />

        <CodeBlock
          title="检测：checkAll / checkOne"
          language="js"
          code={`system.checkAll((result) => {
  console.log(result.a, result.b, result.overlap)
})

system.checkOne(box, (result) => {
  console.log(result)
})`}
        />

        <CodeBlock
          title="碰撞点：getCollisionPoints"
          language="js"
          code={`system.checkAll((result) => {
  const points = system.getCollisionPoints(result.a, result.b)
  console.log(points)
})`}
        />

        <CodeBlock
          title="射线：raycast"
          language="js"
          code={`const hit = system.raycast(
  { x: 0, y: 0 },
  { x: 0, y: -10 },
  () => true
)

if (hit) {
  console.log(hit.point, hit.body)
}`}
        />

        <CodeBlock
          title="浏览器：ESM 直引"
          language="js"
          code={`import { System } from 'https://esm.sh/check2d'

const system = new System()`}
        />

        <CodeBlock
          title="Canvas 可视化：draw / drawBVH"
          language="js"
          code={`context.beginPath()
system.draw(context)
context.stroke()

context.beginPath()
system.drawBVH(context)
context.stroke()`}
        />
      </div>
    </div>
  );
}

