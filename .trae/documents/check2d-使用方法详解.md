# check2d 使用方法详解（面向任意项目可复用）

本文基于 check2d 官方 TypeDoc 文档与 README 的信息进行整理，并结合本仓库的实际使用方式，形成一份“可直接复制到任意项目”的用法手册。目标是让 AI/开发者在不依赖特定框架（Vue/React/Node/浏览器）的前提下，能够正确、稳定地使用 check2d 完成 2D 碰撞检测、射线检测与可视化调试。

## 1. check2d 是什么（你应该如何定位它）

- check2d 是一个 2D 碰撞检测库，核心思路是“宽相（BVH）+ 窄相（SAT 等）”。
- 它不负责完整的物理模拟（重力、摩擦、约束等），但提供了可选的自动分离能力（`separate`）用于把重叠物体推开。
- 典型用途：2D 游戏、编辑器、仿真可视化、交互式工具（拖拽/命中/拾取）。

## 2. 安装与导入（Node / 打包器 / 浏览器）

### 2.1 Node/打包器（推荐）

```bash
npm i check2d
# 或
pnpm add check2d
# 或
yarn add check2d
```

### 2.2 导入方式（ESM / CommonJS）

- ESM：

```ts
import { System, Circle } from "check2d";
```

- CommonJS：

```js
const { System, Circle } = require("check2d");
```

说明：
- check2d 同时提供 ESM、CommonJS 与 TypeScript 声明文件。你的项目用哪种模块系统，就按对应方式导入即可。

### 2.3 浏览器 ESM（适合 Demo/原型）

```js
import { System } from "https://esm.sh/check2d";
```

注意：
- 这种方式不走你项目的依赖锁定，生产项目一般仍建议通过 npm/pnpm/yarn 安装。

## 3. 核心模型（牢记这 6 个概念）

### 3.1 System：世界/碰撞树的容器

- 所有参与检测的物体必须属于某一个 `System`。
- `System` 内部维护 BVH（包围盒树）用于宽相筛选。
- 常见误区：在多个组件/模块里重复 `new System()`，导致“物体不在同一个世界里”，碰撞永远检测不到。

推荐做法：封装单例。
- 参考本仓库做法：[system.ts](file:///g:/wrbtest/check2d/src/collision/system.ts#L1-L13)

### 3.2 Body：可碰撞物体（Box/Circle/Polygon/...）

- Body 是各种形状的基类概念，不同形状有各自的参数（宽高、半径、点集等）。
- Body 的“变换”通常包括：位置、角度、缩放、偏移。
- 重要：变换更新与 BVH 同步有“即时更新”和“批量更新”两种路径（见第 6 节）。

### 3.3 Response：碰撞结果（回调参数）

碰撞检测 API（如 `checkAll`）会用 `Response` 承载结果，常见字段包括：
- `a / b`：碰撞双方
- `overlap`：穿透深度
- `overlapN`：穿透方向单位法线
- `overlapV`：穿透向量
- `aInB / bInA`：包含关系

### 3.4 BodyOptions：创建时的重要配置

创建 Body 时可传 `options`（`BodyOptions`），常用字段：
- `angle?: number`：弧度制角度
- `isStatic?: boolean`：静态物体（用于分离时保持不动）
- `isTrigger?: boolean`：触发器（碰撞会报告，但通常不用于分离）
- `padding?: number`：BVH padding，用于减少 reinserts/updates 的开销
- `group?: number`：碰撞过滤位掩码
- `userData?: any`：业务数据挂载（推荐挂 id/tag）

### 3.5 RaycastHit：射线命中结果

`raycast` 会返回：
- `point`：命中点坐标
- `body`：命中的物体

### 3.6 Canvas 调试绘制：draw / drawBVH

- `system.draw(ctx)`：绘制所有形状轮廓（通常作为调试用）
- `system.drawBVH(ctx)`：绘制 BVH 结构（更适合排查性能/宽相问题）
- 关键点：它们通常只负责“向 ctx 添加 path”，你需要自己 `beginPath()` 与 `stroke()`（见第 9 节）。

## 4. 最小可用示例（适用于任意项目）

### 4.1 快速开始：创建系统 + 创建形状 + 检测

```ts
import { System } from "check2d";

const system = new System();

const box = system.createBox({ x: 0, y: 0 }, 100, 60, { userData: { id: "box-1" } });
const circle = system.createCircle({ x: 50, y: 0 }, 30, { userData: { id: "circle-1" } });

system.checkAll((response) => {
  const aId = (response.a as any).userData?.id;
  const bId = (response.b as any).userData?.id;
  console.log("碰撞：", aId, bId, "overlap=", response.overlap);
});
```

### 4.2 “类构造 + insert”的方式（可选）

当你希望显式控制实例化逻辑，或使用自定义 Body 子类时，可用构造函数创建再 `insert`：

```ts
import { System, Circle } from "check2d";

const system = new System();

const c = new Circle({ x: 10, y: 10 }, 5, { userData: { id: "c-1" } });
system.insert(c);
```

## 5. 创建与销毁（create* / insert / remove）

### 5.1 推荐：使用 create* 创建（更省事）

常见创建方法（以官方文档为准）：
- `createBox(position, width, height, options?, Class?)`
- `createCircle(position, radius, options?, Class?)`
- `createEllipse(position, radiusX, radiusY?=radiusX, step?, options?, Class?)`
- `createPolygon(position, points, options?, Class?)`
- `createLine(start, end, options?, Class?)`
- `createPoint(position, options?, Class?)`

#### 5.1.1 create* 参数详解（建议 AI 在生成代码前对照官方 TypeDoc）

官方方法签名以 System 类文档为准：https://nenjack.github.io/check2d/classes/System.html  
当你升级 check2d 版本或使用不同分支时，参数顺序/可选项可能有变化，建议让 AI 先访问上述链接确认后再落代码。

通用规律（几乎所有 create* 方法一致）：
- `position/start/end`：坐标对象，形如 `{ x: number, y: number }`
- `options?: BodyOptions`：可选配置（见“3.4 BodyOptions”与官方链接：https://nenjack.github.io/check2d/interfaces/BodyOptions.html）
- `Class?`：可选，自定义 Body 子类/构造器。传入后 System 会用该类来创建实例（高级用法，不需要可不传）

##### createCircle

作用：创建圆形碰撞体并加入 System。

参数：
- `position`：圆心坐标 `{ x, y }`
- `radius`：圆半径（number）
- `options`（可选）：初始角度/静态/触发器/分组/业务数据等
- `Class`（可选）：自定义 Circle 类

##### createBox

作用：创建矩形（盒子）碰撞体并加入 System。

参数：
- `position`：矩形参考点 `{ x, y }`。参考点的意义会受 `options.isCentered`、`offset` 等影响，建议在工程里统一约定一种坐标语义，并以 TypeDoc 对应说明为准
- `width`：宽（number）
- `height`：高（number）
- `options`（可选）：同上
- `Class`（可选）：自定义 Box 类

##### createEllipse

作用：创建椭圆碰撞体并加入 System。

参数：
- `position`：椭圆参考点 `{ x, y }`
- `radiusX`：横向半径（number）
- `radiusY`（可选）：纵向半径（number），不传时通常与 `radiusX` 相同
- `step`（可选）：椭圆近似精度/分段数（影响碰撞精度与性能，具体含义以 TypeDoc 为准）
- `options` / `Class`（可选）：同上

##### createPolygon

作用：创建多边形碰撞体并加入 System。

参数：
- `position`：多边形参考点 `{ x, y }`
- `points`：顶点数组，通常形如 `Array<{ x: number, y: number }>`。点集一般是相对 `position` 的局部坐标（具体以 TypeDoc 为准）
- `options` / `Class`（可选）：同上

##### createLine

作用：创建线段碰撞体并加入 System（常用于射线辅助、边界、关卡线段等）。

参数：
- `start`：起点 `{ x, y }`
- `end`：终点 `{ x, y }`
- `options` / `Class`（可选）：同上

##### createPoint

作用：创建点碰撞体并加入 System（常用于“点与形状”的检测）。

参数：
- `position`：点坐标 `{ x, y }`
- `options` / `Class`（可选）：同上

#### 5.1.2 options（BodyOptions）工程建议（与参数解释强相关）

为了让 AI 在任意项目里稳定地把碰撞结果映射回业务对象，建议创建时至少提供：
- `userData.id`：稳定唯一 id（字符串）。本仓库大量依赖它串联 UI、碰撞列表、raycast 命中结果
- `group`：当你需要“分层/阵营”过滤时再设置，否则保持默认
- `isStatic/isTrigger`：当你使用 `separate()` 或想模拟“触发器区域”时设置

推荐策略：
- 统一在 `userData` 里挂一个稳定 id（字符串），用于 UI/日志/碰撞结果映射。
- 参考本仓库统一注入 id 的方式：[presets.ts](file:///g:/wrbtest/check2d/src/collision/presets.ts#L25-L27)、[lab.ts](file:///g:/wrbtest/check2d/src/stores/lab.ts#L26-L28)

### 5.2 删除物体：一定要从 System 移除

删除/清空时只改业务数组不够，必须 `system.remove(body)`，否则会产生：
- 幽灵碰撞（检测到已“删掉”的物体）
- 幽灵射线命中

参考本仓库做法：
- [lab.ts](file:///g:/wrbtest/check2d/src/stores/lab.ts#L81-L95)

## 6. 变换更新（最容易用错的部分）

### 6.1 updateNow 参数：即时更新 vs 批量更新

很多变换函数都带 `updateNow?: boolean`，常见形式：
- `setPosition(x, y, updateNow? = true)`
- `setAngle(angleRad, updateNow? = true)`
- `setScale(x, y?=x, updateNow? = true)`
- `setOffset(offset, updateNow? = true)`

含义：
- `updateNow=true`：每次 set 都立即同步 BVH/AABB（简单但可能更慢）
- `updateNow=false`：把更新延后，适合你一次要改多个属性的场景（性能更好）

### 6.2 批量更新必须补一次 updateBody()

当你使用了 `updateNow=false`，必须在最后调用：
- `body.updateBody()`，或
- `system.updateBody(body)`

否则常见症状：
- 看起来物体已经移动/旋转了，但碰撞检测仍然用旧 AABB，导致结果不对。

本仓库在速查页明确给了范式：
- [CheatsheetView.vue](file:///g:/wrbtest/check2d/src/pages/CheatsheetView.vue#L20-L25)

### 6.3 角度单位：弧度，不是角度

- `setAngle` 与 `BodyOptions.angle` 通常使用弧度。
- 如果你的业务是角度（0~360），请在外部做 deg→rad 转换。

## 7. 碰撞检测 API（按使用场景归类）

### 7.1 全量检测：checkAll

适合：物体数量不大或你确实需要所有碰撞对。

```ts
system.checkAll((response) => {
  // response.a / response.b / response.overlap ...
});
```

工程建议：
- `checkAll` 返回的碰撞对可能需要你做去重/排序/过滤再展示。
- 本仓库用 `aId|bId` 做 pairKey 去重，避免重复记录：
  - [CanvasStage.vue](file:///g:/wrbtest/check2d/src/components/CanvasStage.vue#L175-L185)

### 7.2 单体检测：checkOne

适合：玩家角色 vs 场景、鼠标拾取物体等“只关心一个 body”场景。

```ts
system.checkOne(playerBody, (response) => {
  // playerBody 与其他物体的碰撞结果
});
```

### 7.3 区域检测：checkArea

适合：视野范围内触发、AOE 等。

```ts
system.checkArea({ minX: 0, minY: 0, maxX: 100, maxY: 100 }, (response) => {});
```

### 7.4 两两检测：checkCollision

适合：明确只有两物体要算碰撞（例如 UI 拖拽时某一对测试）。

```ts
const ok = system.checkCollision(a, b);
```

## 8. 碰撞点、分离、触发器

### 8.1 获取碰撞点：getCollisionPoints

当你希望得到具体接触点（用于画点、做更细粒度效果），可以在碰撞回调里调用：

```ts
system.checkAll((response) => {
  const points = system.getCollisionPoints(response.a, response.b);
  console.log(points);
});
```

本仓库在渲染时可选绘制碰撞点：
- [CanvasStage.vue](file:///g:/wrbtest/check2d/src/components/CanvasStage.vue#L186-L191)

### 8.2 自动分离：separate / separateBody

适合：你只需要“避免重叠”的结果，不需要完整物理引擎。

```ts
system.separate((response) => {
  // 可用于统计、音效、触发等
});
```

关键规则（务必理解）：
- `isStatic=true` 的物体通常不被移动（更像墙、地面）。
- `isTrigger=true` 更像触发器：通常只报告，不参与实际分离行为（具体以库实现为准）。

## 9. 射线检测（raycast）

### 9.1 最常用形态：线段射线 + allow 过滤

```ts
const hit = system.raycast(
  { x: 0, y: 0 },
  { x: 0, y: -100 },
  (body) => true
);

if (hit) {
  console.log("命中点", hit.point, "命中物体", hit.body);
}
```

工程建议：
- 用 `allow(body)` 做过滤（例如只命中“可交互层”）。
- 射线命中结果建议映射到你自己的稳定 id（`body.userData.id`）。

本仓库“两个点击确定射线并显示命中点”的实现：
- [CanvasStage.vue](file:///g:/wrbtest/check2d/src/components/CanvasStage.vue#L241-L250)

## 10. 调试绘制（Canvas 2D）

### 10.1 draw / drawBVH 的正确调用方式

```ts
ctx.save();
ctx.clearRect(0, 0, canvas.width, canvas.height);

ctx.beginPath();
system.draw(ctx);
ctx.stroke();

ctx.beginPath();
system.drawBVH(ctx);
ctx.stroke();

ctx.restore();
```

注意事项：
- 必须 `beginPath()`，否则会把多帧路径“串起来”。
- 必须 `stroke()`（或 `fill()`），否则不会显示。
- 线宽建议随 zoom 做反比调整，缩放时观感更稳定。本仓库示例：
  - [CanvasStage.vue](file:///g:/wrbtest/check2d/src/components/CanvasStage.vue#L156-L169)

## 11. 碰撞过滤（group）实用建议

- `group` 一般是位掩码，用于决定哪些物体互相检测。
- 工程上建议：
  - 给每一类物体定义一个位（例如 `1<<16`、`1<<17`...）
  - 再通过组合位（或其它策略）实现层级/阵营过滤
- 避免把库内部的 `BodyGroup` 当作你自己的业务层过滤规则。

## 12. 性能与工程实践（让它在大场景也稳定）

### 12.1 优先使用批量更新

- 连续多次变换：`setXxx(..., false)` → 最后 `updateBody()` 一次。
- 这通常比每次都 `updateNow=true` 更省 BVH 更新成本。

### 12.2 合理使用 padding

- `padding` 可以减少 BVH reinserts，适合高频移动的小物体群（以库说明为准）。
- 经验上：小幅移动且频繁检测的物体，适当 padding 会更稳。

### 12.3 避免每帧 insert/remove

- 高频创建/销毁会让 BVH 频繁重建，成本很高。
- 更推荐：
  - 复用对象（对象池）
  - 暂停参与检测时改业务层状态并从 system remove，或用过滤条件绕开

### 12.4 System 单例与热更新（前端项目必备）

前端开发（Vue/React）在 HMR 下会频繁重新执行模块代码：
- 如果你在每个组件里 new System，会出现多个世界并且状态难以追踪。
- 本仓库用 `globalThis` 缓存单例，是一个很通用的工程实践：
  - [system.ts](file:///g:/wrbtest/check2d/src/collision/system.ts#L5-L13)

## 13. 常见故障排查清单（从现象到原因）

### 13.1 “看起来重叠了，但检测不到碰撞”

优先检查：
- 是否在同一个 `System` 里（是否重复 `new System()`）
- 是否对变换做了 `updateNow=false` 但忘记 `updateBody()`

### 13.2 “碰撞结果偶尔重复/列表里有重复对”

建议：
- 对 `checkAll` 的结果自行去重（使用稳定 id 构造 pairKey）。
- 参考本仓库的去重方式：
  - [CanvasStage.vue](file:///g:/wrbtest/check2d/src/components/CanvasStage.vue#L175-L185)

### 13.3 “raycast 总是打不到/打到不该打的”

优先检查：
- 是否把物体插入 system（构造后忘记 `insert`）
- `allow(body)` 过滤逻辑是否写反
- 物体变换后是否已同步 BVH（同 13.1）

### 13.4 “draw/drawBVH 不显示”

优先检查：
- 是否调用了 `ctx.beginPath()` 与 `ctx.stroke()`
- 是否画布缩放/坐标系变换导致绘制在视野外

## 14. 可直接复用的工程模板（建议 AI 按此生成代码）

### 14.1 系统封装模板（任意框架通用）

```ts
import { System } from "check2d";

const KEY = "__check2d_system__";

export function getSystem(): System {
  const g = globalThis as any;
  if (!g[KEY]) g[KEY] = new System();
  return g[KEY] as System;
}
```

### 14.2 “稳定 id + userData”模板

```ts
type UserData = { id: string; tag?: string };

export function withId(id: string) {
  return { userData: { id } satisfies UserData };
}
```

### 14.3 每帧检测与可视化模板（伪代码）

```ts
function tick() {
  const system = getSystem();

  // 1) 更新你的业务变换（必要时 updateBody）
  // 2) 进行碰撞检测
  const collisions: Array<{ a: any; b: any; overlap: number }> = [];
  system.checkAll((res) => {
    collisions.push({ a: res.a, b: res.b, overlap: res.overlap });
  });

  // 3) 需要调试时绘制
  // ctx.beginPath(); system.draw(ctx); ctx.stroke();
  // ctx.beginPath(); system.drawBVH(ctx); ctx.stroke();

  requestAnimationFrame(tick);
}
```

## 15. 参考链接（官方）

- 官方 TypeDoc 首页：https://nenjack.github.io/check2d/
- System 类文档：https://nenjack.github.io/check2d/classes/System.html
- BodyOptions 接口：https://nenjack.github.io/check2d/interfaces/BodyOptions.html
- RaycastHit 接口：https://nenjack.github.io/check2d/interfaces/RaycastHit.html
- CollisionCallback 类型：https://nenjack.github.io/check2d/types/CollisionCallback.html

### 15.1 让 AI “先学文档再写代码”的提示词（可复制）

当你希望 AI 在任意项目里写 check2d 代码且不出错，可以把下面这段作为前置要求：

1. 先访问并阅读官方 TypeDoc：
   - https://nenjack.github.io/check2d/classes/System.html
   - https://nenjack.github.io/check2d/interfaces/BodyOptions.html
2. 生成代码前，先确认目标版本的 `createCircle/createBox/createPolygon/createEllipse/createLine/createPoint` 的参数顺序与可选参数含义。
3. 生成代码时，统一在 `BodyOptions.userData` 写入稳定 id（例如 `userData: { id: "xxx" }`），后续碰撞/射线命中都用该 id 做业务映射。
