import { Vector2, Vector3 } from "three";
import { at, box, extrude, Frame, intersect, loft, Part, Profile, shade, station } from "clay/modeling";

// Model space: Z up, the pet faces -Y, and the origin is the middle of the body.

export const HALF_W = 0.5;
export const HALF_D = 0.47;
export const HALF_H = 0.45;
export const GROUND = -0.53;

const POWER = 4.2;
const RISE = 3.6;
const SAG = 0.055;

function girth(t: number): number {
    const k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), RISE)), 1 / RISE);
    return k * (1 - SAG * t);
}

/** The marshmallow cube every pet starts from, grown outward by `lift` for patches. */
export function marshmallow(name: string, lift = 0): Part {
    const h = HALF_H + lift;
    const sections: Profile[] = [];
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
        const angle = (-0.485 + (0.97 * i) / steps) * Math.PI;
        const t = Math.sign(angle) * Math.pow(Math.abs(Math.sin(angle)), 2 / RISE);
        const g = girth(t);
        sections.push(station(t * h, 2 * (HALF_W + lift) * g, 2 * (HALF_D + lift) * g, 0, 0, POWER));
    }
    return shade(loft(name, sections), 70);
}

/** A small rounded block built like the body. Origin at its middle. */
export function pillow(name: string, w: number, d: number, h: number, power = 2.6): Part {
    const sections: Profile[] = [];
    const steps = 6;
    for (let i = 0; i <= steps; i++) {
        const angle = (-0.47 + (0.94 * i) / steps) * Math.PI;
        const t = Math.sign(angle) * Math.pow(Math.abs(Math.sin(angle)), 2 / power);
        const k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), power)), 1 / power);
        sections.push(station((t * h) / 2, w * k, d * k, 0, 0, power));
    }
    return shade(loft(name, sections), 80);
}

/** Front surface of the bare body: the Y at a point seen from the front. */
export function bodyFront(x: number, z: number): number {
    const g = girth(Math.max(-0.999, Math.min(0.999, z / HALF_H)));
    const across = Math.min(0.9999, Math.abs(x) / (HALF_W * g));
    return -HALF_D * g * Math.pow(1 - Math.pow(across, POWER), 1 / POWER);
}

/** Side surface: the X (positive) at a point seen from the side. */
export function bodySide(y: number, z: number): number {
    const g = girth(Math.max(-0.999, Math.min(0.999, z / HALF_H)));
    const across = Math.min(0.9999, Math.abs(y) / (HALF_D * g));
    return HALF_W * g * Math.pow(1 - Math.pow(across, POWER), 1 / POWER);
}

/** Top surface: the Z at a point seen from above. */
export function bodyTop(x: number, y: number): number {
    const reach = Math.pow(Math.pow(Math.abs(x) / HALF_W, POWER) + Math.pow(Math.abs(y) / HALF_D, POWER), 1 / POWER);
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i++) {
        const mid = (low + high) / 2;
        if (girth(mid) > reach) low = mid;
        else high = mid;
    }
    return low * HALF_H;
}

export type Side = "front" | "back" | "left" | "right" | "top";

const VIEWS: Record<Side, Frame> = {
    front: new Frame(new Vector3(), new Vector3(0, -1, 0), new Vector3(0, 0, 1)),
    back: new Frame(new Vector3(), new Vector3(0, 1, 0), new Vector3(0, 0, 1)),
    left: new Frame(new Vector3(), new Vector3(1, 0, 0), new Vector3(0, 0, 1)),
    right: new Frame(new Vector3(), new Vector3(-1, 0, 0), new Vector3(0, 0, 1)),
    top: new Frame(new Vector3(), new Vector3(0, 0, 1), new Vector3(0, 1, 0)),
};

/** Block that cuts an outline drawn on one side out of the body's skin. */
export function stencil(side: Side, outline: Profile): Part {
    return extrude("stencil", outline, 1, { on: VIEWS[side] });
}

/** Skin of the body cut to an outline drawn on one side. */
export function patch(side: Side, outline: Profile, lift = 0.012): Part {
    return intersect(marshmallow("patch", lift), stencil(side, outline));
}

/** Skin of the body inside a block: bands, bellies, dipped halves. */
export function band(lift: number, y0: number, y1: number, z0 = -1, z1 = 1): Part {
    const block = at(box("block", 2, y1 - y0, z1 - z0), { y: (y0 + y1) / 2, z: z0 });
    return intersect(marshmallow("band", lift), block);
}

export function xy(...pairs: number[][]): Vector2[] {
    return pairs.map((pair: number[]): Vector2 => new Vector2(pair[0], pair[1]));
}
