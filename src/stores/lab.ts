import { defineStore } from "pinia";
import type { Body, System, Vector } from "check2d";
import { BodyType } from "check2d";
import type { LabBody, LabCollision, LabMode, LabRay } from "@/collision/labTypes";
import { applyPreset } from "@/collision/presets";
import { getSystem } from "@/collision/system";

type Camera = {
  x: number;
  y: number;
  zoom: number;
};

type Flags = {
  showGrid: boolean;
  showBVH: boolean;
  showCollisionPoints: boolean;
};

function makeId() {
  const maybeCrypto = globalThis.crypto as unknown as { randomUUID?: () => string } | undefined;
  if (maybeCrypto?.randomUUID) return maybeCrypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function withId(id: string) {
  return { userData: { id } };
}

function getBodyName(type: BodyType) {
  if (type === BodyType.Box) return "Box";
  if (type === BodyType.Circle) return "Circle";
  if (type === BodyType.Ellipse) return "Ellipse";
  if (type === BodyType.Polygon) return "Polygon";
  if (type === BodyType.Line) return "Line";
  return "Point";
}

function defaultColor(type: BodyType) {
  if (type === BodyType.Box) return "#38bdf8";
  if (type === BodyType.Circle) return "#22c55e";
  if (type === BodyType.Ellipse) return "#a78bfa";
  if (type === BodyType.Polygon) return "#f59e0b";
  if (type === BodyType.Line) return "#fb7185";
  return "#e2e8f0";
}

function v(x: number, y: number): Vector {
  return { x, y };
}

function removeAllFromSystem(system: System, bodies: LabBody[]) {
  for (const b of bodies) system.remove(b.body as Body);
}

export const useLabStore = defineStore("lab", {
  state: () => ({
    system: getSystem() as System,
    bodies: [] as LabBody[],
    selectedId: null as string | null,
    mode: "drag" as LabMode,
    camera: { x: 0, y: 0, zoom: 1 } as Camera,
    flags: { showGrid: true, showBVH: true, showCollisionPoints: true } as Flags,
    collisions: [] as LabCollision[],
    ray: { start: null, end: null, hit: null } as LabRay,
    frameMs: 0,
  }),
  actions: {
    setMode(mode: LabMode) {
      this.mode = mode;
    },
    setCamera(patch: Partial<Camera>) {
      this.camera = { ...this.camera, ...patch };
    },
    setFlags(patch: Partial<Flags>) {
      this.flags = { ...this.flags, ...patch };
    },
    setSelected(id: string | null) {
      this.selectedId = id;
    },
    clear() {
      removeAllFromSystem(this.system, this.bodies);
      this.bodies = [];
      this.selectedId = null;
      this.collisions = [];
      this.ray = { start: null, end: null, hit: null };
    },
    loadPreset(presetId: Parameters<typeof applyPreset>[1]) {
      removeAllFromSystem(this.system, this.bodies);
      const bodies = applyPreset(this.system, presetId);
      this.bodies = bodies;
      this.selectedId = bodies[0]?.id ?? null;
      this.collisions = [];
      this.ray = { start: null, end: null, hit: null };
    },
    addBody(type: BodyType) {
      const id = makeId();
      const name = `${getBodyName(type)} ${this.bodies.length + 1}`;
      const color = defaultColor(type);
      let body: Body;

      if (type === BodyType.Box) body = this.system.createBox(v(-40, -20), 120, 70, withId(id)) as Body;
      else if (type === BodyType.Circle) body = this.system.createCircle(v(60, 10), 45, withId(id)) as Body;
      else if (type === BodyType.Ellipse) body = this.system.createEllipse(v(60, 10), 60, 35, 24, withId(id)) as Body;
      else if (type === BodyType.Line) body = this.system.createLine(v(-80, 60), v(80, 20), withId(id)) as Body;
      else if (type === BodyType.Point) body = this.system.createPoint(v(0, 0), withId(id)) as Body;
      else {
        body = this.system.createPolygon(v(0, 0), [v(-60, -40), v(80, -30), v(60, 50), v(-40, 40)], withId(id)) as Body;
      }

      this.bodies = [...this.bodies, { id, name, color, body }];
      this.selectedId = id;
    },
    removeSelected() {
      if (!this.selectedId) return;
      const removed = this.bodies.find((b) => b.id === this.selectedId) ?? null;
      this.bodies = this.bodies.filter((b) => b.id !== this.selectedId);
      if (removed) this.system.remove(removed.body as Body);
      this.selectedId = this.bodies[0]?.id ?? null;
      this.collisions = [];
      this.ray = { start: null, end: null, hit: null };
    },
    setCollisions(collisions: LabCollision[], frameMs: number) {
      this.collisions = collisions;
      this.frameMs = frameMs;
    },
    setRay(patch: Partial<LabRay>) {
      this.ray = { ...this.ray, ...patch };
    },
    resetRay() {
      this.ray = { start: null, end: null, hit: null };
    },
  },
});

