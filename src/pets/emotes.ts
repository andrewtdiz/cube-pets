import { BufferGeometry, Camera, Group, Mesh, Quaternion, Vector3 } from "three";
import { assets } from "clay";
import { gloss } from "../world/look";
import { Emote } from "./moves";

const charms = assets.gltf("assets/models/emotes.glb");
const COUNT = 3;
const TAU = Math.PI * 2;
const FORWARD = new Vector3(0, 0, 1);

function charm(name: Emote): BufferGeometry {
    const mesh = charms.scene.getObjectByName(`${name}_body_gloss`);
    if (!(mesh instanceof Mesh)) throw new Error(`no baked emote ${name}`);
    return mesh.geometry;
}

const SHAPES = new Map<Emote, BufferGeometry>();
for (const name of ["zzz", "heart", "note", "drop", "question", "star", "crumb", "puff"] as Emote[]) SHAPES.set(name, charm(name));

const spot = { x: 0, y: 0, z: 0, size: 0, spin: 0 };

function put(x: number, y: number, z: number, size: number, spin = 0): void {
    spot.x = x;
    spot.y = y;
    spot.z = z;
    spot.size = size;
    spot.spin = spin;
}

/** Swells in, holds, and shrinks away as `u` runs 0 to 1. */
function swell(u: number): number {
    return Math.min(1, u * 6) * Math.min(1, (1 - u) * 3.5);
}

/** Where symbol `i` of an emote sits `t` seconds into a move, in the pet's own space. */
function place(emote: Emote, i: number, t: number): void {
    const lane = i - 1;
    if (emote === "zzz") {
        const u = (t / 2.4 + i / COUNT) % 1;
        put(0.34 + u * 0.42 + Math.sin(u * TAU) * 0.05, 0.95 + u * 0.75, 0.3, (0.12 + u * 0.16) * swell(u), Math.sin(u * TAU) * 0.2);
    } else if (emote === "heart") {
        const u = (t / 1.5 + i * 0.37) % 1;
        put(lane * 0.36 + Math.sin(u * TAU + i) * 0.06, 1.0 + u * 0.62, 0.3, 0.23 * swell(u), Math.sin(u * TAU + i * 2) * 0.25);
    } else if (emote === "note") {
        const u = (t / 2 + i * 0.36) % 1;
        const side = i === 1 ? 1 : -1;
        put(side * (0.42 + u * 0.2), 0.95 + u * 0.6 + Math.abs(Math.sin(t * TAU)) * 0.06, 0.2, 0.27 * swell(u), Math.sin(t * TAU) * 0.3);
    } else if (emote === "drop") {
        const u = (t / 0.9 + i * 0.5) % 1;
        const side = i === 0 ? 1 : -1;
        put(side * (0.44 + u * 0.16), 0.98 + 0.16 * Math.sin(u * Math.PI) - u * 0.2, 0.36, i === 2 ? 0 : 0.17 * swell(u), side * -0.5);
    } else if (emote === "question") {
        const c = t % 1.5;
        const pop = Math.min(1, Math.max(0, c - 0.15) * 7) * Math.min(1, Math.max(0, 1.4 - c) * 8);
        put(0, 1.52 + Math.sin(c * TAU * 1.3) * 0.03, 0.1, i === 0 ? 0.42 * pop * (1 + 0.25 * Math.exp(-c * 5) * Math.sin(c * 22)) : 0, (t < 1.5 ? -1 : 1) * 0.2);
    } else if (emote === "star") {
        const a = t * TAU * 0.8 + (i * TAU) / COUNT;
        put(Math.cos(a) * 0.5, 1.2 + Math.sin(a * 2) * 0.04, Math.sin(a) * 0.4, 0.21, t * 3);
    } else if (emote === "crumb") {
        const u = (t * 2 + i * 0.33) % 1;
        const a = i * 2.4 + Math.floor(t * 2 + i * 0.33) * 1.9;
        put(Math.sin(a) * 0.5 * u, 0.06 + 1.5 * u * (1 - u), 0.68 + Math.cos(a) * 0.26 * u, 0.085 * swell(u), a);
    } else if (emote === "puff") {
        const u = Math.max(0, Math.min(1, (t - 1.38) / 0.6));
        const out = 1 - (1 - u) * (1 - u);
        put(lane * 0.3 * out, 0.36 + (i === 1 ? 0.12 : -0.02) * out, 0.62 + out * 0.45, u > 0 && u < 1 ? (0.1 + out * 0.17) * Math.min(1, (1 - u) * 2.5) : 0, lane);
    } else {
        put(0, 0, 0, 0);
    }
}

const twist = new Quaternion();

/** The symbols that pop up around one pet. */
export class EmoteTrio {
    private readonly charms: Mesh[] = [];

    constructor(holder: Group) {
        for (let i = 0; i < COUNT; i++) {
            const mesh = new Mesh(charm("heart"), gloss);
            mesh.visible = false;
            holder.add(mesh);
            this.charms.push(mesh);
        }
    }

    update(emote: Emote, t: number, fade: number, camera: Camera): void {
        const shape = SHAPES.get(emote);
        for (let i = 0; i < COUNT; i++) {
            const mesh = this.charms[i];
            place(emote, i, t);
            const size = spot.size * fade;
            mesh.visible = shape !== undefined && size > 0.004;
            if (shape === undefined || !mesh.visible) continue;
            mesh.geometry = shape;
            mesh.position.set(spot.x, spot.y, spot.z);
            mesh.quaternion.copy(camera.quaternion).multiply(twist.setFromAxisAngle(FORWARD, spot.spin));
            mesh.scale.setScalar(size);
        }
    }
}
