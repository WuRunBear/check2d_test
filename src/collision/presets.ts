import type { System, Vector } from "check2d";
import { deg2rad } from "check2d";
import type { LabBody } from "./labTypes";

type PresetId = "basic" | "rotation" | "polygons" | "stress-mini";

export type Preset = {
  id: PresetId;
  name: string;
};

export const PRESETS: Preset[] = [
  { id: "basic", name: "基础：盒子与圆" },
  { id: "rotation", name: "旋转：倾斜盒子" },
  { id: "polygons", name: "多边形：凹多边形" },
  { id: "stress-mini", name: "密集：小规模" },
];

function makeId() {
  const maybeCrypto = globalThis.crypto as unknown as { randomUUID?: () => string } | undefined;
  if (maybeCrypto?.randomUUID) return maybeCrypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function withId<T extends Record<string, unknown>>(id: string, extra?: T) {
  return { userData: { id, ...(extra ?? {}) } };
}

function v(x: number, y: number): Vector {
  return { x, y };
}

export function applyPreset(system: System, presetId: PresetId): LabBody[] {
  const bodies: LabBody[] = [];

  const add = (name: string, color: string, body: LabBody["body"], id: string) => {
    bodies.push({ id, name, color, body });
  };

  if (presetId === "basic") {
    const boxId = makeId();
    const circleId = makeId();

    const box = system.createBox(v(-120, 0), 140, 80, withId(boxId));
    const circle = system.createCircle(v(40, 0), 55, withId(circleId));

    add("Box A", "#22c55e", box, boxId);
    add("Circle B", "#f59e0b", circle, circleId);
  }

  if (presetId === "rotation") {
    const box1Id = makeId();
    const box2Id = makeId();

    const box1 = system.createBox(v(-90, -10), 140, 70, withId(box1Id));
    const box2 = system.createBox(v(80, 20), 140, 70, withId(box2Id));
    box2.setAngle(deg2rad(28), true);

    add("Box A", "#38bdf8", box1, box1Id);
    add("Box B", "#fb7185", box2, box2Id);
  }

  if (presetId === "polygons") {
    const polyId = makeId();
    const circleId = makeId();

    const points = [
      v(-90, -40),
      v(0, -80),
      v(90, -40),
      v(40, 0),
      v(90, 60),
      v(0, 40),
      v(-90, 60),
      v(-40, 0),
    ];

    const poly = system.createPolygon(v(-40, 0), points, withId(polyId));
    const circle = system.createCircle(v(130, 0), 48, withId(circleId));

    add("Polygon A", "#a78bfa", poly, polyId);
    add("Circle B", "#f97316", circle, circleId);
  }

  if (presetId === "stress-mini") {
    const colors = ["#22c55e", "#38bdf8", "#f59e0b", "#a78bfa", "#fb7185"];

    for (let i = 0; i < 18; i += 1) {
      const id = makeId();
      const x = -180 + (i % 6) * 70;
      const y = -120 + Math.floor(i / 6) * 80;
      const r = 16 + (i % 5) * 4;
      const circle = system.createCircle(v(x, y), r, withId(id));
      add(`C${i + 1}`, colors[i % colors.length]!, circle, id);
    }
  }

  return bodies;
}
