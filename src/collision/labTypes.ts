import type { Body, Vector } from "check2d";

export type LabBody = {
  id: string;
  name: string;
  color: string;
  body: Body;
};

export type LabCollision = {
  id: string;
  aId: string;
  bId: string;
  overlap: number;
  points: Vector[];
};

export type LabRay = {
  start: Vector | null;
  end: Vector | null;
  hit: {
    point: Vector;
    bodyId: string | null;
  } | null;
};

export type LabMode = "drag" | "ray";
