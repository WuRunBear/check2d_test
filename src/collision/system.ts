import { System } from "check2d";

const SYSTEM_KEY = "__check2d_lab_system__";

export function getSystem() {
  const g = globalThis as unknown as Record<string, unknown>;

  if (!g[SYSTEM_KEY]) {
    g[SYSTEM_KEY] = new System();
  }

  return g[SYSTEM_KEY] as System;
}

