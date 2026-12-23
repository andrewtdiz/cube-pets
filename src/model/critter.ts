import { Vector2, Vector3 } from "three";
import { arc, at, atProfile, circle, cut, detail, ellipse, extrude, Frame, helix, intersect, loft, merge, Part, Path, Placement, poly, Profile, revolve, scaleAxes, shade, spline, station, sweep, wire } from "clay/modeling";
import { band, bodyFront, bodyTop, GROUND, HALF_D, marshmallow, patch, pillow, Side, stencil } from "./body";
import { Finish, Sculpt } from "./sculpt";
import { TRUNK_PATH } from "./trunk-path";

export const INK = 0x33283a;
export const CREAM = 0xfff1dc;
export const WHITE = 0xfffaf5;
export const PINK = 0xff9db4;
export const BLUSH = 0xff8a96;
const TONGUE = 0xff7f93;
const SIDES = [1, -1];

type Bump = { x: number; y: number; z: number; rx: number; ry: number; rz: number };

export function p3(...points: number[][]): Vector3[] {
    return points.map((p: number[]): Vector3 => new Vector3(p[0], p[1], p[2]));
}

export function curve(points: Vector3[]): Path {
    const path = spline(points);
    if (!(path instanceof Path)) throw new Error("expected an open path");
    return path;
}

/** Run a builder with this many segments per full turn. */
export function finely(segments: number, build: () => Part): Part {
    let part: Part | undefined;
    detail(segments, () => {
        part = build();
    });
    if (part === undefined) throw new Error("nothing was built");
    return part;
}

/** Run a builder with segment counts that suit the part's size. */
function sized(size: number, build: () => Part): Part {
    return finely(size > 0.3 ? 28 : size > 0.13 ? 20 : size > 0.06 ? 14 : 10, build);
}

/** Ellipsoid centred on its origin. */
export function ball(w: number, d: number, h: number): Part {
    return sized(Math.max(w, d, h), () => {
        const half = revolve("ball", poly([arc(new Vector2(0, 0), 0.5, -90, 90)]));
        return shade(scaleAxes(half, new Vector3(w, d, h)), 80);
    });
}

/** Oval across a path at `u` from 0 to 1. */
function ringAt(path: Path, u: number, width: number, height = width): Profile {
    const at01 = u * (path.points.length - 1);
    const i = Math.min(path.points.length - 2, Math.floor(at01));
    const from = path.points[i];
    const to = path.points[i + 1];
    const middle = from.clone().lerp(to, at01 - i);
    const heading = path.tangent(i).clone().normalize().lerp(path.tangent(i + 1).clone().normalize(), at01 - i).normalize();
    return atProfile(height === width ? circle(width) : ellipse(height, width), { on: new Frame(middle, heading, new Vector3(1, 0, 0)) });
}

/** Tapering limb along a path, closed by a smooth round tip. */
function limb(name: string, path: Path, steps: number, width: (u: number) => number): Part {
    const sections: Profile[] = [];
    for (let i = 0; i <= steps; i++) sections.push(ringAt(path, (i / steps) * 0.999, width(i / steps)));
    const last = path.points.length - 1;
    const heading = path.tangent(last).clone().normalize();
    for (const angle of [0.35, 0.7, 1, 1.25, 1.45]) {
        const middle = path.points[last].clone().addScaledVector(heading, (width(1) / 2) * Math.sin(angle));
        sections.push(atProfile(circle(width(1) * Math.cos(angle)), { on: new Frame(middle, heading, new Vector3(1, 0, 0)) }));
    }
    return shade(loft(name, sections), 80);
}

/** A pet under construction: the body, plus placement helpers that follow its surface. */
export class Critter {
    readonly sculpt: Sculpt;
    readonly coat: number;
    /** Colour of the mouth and closed eyes. */
    line = INK;
    private readonly bumps: Bump[] = [];

    constructor(name: string, coat: number) {
        this.sculpt = new Sculpt(name);
        this.coat = coat;
        this.sculpt.add("body", coat, marshmallow("body"));
    }

    add(joint: string, color: number, part: Part, finish: Finish = "matte", bare = false): void {
        this.sculpt.add(joint, color, part, finish, bare);
    }

    /** Y of whatever sticks out furthest at a point of the face. */
    front(x: number, z: number): number {
        let y = bodyFront(x, z);
        for (const bump of this.bumps) {
            const dx = (x - bump.x) / bump.rx;
            const dz = (z - bump.z) / bump.rz;
            const left = 1 - dx * dx - dz * dz;
            if (left > 0) y = Math.min(y, bump.y - bump.ry * Math.sqrt(left));
        }
        return y;
    }

    /** Workplane sitting on the face, turned to the surface. `flat` eases it back toward straight ahead. */
    face(x: number, z: number, lift = 0, flat = 0): Frame {
        const e = 0.006;
        const sx = ((this.front(x + e, z) - this.front(x - e, z)) / (2 * e)) * (1 - flat);
        const sz = ((this.front(x, z + e) - this.front(x, z - e)) / (2 * e)) * (1 - flat);
        const normal = new Vector3(sx, -1, sz).normalize();
        const origin = new Vector3(x, this.front(x, z), z).addScaledVector(normal, lift);
        return new Frame(origin, normal, new Vector3(0, 0, 1));
    }

    /** Flattened bead stuck on the face. */
    dot(joint: string, color: number, x: number, z: number, w: number, h: number, thick = 0.03, finish: Finish = "matte", lift = 0, turn = 0): void {
        this.add(joint, color, at(ball(w, h, thick), { on: this.face(x, z, lift), rz: turn }), finish);
    }

    /** Rounded line drawn across the face. */
    stroke(joint: string, color: number, points: number[][], width = 0.02, lift = 0.004): void {
        const path = points.map((p: number[]): Vector3 => new Vector3(p[0], this.front(p[0], p[1]) - lift, p[1]));
        this.cord(joint, color, path, width, width);
    }

    /** Rounded tube through points, thinning from `d0` to `d1`. */
    cord(joint: string, color: number, points: Vector3[], d0: number, d1 = d0, finish: Finish = "matte"): void {
        this.add(joint, color, sized(d0 * 1.6, () => {
            const path = curve(points);
            return d0 === d1 ? wire("cord", path, { diameter: d0 }) : sweep("cord", circle(d0), path, { scale: d1 / d0 });
        }), finish, true);
        const a = points[0];
        const b = points[points.length - 1];
        this.add(joint, color, at(ball(d0, d0, d0), { x: a.x, y: a.y, z: a.z }), finish, true);
        this.add(joint, color, at(ball(d1, d1, d1), { x: b.x, y: b.y, z: b.z }), finish, true);
    }

    // Face

    /** Rosy cheeks, painted into the texture of whatever skin is there. */
    blush(color = BLUSH, x = 0.375, z = -0.17, w = 0.145, h = 0.095): void {
        const e = 0.006;
        const y = this.front(x, z);
        const out = new Vector3((this.front(x + e, z) - this.front(x - e, z)) / (2 * e), (this.front(x, z + e) - this.front(x, z - e)) / (2 * e), 1).normalize();
        const across = new Vector3(0, 1, 0).cross(out).normalize();
        const up = out.clone().cross(across);
        this.sculpt.cheek = { color, origin: new Vector3(x, z, -y), across, up, out, w, h };
    }

    /** Corners of a smile peeking out from behind a trunk or beak. */
    smirk(x0: number, z0: number, x1: number, z1: number, width = 0.021): void {
        for (const side of SIDES) this.stroke("body", this.line, [[side * x0, z0], [side * (x0 * 0.45 + x1 * 0.55), z0 + (z1 - z0) * 0.22], [side * x1, z1]], width);
    }

    /** Raised pad for a nose and mouth. */
    muzzle(color: number, w = 0.3, h = 0.2, deep = 0.09, z = -0.17): void {
        const y = bodyFront(0, z) + 0.02;
        this.bulge(color, 0, y, z, w, deep, h);
    }

    /** Rounded lump standing out of the face. Anything placed there later sits on top of it. */
    bulge(color: number, x: number, y: number, z: number, w: number, deep: number, h: number): void {
        this.add("body", color, at(ball(w, deep * 2, h), { x, y, z }));
        this.bumps.push({ x, y, z, rx: w / 2, ry: deep, rz: h / 2 });
    }

    /** Pig-style snout with two nostrils and a smile tucked under it. */
    snout(color: number, dark: number, w = 0.28, h = 0.19, z = -0.14): void {
        const y = bodyFront(0, z) - 0.03;
        this.add("body", color, at(pillow("snout", w, h, 0.17, 2.7), { on: new Frame(new Vector3(0, y, z), new Vector3(0, -1, 0), new Vector3(0, 0, 1)) }));
        for (const side of SIDES) this.add("body", dark, at(ball(0.04, 0.03, 0.058), { x: side * w * 0.2, y: y - 0.082, z: z + 0.008 }));
        this.smile(z - h / 2 - 0.045, 0.135);
        this.mouthOpen(z - h / 2 - 0.055, 0.1);
    }

    /** Long soft horse muzzle, with nostrils set wide and the smile drawn across it. */
    horseMuzzle(color: number, dark: number, w = 0.37, h = 0.27, z = -0.17): void {
        this.muzzle(color, w, h, 0.15, z);
        for (const side of SIDES) this.dot("body", dark, side * w * 0.24, z + h * 0.16, 0.034, 0.05, 0.016, "matte", 0.0, side * -24);
        this.smile(z - h * 0.16, 0.13);
    }

    /** Beak that hooks down over the lower half, for eagles and parrots. */
    hookedBeak(color: number, under: number, w = 0.2, h = 0.15, long = 0.13, z = -0.11): void {
        const y = bodyFront(0, z);
        this.sculpt.joint("mouth", "body", 0, y, z - h * 0.3);
        this.add("mouth", under, at(ball(w * 0.66, long * 1.5, h * 0.6), { y: y + 0.01, z: z - h * 0.42 }));
        const path = curve(p3([0, y + 0.03, z], [0, y - long * 0.45, z + h * 0.06], [0, y - long * 0.98, z - h * 0.2], [0, y - long * 1.12, z - h * 0.82]));
        const rings: Profile[] = [];
        for (let i = 0; i <= 9; i++) {
            const u = i / 9;
            const k = Math.sqrt(Math.max(0.004, 1 - Math.pow(u, 2.1)));
            rings.push(ringAt(path, u * 0.998, w * k, h * (0.25 * u + k * (1 - 0.25 * u))));
        }
        this.add("body", color, shade(loft("beak", rings), 80));
        for (const side of SIDES) this.add("body", under, at(ball(0.02, 0.02, 0.016), { x: side * w * 0.24, y: y - long * 0.72, z: z + h * 0.24 }));
    }

    /** Tapered stripes on the face, each `[x, z, tip x, tip z, width]` from its wide end to its point. Those off the middle are mirrored. */
    wedges(color: number, list: number[][]): void {
        const stencils: Part[] = [];
        for (const [x0, z0, x1, z1, wide] of list) {
            for (const side of x0 === 0 ? [1] : SIDES) {
                const long = Math.hypot(x1 - x0, z1 - z0);
                const nx = (-(z1 - z0) / long) * wide;
                const nz = ((x1 - x0) / long) * wide;
                const corner = (u: number, k: number): Vector2 => new Vector2(side * (x0 + (x1 - x0) * u + nx * k), z0 + (z1 - z0) * u + nz * k);
                stencils.push(stencil("front", poly([corner(0, 0.5), corner(0, -0.5), corner(0.55, -0.4), corner(1, 0), corner(0.55, 0.4)], wide * 0.16)));
            }
        }
        // One cut for the lot: cutting each stripe on its own is slow.
        this.add("body", color, intersect(marshmallow("stripes", 0.01), merge(...stencils)));
    }

    nose(color: number, z = -0.12, w = 0.088, h = 0.062): void {
        this.dot("body", color, 0, z, w, h, 0.05, "matte", 0.008);
    }

    /** Little "w" cat mouth. */
    omega(z = -0.175, w = 0.075): void {
        this.sculpt.joint("mouth", "body", 0, this.front(0, z), z);
        for (const side of SIDES) {
            this.stroke("mouth", this.line, [[0, z], [side * w * 0.3, z - w * 0.38], [side * w * 0.72, z - w * 0.34], [side * w, z + w * 0.06]], 0.019);
        }
        this.mouthOpen(z - 0.03, w * 1.15);
    }

    smile(z = -0.15, w = 0.085, open = w): void {
        this.sculpt.joint("mouth", "body", 0, this.front(0, z), z);
        this.stroke("mouth", this.line, [[-w * 0.62, z + 0.014], [-w * 0.36, z - 0.014], [0, z - 0.025], [w * 0.36, z - 0.014], [w * 0.62, z + 0.014]], 0.021);
        this.mouthOpen(z - 0.012, open);
    }

    private mouthOpen(z: number, w: number): void {
        if (this.sculpt.has("yum")) return;
        this.sculpt.joint("yum", "body", 0, this.front(0, z), z);
        this.dot("yum", 0x7c2f47, 0, z, w * 1.12, w * 1.2, 0.03, "matte", 0.004);
        this.dot("yum", TONGUE, 0, z - w * 0.3, w * 0.74, w * 0.5, 0.026, "matte", 0.0115);
    }

    teeth(z = -0.215): void {
        for (const side of SIDES) {
            this.add("body", 0xffffff, at(pillow("tooth", 0.047, 0.03, 0.068, 3), { x: side * 0.0245, y: this.front(0, z + 0.02) - 0.006, z }), "gloss");
        }
    }

    whiskers(color: number, z = -0.15): void {
        for (const side of SIDES) {
            for (const [dz, tip] of [[0.022, 0.035], [-0.022, -0.02]]) {
                this.cord("body", color, p3(
                    [side * 0.4, this.front(0.4, z + dz) - 0.006, z + dz],
                    [side * 0.5, this.front(0.4, z + dz) - 0.03, z + dz + tip * 0.6],
                    [side * 0.6, this.front(0.4, z + dz) - 0.02, z + dz + tip],
                ), 0.012);
            }
        }
    }

    /** Duck-style bill, or a small round beak when `w` is small. */
    beak(color: number, w = 0.17, h = 0.11, long = 0.16, z = -0.125): void {
        const y = bodyFront(0, z);
        this.add("body", color, at(ball(w, long * 2, h), { y: y + 0.01, z, rx: -6 }));
        this.sculpt.joint("mouth", "body", 0, y, z - h * 0.35);
        this.add("mouth", color, at(ball(w * 0.72, long * 1.5, h * 0.62), { y: y + 0.01, z: z - h * 0.4, rx: 4 }));
    }

    // Feet

    feet(color: number, options: { beans?: number; toes?: number; wide?: number } = {}): void {
        const wide = options.wide ?? 1;
        for (const side of SIDES) {
            for (const front of [true, false]) {
                const joint = `foot${front ? "F" : "B"}${side > 0 ? "L" : "R"}`;
                const x = side * 0.225;
                const y = front ? -0.235 : 0.225;
                this.sculpt.joint(joint, "", x, y, GROUND + 0.1);
                this.add(joint, color, at(pillow("foot", 0.255 * wide, 0.29, 0.2, 2.5), { x, y, z: GROUND + 0.1 }));
                if (!front) continue;
                if (options.beans !== undefined) {
                    const sole = GROUND + 0.006;
                    this.add(joint, options.beans, at(ball(0.115, 0.095, 0.03), { x, y: y + 0.03, z: sole }));
                    for (const toe of [-1, 0, 1]) {
                        this.add(joint, options.beans, at(ball(0.048, 0.052, 0.03), { x: x + toe * 0.062, y: y - 0.062 + Math.abs(toe) * 0.016, z: sole + 0.004 }));
                    }
                }
                if (options.toes !== undefined) {
                    for (const toe of [-1, 0, 1]) {
                        this.add(joint, options.toes, at(ball(0.082, 0.12, 0.09), { x: x + toe * 0.078, y: y - 0.115 + Math.abs(toe) * 0.02, z: GROUND + 0.046 }));
                    }
                }
            }
        }
    }

    // Ears, horns and hair. `s` is the side: 1 for the pet's left.

    private earJoint(side: number, x: number, y: number, z: number): string {
        const joint = side > 0 ? "earL" : "earR";
        if (!this.sculpt.has(joint)) this.sculpt.joint(joint, "body", side * x, y, z);
        return joint;
    }

    roundEars(outer: number, inner: number, size = 0.24, x = 0.33, z = 0.36, lean = 24, y = -0.12): void {
        for (const side of SIDES) {
            const joint = this.earJoint(side, x, y, z);
            const a = (lean * Math.PI) / 180;
            const cx = side * (x + Math.sin(a) * size * 0.3);
            const cz = z + Math.cos(a) * size * 0.3;
            this.add(joint, outer, at(ball(size, size * 0.52, size), { x: cx, y, z: cz, ry: side * lean }));
            this.add(joint, inner, at(ball(size * 0.64, size * 0.3, size * 0.64), { x: cx, y: y - size * 0.15, z: cz - size * 0.03, ry: side * lean }));
        }
    }

    pointyEars(outer: number, inner: number, w = 0.24, h = 0.27, lean = 14, tip = outer, forward = 0, x = 0.29): void {
        const y = -0.14;
        const z = 0.37;
        for (const side of SIDES) {
            const joint = this.earJoint(side, x, y, z);
            const place: Placement = { x: side * x, y, z: z - 0.03, ry: side * lean, rx: forward };
            const cone = (k: number, from: number): Part => shade(loft("ear", [
                station(from * h, w * k * (1 - from * 0.62), w * 0.52 * k * (1 - from * 0.62)),
                station(Math.max(0.35, from + 0.1) * h, w * 0.86 * k * (1 - from * 0.4), w * 0.44 * k * (1 - from * 0.4)),
                station(0.78 * h, w * 0.44 * k, w * 0.27 * k),
                station(0.95 * h, w * 0.2 * k, w * 0.15 * k),
                station(h, w * 0.07 * k, w * 0.06 * k),
            ]), 80);
            this.add(joint, outer, at(cone(1, 0), place));
            if (tip !== outer) this.add(joint, tip, at(ball(w * 0.36, w * 0.27, h * 0.34), { x: side * (x + Math.sin((lean * Math.PI) / 180) * h * 0.84), y: y - Math.sin((forward * Math.PI) / 180) * h * 0.84, z: z - 0.03 + Math.cos((lean * Math.PI) / 180) * h * 0.85, ry: side * lean, rx: forward }));
            const inside = at(cone(0.66, 0), { x: side * x, y: y - w * 0.115, z: z - 0.02, ry: side * lean, rx: forward });
            this.add(joint, inner, inside);
        }
    }

    longEars(outer: number, inner: number, h = 0.52, w = 0.2, lean = 12, x = 0.19): void {
        const y = -0.12;
        const z = 0.38;
        for (const side of SIDES) {
            const joint = this.earJoint(side, x, y, z);
            const a = (lean * Math.PI) / 180;
            const cx = side * (x + Math.sin(a) * h * 0.42);
            const cz = z + Math.cos(a) * h * 0.42;
            this.add(joint, outer, at(ball(w, w * 0.55, h), { x: cx, y, z: cz, ry: side * lean }));
            this.add(joint, inner, at(ball(w * 0.58, w * 0.3, h * 0.74), { x: cx, y: y - w * 0.165, z: cz, ry: side * lean }));
        }
    }

    /** Leaf ears that stick out sideways: cows, deer, goats. */
    sideEars(outer: number, inner: number, long = 0.24, droop = 12, z = 0.24, w = 0.15): void {
        const x = 0.46;
        const y = -0.16;
        for (const side of SIDES) {
            const joint = this.earJoint(side, x, y, z);
            const a = (droop * Math.PI) / 180;
            const cx = side * (x + Math.cos(a) * long * 0.4);
            const cz = z - Math.sin(a) * long * 0.4;
            this.add(joint, outer, at(ball(long, w * 0.6, w), { x: cx, y, z: cz, ry: side * droop }));
            this.add(joint, inner, at(ball(long * 0.68, w * 0.34, w * 0.6), { x: cx, y: y - w * 0.17, z: cz, ry: side * droop }));
        }
    }

    /** Elephant ears: a puffy rolled rim around a sunken lining, round above and narrower at the lobe. */
    elephantEars(outer: number, inner: number): void {
        for (const side of SIDES) {
            const outline: Vector3[] = [];
            const flat: Vector2[] = [];
            for (const [x, z] of [[-0.03, 0.2], [0.09, 0.3], [0.23, 0.315], [0.35, 0.225], [0.395, 0.06], [0.355, -0.12], [0.26, -0.255], [0.14, -0.305], [0.02, -0.22], [-0.05, 0]]) outline.push(new Vector3(side * x * 1.08, z * 1.12, 0));
            const loop = spline(outline, true);
            for (const p of loop.points) flat.push(new Vector2(p.x, p.y));
            // Drawn lying down with the front facing up, then stood upright.
            const stand = (back: number): Placement => ({ x: side * 0.45, y: back - 0.08, z: 0.09, rx: 90, rz: side * 14 });
            const joint = this.earJoint(side, 0.45, -0.08, 0.2);
            this.add(joint, outer, at(finely(24, () => shade(wire("rim", loop, { diameter: 0.125, closed: true }), 80)), stand(0)), "matte", true);
            const bowl = at(ball(0.56, 0.84, 0.13), { x: side * 0.18, z: 0.077 });
            this.add(joint, inner, at(finely(40, () => shade(cut(extrude("lining", poly(flat), 0.05), bowl), 50)), stand(0.03)), "matte", true);
            this.add(joint, outer, at(extrude("back", poly(flat), 0.03), stand(0.075)), "matte", true);
        }
    }

    /** Rounded horn or tusk through points, thinning evenly from `d0` to `d1`. */
    tusk(color: number, points: Vector3[], d0: number, d1: number): void {
        const path = curve(points);
        this.add("body", color, finely(20, () => limb("tusk", path, 10, (u: number): number => d0 + (d1 - d0) * u)), "matte", true);
    }

    /** A trunk that grows out of the brow, tapers, and curls up at the tip. */
    trunk(color: number, crease: number, tip: number): void {
        const [x, y, z] = TRUNK_PATH[0];
        // Its own joint: the game threads bones through it.
        this.sculpt.joint("trunk", "body", x, y, z);
        const path = curve(p3(...TRUNK_PATH));
        const widths = [0.18, 0.27, 0.27, 0.225, 0.18, 0.148, 0.135];
        const width = (u: number): number => {
            const k = Math.min(widths.length - 1.001, u * (widths.length - 1));
            const n = Math.floor(k);
            return widths[n] + (widths[n + 1] - widths[n]) * (k - n);
        };
        this.add("trunk", color, finely(28, () => limb("trunk", path, 18, width)), "matte", true);
        // The tip: a pointed finger above, a small lip below, and two nostrils between them.
        const last = path.points.length - 1;
        const ahead = path.tangent(last).clone().normalize();
        const above = new Vector3(0, ahead.z, -ahead.y);
        const spotAt = (x: number, up: number, out: number): Vector3 => path.points[last].clone().addScaledVector(ahead, out).addScaledVector(above, up).add(new Vector3(x, 0, 0));
        const finger = curve([spotAt(0, 0.034, -0.05), spotAt(0, 0.05, 0.03), spotAt(0, 0.046, 0.09), spotAt(0, 0.026, 0.13)]);
        this.add("trunk", color, finely(20, () => limb("finger", finger, 10, (u: number): number => 0.09 - 0.056 * u)), "matte", true);
        const lip = curve([spotAt(0, -0.03, -0.04), spotAt(0, -0.044, 0.02), spotAt(0, -0.042, 0.07)]);
        this.add("trunk", color, finely(20, () => limb("lip", lip, 8, (u: number): number => 0.08 - 0.036 * u)), "matte", true);
        const facing = (x: number, up: number, out: number): Frame => new Frame(spotAt(x, up, out), ahead, new Vector3(1, 0, 0));
        this.add("trunk", tip, at(ball(0.112, 0.085, 0.05), { on: facing(0, -0.002, 0.052) }), "matte", true);
        for (const side of SIDES) this.add("trunk", 0x8f6f9c, at(ball(0.018, 0.03, 0.014), { on: facing(side * 0.022, -0.002, 0.074) }), "matte", true);
        // Soft wrinkles over the top of the trunk.
        for (const u of [0.3, 0.4, 0.5, 0.6]) {
            const n = Math.round(u * (path.points.length - 1));
            const heading = path.tangent(n).clone().normalize();
            const up = new Vector3(1, 0, 0).cross(heading).normalize();
            if (up.y > 0) up.negate();
            const r = width(u) / 2 - 0.001;
            const points: Vector3[] = [];
            for (let k = -4; k <= 4; k++) {
                const a = (k / 4) * 0.85;
                points.push(path.points[n].clone().addScaledVector(up, Math.cos(a) * r).add(new Vector3(Math.sin(a) * r, 0, 0)));
            }
            this.cord("trunk", crease, points, 0.009);
        }
    }

    /** Big flaps on the sides of the head: elephant, monkey, dog. */
    flapEars(outer: number, inner: number | undefined, w: number, h: number, x: number, z: number, turn = 0, y = -0.1): void {
        for (const side of SIDES) {
            const joint = this.earJoint(side, x - 0.04, y, z + h * 0.3);
            this.add(joint, outer, at(ball(w, 0.12, h), { x: side * (x + w * 0.24), y, z, ry: side * turn }));
            if (inner !== undefined) this.add(joint, inner, at(ball(w * 0.68, 0.08, h * 0.68), { x: side * (x + w * 0.27), y: y - 0.036, z: z - 0.01, ry: side * turn }));
        }
    }

    horns(color: number, points: number[][], d0: number, d1: number, finish: Finish = "matte"): void {
        for (const side of SIDES) this.cord("body", color, points.map((p: number[]): Vector3 => new Vector3(side * p[0], p[1], p[2])), d0, d1, finish);
    }

    antlers(color: number, x = 0.16, y = -0.14): void {
        for (const side of SIDES) {
            this.cord("body", color, p3([side * x, y, 0.4], [side * (x + 0.05), y, 0.54], [side * (x + 0.14), y, 0.64], [side * (x + 0.15), y, 0.76]), 0.066, 0.05);
            this.cord("body", color, p3([side * (x + 0.05), y, 0.54], [side * (x + 0.01), y - 0.01, 0.62], [side * (x - 0.01), y - 0.01, 0.69]), 0.052, 0.044);
            this.cord("body", color, p3([side * (x + 0.12), y, 0.62], [side * (x + 0.2), y, 0.655], [side * (x + 0.255), y, 0.71]), 0.05, 0.042);
        }
    }

    tuft(color: number, y = -0.24, size = 1): void {
        const z = bodyTop(0, y);
        this.sculpt.joint("tuft", "body", 0, y, z);
        for (const [x, lean, h] of [[0, 0, 0.19], [0.07, 38, 0.15], [-0.07, -38, 0.15]]) {
            this.add("tuft", color, at(ball(0.088 * size, 0.1 * size, h * size), { x: x * size, y, z: z + 0.035 * size, ry: lean, rx: 24 }));
        }
    }

    // Tails

    private tailJoint(z: number): void {
        this.sculpt.joint("tail", "body", 0, HALF_D - 0.04, z);
    }

    curlTail(color: number, tip = color, width = 0.075, end = width * 1.25): void {
        this.tailJoint(-0.12);
        this.cord("tail", color, p3([0, 0.4, -0.14], [0, 0.58, -0.08], [0, 0.66, 0.14], [0, 0.64, 0.4], [0, 0.57, 0.56]), width);
        this.cord("tail", tip, p3([0, 0.585, 0.53], [0, 0.52, 0.6], [0, 0.44, 0.585], [0, 0.415, 0.52]), end);
    }

    tuftTail(color: number, tip: number, width = 0.06): void {
        this.tailJoint(-0.02);
        this.cord("tail", color, p3([0, 0.4, -0.04], [0, 0.57, 0.04], [0, 0.63, 0.24], [0, 0.6, 0.44]), width);
        this.add("tail", tip, at(ball(0.13, 0.14, 0.22), { y: 0.585, z: 0.51, rx: 16 }));
    }

    puffTail(color: number, size = 0.2, z = -0.18): void {
        this.tailJoint(z);
        const s = size * 1.35;
        this.add("tail", color, at(ball(s, s, s), { y: HALF_D + s * 0.28, z }));
        for (const [x, y, dz] of [[0.3, 0.5, 0.26], [-0.3, 0.5, 0.26], [0.26, 0.5, -0.26], [-0.26, 0.5, -0.26], [0, 0.66, 0.02], [0, 0.36, 0.42]]) {
            this.add("tail", color, at(ball(s * 0.5, s * 0.5, s * 0.5), { x: x * s, y: HALF_D + y * s, z: z + dz * s }));
        }
    }

    /** Fluffy upright tail: slim at the root, fat in the middle, egg-shaped at the tip. `rings` colours it from the root up. */
    bushyTail(rings: number[], width: number, spine: number[][], fat = 0.55): void {
        this.tailJoint(-0.2);
        const path = curve(p3(...spine));
        const girth = (u: number): number => {
            if (u < fat) return width * (0.34 + 0.66 * Math.sin(((Math.PI / 2) * u) / fat));
            const v = (u - fat) / (1 - fat);
            return width * Math.sqrt(Math.max(0, 1 - v * v));
        };
        for (let i = 0; i < rings.length; i++) {
            const last = i === rings.length - 1;
            const slice: Profile[] = [];
            for (let j = 0; j <= 7; j++) {
                const f = last ? 0.996 * (1 - Math.pow(1 - j / 7, 2)) : j / 7;
                const u = (i + f) / rings.length;
                slice.push(ringAt(path, u, girth(u)));
            }
            this.add("tail", rings[i], shade(loft("tail", slice), 80));
        }
    }

    paddleTail(color: number, w = 0.3, h = 0.44): void {
        this.tailJoint(-0.16);
        this.cord("tail", color, p3([0, 0.4, -0.18], [0, 0.52, -0.14], [0, 0.6, -0.02]), 0.13);
        this.add("tail", color, at(ball(w, 0.1, h), { y: 0.66, z: 0.16, rx: -14 }));
    }

    featherTail(color: number, size = 1, z = 0.1, tip = color): void {
        this.tailJoint(z);
        for (const [x, lean, k] of [[0, 0, 1], [0.075, 26, 0.84], [-0.075, -26, 0.84]]) {
            this.add("tail", k === 1 ? color : tip, at(ball(0.15 * size, 0.1 * size, 0.42 * size * k), { x: x * size, y: HALF_D + 0.1 * size, z: z + 0.13 * size, ry: lean, rx: -38 }));
        }
    }

    pigTail(color: number): void {
        this.tailJoint(0);
        const path = helix(0.11, 0.075, 0.16);
        this.add("tail", color, at(wire("curl", path, { diameter: 0.038 }), { y: HALF_D - 0.02, z: 0, rx: -90 }));
    }

    // Arms

    wings(color: number, tip = color, long = 0.27, droop = 28): void {
        for (const side of SIDES) {
            const joint = side > 0 ? "armL" : "armR";
            const z = -0.04;
            this.sculpt.joint(joint, "body", side * 0.45, 0.02, z);
            const a = (droop * Math.PI) / 180;
            const x = side * (0.45 + Math.cos(a) * long * 0.42);
            const cz = z - Math.sin(a) * long * 0.42;
            this.add(joint, color, at(ball(long, 0.27, 0.12), { x, y: 0.02, z: cz, ry: side * droop }));
            if (tip !== color) {
                const reach = long * 0.68;
                this.add(joint, tip, at(ball(long * 0.5, 0.25, 0.116), { x: side * (0.45 + Math.cos(a) * reach), y: 0.02, z: z - Math.sin(a) * reach, ry: side * droop }));
            }
        }
    }

    // Markings

    spot(side: Side, color: number, a: number, b: number, w: number, h: number, turn = 0, lift = 0.01): void {
        this.add("body", color, patch(side, atProfile(ellipse(w, h), { x: a, y: b, rz: turn }), lift));
    }

    stripe(color: number, y0: number, y1: number, z0 = -1, lift = 0.012): void {
        this.add("body", color, band(lift, y0, y1, z0));
    }

    belly(color: number, w = 0.62, h = 0.36, z = -0.42): void {
        this.spot("front", color, 0, z, w, h, 0, 0.007);
    }

    /** Beads along the middle of the back, front to back. */
    ridge(color: number, count: number, size: number, sharp: boolean, y0 = -0.24, y1 = 0.38): void {
        for (let i = 0; i < count; i++) {
            const y = y0 + ((y1 - y0) * i) / Math.max(1, count - 1);
            const z = bodyTop(0, y);
            if (sharp) this.cord("body", color, p3([0, y, z - 0.02], [0, y + size * 0.12, z + size * 0.5], [0, y + size * 0.3, z + size]), size * 0.62, size * 0.2);
            else this.add("body", color, at(ball(size, size * 1.2, size), { y, z: z + size * 0.1 }));
        }
    }
}
