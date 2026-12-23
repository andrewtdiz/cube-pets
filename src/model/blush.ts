import { Color, DataTexture, LinearFilter, SRGBColorSpace, Vector3 } from "three";

/** Where a cheek sits: its middle on the skin, and the directions along and out of the face. Three.js axes, left side. */
export type Cheek = { color: number; origin: Vector3; across: Vector3; up: Vector3; out: Vector3; w: number; h: number };

/** One coloured piece of the body. */
export type Skin = { color: number; clump: { readonly position: number[]; readonly normal: number[]; readonly color: number[]; readonly shade: number[]; readonly index: number[] } };

const SIZE = 64;
/** Half-width of the texture, measured in cheek radii. Past it the skin keeps its own colour. */
const REACH = 1.7;
const GRID = 11;
const SPREAD = 1.25;

/** Position relative to the cheek: across and up in cheek radii, then height above the skin. Both sides fold onto one. */
function local(cheek: Cheek, position: number[], i: number, to: Vector3): Vector3 {
    const x = Math.abs(position[i * 3]) - cheek.origin.x;
    const y = position[i * 3 + 1] - cheek.origin.y;
    const z = position[i * 3 + 2] - cheek.origin.z;
    const { across, up, out } = cheek;
    return to.set((x * across.x + y * across.y + z * across.z) / (cheek.w / 2), (x * up.x + y * up.y + z * up.z) / (cheek.h / 2), x * out.x + y * out.y + z * out.z);
}

/** The skins that show under a cheek: whichever is outermost at each point of it. */
export function facing(cheek: Cheek, skins: Skin[]): Skin[] {
    const best: number[] = [];
    const owner: number[] = [];
    for (let i = 0; i < GRID * GRID; i++) {
        best.push(-0.05);
        owner.push(-1);
    }
    const a = new Vector3();
    const b = new Vector3();
    const c = new Vector3();
    const cell = (2 * SPREAD) / (GRID - 1);
    for (let s = 0; s < skins.length; s++) {
        const { position, index } = skins[s].clump;
        for (let i = 0; i + 2 < index.length; i += 3) {
            local(cheek, position, index[i], a);
            local(cheek, position, index[i + 1], b);
            local(cheek, position, index[i + 2], c);
            const x0 = Math.max(0, Math.ceil((Math.min(a.x, b.x, c.x) + SPREAD) / cell));
            const x1 = Math.min(GRID - 1, Math.floor((Math.max(a.x, b.x, c.x) + SPREAD) / cell));
            const y0 = Math.max(0, Math.ceil((Math.min(a.y, b.y, c.y) + SPREAD) / cell));
            const y1 = Math.min(GRID - 1, Math.floor((Math.max(a.y, b.y, c.y) + SPREAD) / cell));
            if (x0 > x1 || y0 > y1) continue;
            const area = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
            if (Math.abs(area) < 1e-9) continue;
            for (let gy = y0; gy <= y1; gy++) {
                for (let gx = x0; gx <= x1; gx++) {
                    const px = gx * cell - SPREAD;
                    const py = gy * cell - SPREAD;
                    if (px * px + py * py > SPREAD * SPREAD) continue;
                    const v = ((px - a.x) * (c.y - a.y) - (c.x - a.x) * (py - a.y)) / area;
                    const w = ((b.x - a.x) * (py - a.y) - (px - a.x) * (b.y - a.y)) / area;
                    if (v < 0 || w < 0 || v + w > 1) continue;
                    const rise = a.z + (b.z - a.z) * v + (c.z - a.z) * w;
                    const g = gy * GRID + gx;
                    if (rise > best[g] && rise < 0.2) {
                        best[g] = rise;
                        owner[g] = s;
                    }
                }
            }
        }
    }
    return skins.filter((_: Skin, s: number): boolean => owner.includes(s));
}

/** Project the cheek texture straight onto a skin. Everything outside it reads the texture's edge, which is plain coat. */
export function cheekUVs(cheek: Cheek, position: number[]): number[] {
    const uv: number[] = [];
    const p = new Vector3();
    for (let i = 0; i < position.length / 3; i++) {
        local(cheek, position, i, p);
        // Slide the far side of the body off the texture, so the cheeks do not show through on the back.
        const behind = Math.max(0, -p.z - 0.25) * 60;
        uv.push(0.5 + (p.x + behind) / (2 * REACH), 0.5 + p.y / (2 * REACH));
    }
    return uv;
}

/** Coat colour with a soft round blush airbrushed in the middle. */
export function blushTexture(coat: number, color: number): DataTexture {
    const ramp: number[] = [];
    const from = new Color(coat);
    const to = new Color(color);
    const mix = new Color();
    for (let i = 0; i <= 64; i++) ramp.push(mix.copy(from).lerp(to, i / 64).getHex());
    const data = new Uint8Array(SIZE * SIZE * 4);
    for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
            const u = ((x + 0.5) / SIZE) * 2 * REACH - REACH;
            const v = ((y + 0.5) / SIZE) * 2 * REACH - REACH;
            const t = Math.max(0, Math.min(1, (1.4 - Math.sqrt(u * u + v * v)) / 0.85));
            const hex = ramp[Math.round(t * t * (3 - 2 * t) * 64)];
            const at = (y * SIZE + x) * 4;
            data[at] = (hex >> 16) & 255;
            data[at + 1] = (hex >> 8) & 255;
            data[at + 2] = hex & 255;
            data[at + 3] = 255;
        }
    }
    const texture = new DataTexture(data, SIZE, SIZE);
    texture.colorSpace = SRGBColorSpace;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.needsUpdate = true;
    return texture;
}
