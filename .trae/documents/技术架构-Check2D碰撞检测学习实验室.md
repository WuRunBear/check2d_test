## 1. 架构设计

```mermaid
flowchart TB
  U["用户"] --> B["浏览器（React 应用）"]
  B --> R["渲染层（Canvas 2D）"]
  B --> S["状态层（Zustand）"]
  B --> C["碰撞层（check2d System）"]
  C --> R
```

说明：
- 纯前端架构，无后端服务
- 核心在于：状态（形状列表/选中/模式）驱动渲染，同时将变换同步到 check2d，并在每一帧执行检测与可视化

## 2. 技术说明
- 前端：React@18 + TypeScript + Vite
- 样式：tailwindcss@3
- 状态管理：zustand
- 碰撞检测：check2d（npm 包）
- 渲染：Canvas 2D（直接绘制 + 复用 check2d 的 draw/drawBVH）

## 3. 路由定义
| 路由 | 用途 |
|---|---|
| / | 实验台（画布交互与碰撞可视化） |
| /cheatsheet | 速查（API 片段与示例） |

## 4. API 定义
无后端 API。

## 5. 数据模型
无持久化数据模型，运行态数据全部在浏览器内存中。

