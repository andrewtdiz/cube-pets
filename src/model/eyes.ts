import { Vector2, Vector3 } from "three";
import { arc, at, extrude, intersect, Part, poly, revolve, scaleAxes, shade } from "clay/modeling";
import { bodyFront } from "./body";
import { ball, Critter, finely, p3 } from "./critter";
import { EYES, LINER } from "./painted";

const SIDES = [1, -1];

type Spot = { side: number; x: number; z: number };

/** Smooth lens or eyeball for the shader to paint. Its outline is the edge of the eye. */
function round(x: number, y: number, z: number): Part {
    return finely(x > 0.24 ? 64 : 44, () => shade(scaleAxes(revolve("lens", poly([arc(new Vector2(0, 0), 0.5, -90, 90)])), new Vector3(x, y, z)), 80));
}

/** Lens with pointed corners. */
function almond(w: number, h: number, thick: number): Part {
    const r = (w * w + h * h) / (4 * h);
    const off = r - h / 2;
    const deep = thick / Math.sqrt(1 - (off * off) / (r * r));
    return finely(60, () => {
        const half = (): Part => shade(scaleAxes(revolve("lens", poly([arc(new Vector2(0, 0), 0.5, -90, 90)])), new Vector3(2 * r, 2 * r, deep)), 80);
        return intersect(at(half(), { y: -off }), at(half(), { y: off }));
    });
}

/** Lashes for the open eye, plus matching ones for its closed and smiling shapes. */
function lashes(c: Critter, eye: Spot, w: number, h: number, count: number, kw: number, kh: number): void {
    const s = eye.side;
    const flick = (joint: string, x: number, z: number, dx: number, dz: number): void => {
        const at3 = (k: number, up: number): number[] => {
            const px = eye.x + s * (x + dx * k);
            const pz = eye.z + z + dz * k + up;
            return [px, c.front(px, pz) - 0.012, pz];
        };
        c.cord(joint, c.line, p3(at3(0, 0), at3(0.55, -0.004), at3(1, 0.012)), 0.026, 0.012);
    };
    for (let i = 0; i < count; i++) {
        const a = ((18 + i * 25) * Math.PI) / 180;
        flick("eyes", (Math.cos(a) * w) / 2, (Math.sin(a) * h) / 2, Math.cos(a) * 0.075 + 0.012, Math.sin(a) * 0.06 + 0.012);
    }
    for (const [u, v] of [[0.95, -0.002], [0.5, -0.048]]) flick("shut", u * 0.1 * kw, v * kh, 0.045 * u + 0.01, -0.045);
    for (const [dx, dz] of [[0.055, 0.012], [0.04, 0.045]]) flick("happy", 0.1 * kw - (dz > 0.03 ? 0.03 : 0), dz > 0.03 ? 0.0 : -0.035 * kh, dx, dz);
}

/** Give a pet the eyes listed for it: the open pair, and the closed, smiling and scrunched-up faces that swap in for them. */
export function eyes(c: Critter): void {
    const look = EYES.get(c.sculpt.name);
    if (look === undefined) throw new Error(`${c.sculpt.name} has no eyes in painted.ts`);
    const { x, z, w, h, dome, fur, brow } = look;
    const tilt = look.tilt ?? 0;
    const middle = dome === undefined ? 0 : dome.y ?? bodyFront(x, z) + dome.deep * 0.25;
    if (dome !== undefined) for (const side of SIDES) c.bulge(dome.skin, side * x, middle, z, w, dome.deep, h);
    const y = c.front(x, z);
    for (const joint of ["eyes", "shut", "happy", "wince"]) c.sculpt.joint(joint, "body", 0, y, z);

    for (const side of SIDES) {
        const ex = side * x;
        // Each eye's points are measured from its own middle, and pushed 4 m to its side to tell them apart.
        const flat = (p: Vector3): Vector2 => new Vector2(p.x - ex + side * 4, p.z - z);
        const grow = 2 * (look.liner ?? LINER);
        if (fur !== undefined) c.dot("body", fur.color, ex, z + (fur.dz ?? 0), fur.w, fur.h, 0.024, "matte", -0.003, side * tilt);
        if (dome !== undefined) {
            // Unwrap the eyeball from its front pole, so nothing is painted twice on the back.
            c.sculpt.lens("eyes", at(round(w + 0.02, dome.deep * 2 + 0.02, h + 0.02), { x: ex, y: middle, z }), (p: Vector3): Vector2 => {
                const across = Math.hypot((p.x - ex) / (w + 0.02), (p.z - z) / (h + 0.02)) * 2;
                const stretch = p.y > middle ? (2 - across) / Math.max(across, 0.001) : 1;
                return new Vector2((p.x - ex) * stretch + side * 4, (p.z - z) * stretch);
            });
        } else if (look.shape === "gem") {
            const k = 1 + grow / w;
            const outline = [[0, 0.5], [0.42, 0.2], [0.42, -0.2], [0, -0.5], [-0.42, -0.2], [-0.42, 0.2]].map((p: number[]): Vector2 => new Vector2(p[0] * w * k, p[1] * h * k));
            c.sculpt.lens("eyes", extrude("gem", poly(outline), 0.045, { taper: 20, on: c.face(ex, z, -0.012, 0.5) }), flat);
        } else {
            const build = look.shape === "almond" ? almond : round;
            const thick = look.plump ?? 0.06;
            c.sculpt.lens("eyes", at(build(w + grow, h + grow, thick), { on: c.face(ex, z, 0.01, 0.5), rz: side * tilt }), flat);
        }
        if (brow !== undefined) {
            c.add("body", brow.color, at(ball(brow.w, brow.h, brow.thick ?? 0.05), { on: c.face(side * (x + (brow.dx ?? 0)), z + brow.dz, 0.002, 0.3), rz: side * brow.tilt }));
        }

        const kw = Math.max(0.78, w / 0.262);
        const kh = Math.max(0.78, h / 0.318);
        const cw = 0.1 * kw;
        const lift = fur === undefined ? 0.008 : 0.014;
        if (look.lashes !== undefined) lashes(c, { side, x: ex, z }, w + grow, h + grow, look.lashes, kw, kh);
        c.stroke("shut", c.line, [[ex - cw, z], [ex - cw * 0.55, z - 0.045 * kh], [ex, z - 0.06 * kh], [ex + cw * 0.55, z - 0.045 * kh], [ex + cw, z]], 0.026, lift);
        c.stroke("happy", c.line, [[ex - cw, z - 0.04 * kh], [ex - cw * 0.55, z + 0.025 * kh], [ex, z + 0.045 * kh], [ex + cw * 0.55, z + 0.025 * kh], [ex + cw, z - 0.04 * kh]], 0.028, lift);
        const inner = ex - side * cw * 0.7;
        const outer = ex + side * cw * 0.8;
        c.stroke("wince", c.line, [[outer, z + 0.075 * kh], [(outer + inner) / 2, z + 0.034 * kh], [inner, z - 0.004]], 0.028, lift);
        c.stroke("wince", c.line, [[outer, z - 0.075 * kh], [(outer + inner) / 2, z - 0.036 * kh], [inner, z - 0.004]], 0.028, lift);
    }
}

