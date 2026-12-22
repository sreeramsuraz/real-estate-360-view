// Single geometry definition for the 3D cutaway and the overhead fallback.
// Plan coordinates use metres. Height is measured up from the finished floor.
import { getPlan, type ApartmentPlan } from "./floorPlans";

export type Part = [
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  base: number,
  color: string,
  finish?: "soft" | "round" | "oval" | "glass" | "timber" | "floor" | "glow",
  yaw?: number,
  tilt?: number,
];

export function layout(large: boolean): {
  parts: Part[];
  labels: [number, number, string, string][];
  w: number;
  plan: ApartmentPlan;
} {
  const plan = getPlan(large);
  const w = plan.width;
  const parts: Part[] = [];
  const box = (
    x: number,
    z: number,
    bw: number,
    bd: number,
    h: number,
    c: string,
    b = 0,
    finish?: Part[7],
    yaw = 0,
    tilt = 0,
  ) => parts.push([x, z, bw, bd, h, b, c, finish, yaw, tilt]);

  const wood = "#875e42",
    ivory = "#f7f2e8",
    teal = "#405956",
    stone = "#ada697",
    dark = "#304148",
    brass = "#bf9455",
    walnut = "#583927";

  // Structural slab & floor surface
  box(0, 0, w, plan.depth, 0.3, "#ded4c4", -0.31);
  box(0, 0, w, plan.depth, 0.018, "#e1d4c1", 0, "floor");

  // External & internal walls (1.65m cutaway height + 0.04m dark cap)
  for (const [x1, z1, x2, z2] of [...plan.extWalls, ...plan.intWalls]) {
    const a = x2 - x1;
    const b = z2 - z1;
    if (a <= 0 || b <= 0) continue;
    box(x1, z1, a, b, 1.65, "#eeeae2");
    box(x1 - 0.003, z1 - 0.003, a + 0.006, b + 0.006, 0.04, "#211f20", 1.65);
  }

  // Balcony glass balustrade
  const [bx1, bz1, bx2, bz2] = plan.balconyRail;
  box(bx1, bz1, bx2 - bx1, bz2, 0.95, "#7fabb3", 0, "glass");
  box(bx1, bz1, bx2 - bx1, bz2, 0.05, dark, 0.95);

  // Windows, ventilators, louvers & sliding glass doors
  for (const win of plan.windows) {
    const ww = win.x2 - win.x1;
    const wd = win.z2 - win.z1;
    if (win.type === "sliding") {
      // Leave center sliding panel open for walkthrough access to Balcony
      const side = ww * 0.34;
      box(win.x1, win.z1, side, wd, 1.5, "#87a8ab", 0, "glass");
      box(win.x2 - side, win.z1, side, wd, 1.5, "#87a8ab", 0, "glass");
      for (const px of [win.x1, win.x1 + side, win.x2 - side, win.x2]) {
        box(px - 0.02, win.z1 - 0.01, 0.04, wd + 0.02, 1.52, dark);
      }
    } else if (win.type === "vent" || win.type === "louver") {
      box(win.x1, win.z1, ww, wd, 1.1, "#eeeae2");
      box(win.x1 + (win.orient === "V" ? 0.04 : 0), win.z1 + (win.orient === "H" ? 0.04 : 0),
        win.orient === "V" ? ww - 0.08 : ww, win.orient === "H" ? wd - 0.08 : wd, 0.45, "#95c4cc", 1.1, "glass");
      box(win.x1, win.z1, ww, wd, 0.04, dark, 1.58);
    } else {
      box(win.x1, win.z1, ww, wd, 0.52, "#eeeae2");
      box(win.x1 + (win.orient === "V" ? 0.05 : 0), win.z1 + (win.orient === "H" ? 0.05 : 0),
        win.orient === "V" ? ww - 0.1 : ww, win.orient === "H" ? wd - 0.1 : wd, 1.08, "#95c4cc", 0.52, "glass");
      box(win.x1, win.z1, ww, wd, 0.04, dark, 1.62);
    }
  }

  // Doors with walnut jambs and partially open leaves
  for (const d of plan.doors) {
    const horiz = d.dir === "up-right" || d.dir === "down-right";
    if (horiz) {
      box(d.hx, d.hz - d.thick / 2, 0.055, d.thick, 1.64, walnut);
      box(d.hx + d.w - 0.055, d.hz - d.thick / 2, 0.055, d.thick, 1.64, walnut);
      const l = d.w - 0.11;
      const sign = d.dir === "up-right" ? -1 : 1;
      box(d.hx + 0.055 - l * 0.12, d.hz + sign * l * 0.36 - 0.024, l, 0.048, 1.47, "#694633", 0.018, "timber", -sign * 0.81);
    } else {
      box(d.hx - d.thick / 2, d.hz, d.thick, 0.055, 1.64, walnut);
      box(d.hx - d.thick / 2, d.hz + d.w - 0.055, d.thick, 0.055, 1.64, walnut);
      const l = d.w - 0.11;
      const sign = d.dir === "left-down" ? -1 : 1;
      box(d.hx + sign * l * 0.36 - 0.024, d.hz + 0.055 - l * 0.12, 0.048, l, 1.47, "#694633", 0.018, "timber", sign * 0.81);
    }
  }

  // Furniture & Fixtures from central config
  for (const f of plan.furniture) {
    switch (f.type) {
      case "bed": {
        const accent = f.head === "right" ? "#455064" : "#395455";
        box(f.x, f.z, f.w, f.d, 0.34, walnut, 0, "soft");
        box(f.x + 0.02, f.z + 0.02, f.w - 0.04, f.d - 0.04, 0.22, ivory, 0.32, "soft");
        // Headboard, pillows, duvet, and accent throw
        if (f.head === "left") {
          box(f.x, f.z, 0.14, f.d, 1.04, "#6d5e51", 0, "soft");
          box(f.x + 0.16, f.z + 0.12, 0.48, f.d * 0.42, 0.18, "#fffdf7", 0.54, "soft");
          box(f.x + 0.16, f.z + f.d * 0.52, 0.48, f.d * 0.42, 0.18, "#fffdf7", 0.54, "soft");
          box(f.x + 0.72, f.z + 0.03, f.w - 0.75, f.d - 0.06, 0.14, "#e7ded2", 0.51, "soft");
          box(f.x + f.w - 0.62, f.z + 0.01, 0.54, f.d - 0.02, 0.1, accent, 0.61, "soft");
        } else {
          box(f.x + f.w - 0.14, f.z, 0.14, f.d, 1.04, "#6d5e51", 0, "soft");
          box(f.x + f.w - 0.64, f.z + 0.12, 0.48, f.d * 0.42, 0.18, "#fffdf7", 0.54, "soft");
          box(f.x + f.w - 0.64, f.z + f.d * 0.52, 0.48, f.d * 0.42, 0.18, "#fffdf7", 0.54, "soft");
          box(f.x + 0.03, f.z + 0.03, f.w - 0.75, f.d - 0.06, 0.14, "#e7ded2", 0.51, "soft");
          box(f.x + 0.08, f.z + 0.01, 0.54, f.d - 0.02, 0.1, accent, 0.61, "soft");
        }
        break;
      }
      case "table":
        box(f.x, f.z, f.w, f.d, 0.5, wood, 0.02, "timber");
        box(f.x + f.w * 0.28, f.z + f.d * 0.28, f.w * 0.44, f.d * 0.44, 0.26, "#ffe3aa", 0.54, "glow");
        break;
      case "wardrobe":
        box(f.x, f.z, f.w, f.d, 1.38, "#765642", 0.02, "timber");
        break;
      case "desk":
        box(f.x, f.z, f.w, f.d, 0.74, wood, 0.02, "timber");
        break;
      case "shower":
        box(f.x, f.z, f.w, f.d, 0.05, "#dbe2df", 0.035);
        box(f.x + f.w - 0.04, f.z, 0.04, f.d, 0.9, "#83a3ac", 0.06, "glass");
        box(f.x + f.w / 2 - 0.06, f.z + f.d / 2 - 0.06, 0.12, 0.12, 0.02, dark, 0.09, "round");
        break;
      case "wc":
        box(f.x, f.z, f.w, f.d, 0.44, ivory, 0, "soft");
        break;
      case "basin":
        box(f.x, f.z, f.w, f.d, 0.72, wood, 0, "timber");
        box(f.x + 0.04, f.z + 0.04, f.w - 0.08, f.d - 0.08, 0.12, ivory, 0.72, "oval");
        break;
      case "sofa":
        box(f.x, f.z, f.w, f.d, 0.36, "#ddd2be", 0.06, "soft");
        if (f.orient === "right") {
          box(f.x, f.z, 0.22, f.d, 0.78, "#aa9d8e", 0.06, "soft");
          box(f.x + 0.24, f.z + 0.18, 0.28, 0.34, 0.3, teal, 0.42, "soft", 0.25);
        } else if (f.orient === "left") {
          box(f.x + f.w - 0.22, f.z, 0.22, f.d, 0.78, "#aa9d8e", 0.06, "soft");
          box(f.x + f.w - 0.52, f.z + f.d - 0.52, 0.28, 0.34, 0.3, teal, 0.42, "soft", -0.25);
        } else {
          box(f.x, f.z, f.w, 0.22, 0.78, "#aa9d8e", 0.06, "soft");
          box(f.x + 0.18, f.z + 0.24, 0.34, 0.28, 0.3, teal, 0.42, "soft", 0.2);
        }
        break;
      case "armchair":
      case "chair":
        box(f.x, f.z, f.w, f.d, 0.44, stone, 0.04, "soft");
        break;
      case "coffee-table":
        box(f.x + 0.06, f.z + 0.06, f.w - 0.12, f.d - 0.12, 0.36, walnut);
        box(f.x, f.z, f.w, f.d, 0.05, ivory, 0.36, "soft");
        break;
      case "round-table":
        box(f.x, f.z, f.w, f.d, 0.45, ivory, 0.02, "round");
        break;
      case "plant":
        box(f.x, f.z, f.w, f.d, 0.38, "#aa8767", 0.02, "round");
        box(f.x + 0.06, f.z + 0.06, f.w - 0.12, f.d - 0.12, 0.45, "#4d6d36", 0.38, "oval");
        break;
      case "tv-unit": {
        box(f.x, f.z, f.w, f.d, 0.44, wood, 0, "timber");
        const screenX = f.x < 6 ? f.x + 0.02 : f.x + f.w - 0.08;
        box(screenX, f.z + 0.1, 0.06, f.d - 0.2, 0.85, "#181b1d", 0.52);
        break;
      }
      case "dining-table":
        box(f.x, f.z, f.w, f.d, 0.08, wood, 0.72, "timber");
        box(f.x + 0.1, f.z + 0.1, 0.08, 0.08, 0.72, walnut);
        box(f.x + f.w - 0.18, f.z + 0.1, 0.08, 0.08, 0.72, walnut);
        box(f.x + 0.1, f.z + f.d - 0.18, 0.08, 0.08, 0.72, walnut);
        box(f.x + f.w - 0.18, f.z + f.d - 0.18, 0.08, 0.08, 0.72, walnut);
        // Brass centrepiece and ceramic plates
        box(f.x + f.w / 2 - 0.11, f.z + f.d / 2 - 0.11, 0.22, 0.22, 0.22, brass, 0.8, "oval");
        for (let i = 0; i < 3; i++) {
          const px = f.x + 0.24 + (i * (f.w - 0.48)) / 2;
          box(px - 0.12, f.z + 0.08, 0.24, 0.24, 0.02, ivory, 0.8, "round");
          box(px - 0.12, f.z + f.d - 0.32, 0.24, 0.24, 0.02, ivory, 0.8, "round");
        }
        break;
      case "dining-chair":
        box(f.x, f.z, f.w, f.d, 0.46, teal, 0.04, "soft");
        break;
      case "console":
      case "bench":
        box(f.x, f.z, f.w, f.d, 0.55, wood, 0.02, "timber");
        break;
      case "counter":
        box(f.x, f.z, f.w, f.d, 0.86, wood);
        box(f.x, f.z, f.w, f.d, 0.06, ivory, 0.86);
        break;
      case "hob": {
        box(f.x, f.z, f.w, f.d, 0.04, dark, 0.92);
        for (const bx of [0.28, 0.72])
          for (const bz of [0.28, 0.72])
            box(f.x + f.w * bx - 0.07, f.z + f.d * bz - 0.07, 0.14, 0.14, 0.02, "#667072", 0.96, "round");
        break;
      }
      case "sink":
        box(f.x, f.z, f.w, f.d, 0.04, stone, 0.92);
        box(f.x + f.w / 2 - 0.025, f.z + f.d / 2 - 0.025, 0.05, 0.05, 0.3, brass, 0.94, "round");
        break;
      case "fridge":
        box(f.x, f.z, f.w, f.d, 1.5, stone, 0.02);
        break;
      case "washer":
        box(f.x, f.z, f.w, f.d, 0.85, ivory, 0.02, "soft");
        break;
    }
  }

  const labels: [number, number, string, string][] = plan.rooms
    .filter((r) => r.zone !== "Service Shaft")
    .map((r) => [r.labelPos[0], r.labelPos[1], r.name, r.id]);

  return { parts, labels, w, plan };
}
