import { create } from "zustand";
import type { Body, System, Vector } from "check2d";
import { BodyType } from "check2d";
import { applyPreset } from "@/collision/presets";
import { getSystem } from "@/collision/system";
import type { LabBody, LabCollision, LabMode, LabRay } from "@/collision/labTypes";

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

type LabState = {
  system: System;
  bodies: LabBody[];
  selectedId: string | null;
  mode: LabMode;
  camera: Camera;
  flags: Flags;
  collisions: LabCollision[];
  ray: LabRay;
  frameMs: number;
  actions: {
    setMode: (mode: LabMode) => void;
    setCamera: (patch: Partial<Camera>) => void;
    setFlags: (patch: Partial<Flags>) => void;
    setSelected: (id: string | null) => void;
    clear: () => void;
    loadPreset: (presetId: Parameters<typeof applyPreset>[1]) => void;
    addBody: (type: BodyType) => void;
    removeSelected: () => void;
    setCollisions: (collisions: LabCollision[], frameMs: number) => void;
    setRay: (patch: Partial<LabRay>) => void;
    resetRay: () => void;
  };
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
  for (const b of bodies) {
    system.remove(b.body as Body);
  }
}

export const useLabStore = create<LabState>((set, get) => {
  const system = getSystem();

  return {
    system,
    bodies: [],
    selectedId: null,
    mode: "drag",
    camera: { x: 0, y: 0, zoom: 1 },
    flags: { showGrid: true, showBVH: true, showCollisionPoints: true },
    collisions: [],
    ray: { start: null, end: null, hit: null },
    frameMs: 0,
    actions: {
      setMode: (mode) => set({ mode }),
      setCamera: (patch) => set({ camera: { ...get().camera, ...patch } }),
      setFlags: (patch) => set({ flags: { ...get().flags, ...patch } }),
      setSelected: (id) => set({ selectedId: id }),
      clear: () => {
        const { bodies: existing, system: sys } = get();
        removeAllFromSystem(sys, existing);
        set({ bodies: [], selectedId: null, collisions: [], ray: { start: null, end: null, hit: null } });
      },
      loadPreset: (presetId) => {
        const { bodies: existing, system: sys } = get();
        removeAllFromSystem(sys, existing);
        const bodies = applyPreset(sys, presetId);
        set({ bodies, selectedId: bodies[0]?.id ?? null, collisions: [], ray: { start: null, end: null, hit: null } });
      },
      addBody: (type) => {
        const { system: sys, bodies } = get();
        const id = makeId();
        const name = `${getBodyName(type)} ${bodies.length + 1}`;
        const color = defaultColor(type);
        let body: Body;

        if (type === BodyType.Box) body = sys.createBox(v(-40, -20), 120, 70, withId(id));
        else if (type === BodyType.Circle) body = sys.createCircle(v(60, 10), 45, withId(id));
        else if (type === BodyType.Ellipse) body = sys.createEllipse(v(60, 10), 60, 35, 24, withId(id));
        else if (type === BodyType.Line) body = sys.createLine(v(-80, 60), v(80, 20), withId(id));
        else if (type === BodyType.Point) body = sys.createPoint(v(0, 0), withId(id));
        else {
          body = sys.createPolygon(v(0, 0), [v(-60, -40), v(80, -30), v(60, 50), v(-40, 40)], withId(id));
        }

        set({ bodies: [...bodies, { id, name, color, body }], selectedId: id });
      },
      removeSelected: () => {
        const { selectedId, bodies: existing, system: sys } = get();
        if (!selectedId) return;

        const next = existing.filter((b) => b.id !== selectedId);
        const removed = existing.find((b) => b.id === selectedId);
        if (removed) sys.remove(removed.body as Body);

        set({ bodies: next, selectedId: next[0]?.id ?? null, collisions: [], ray: { start: null, end: null, hit: null } });
      },
      setCollisions: (collisions, frameMs) => set({ collisions, frameMs }),
      setRay: (patch) => set({ ray: { ...get().ray, ...patch } }),
      resetRay: () => set({ ray: { start: null, end: null, hit: null } }),
    },
  };
});
