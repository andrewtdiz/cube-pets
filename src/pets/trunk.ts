import { Bone, Float32BufferAttribute, Mesh, MeshStandardMaterial, Object3D, Quaternion, Skeleton, SkinnedMesh, Uint16BufferAttribute, Vector3 } from "three";
import { TRUNK_PATH } from "../model/trunk-path";
import { Spring } from "./spring";

const TAU = Math.PI * 2;

/** What a move asks of the trunk, in radians spread along its length. */
class Bend {
    /** Raise the whole trunk (above 0) or let it droop. */
    lift = 0;
    /** Roll the tip up and over (above 0) or tuck it under. */
    curl = 0;
    /** Swing to the side. */
    side = 0;
}

function pulse(t: number, from: number, to: number, ease = 0.2): number {
    const k = Math.max(0, Math.min(1, (t - from) / ease, (to - t) / ease));
    return k * k * (3 - 2 * k);
}

function ask(move: string, t: number, b: Bend): void {
    b.lift = 0.05 * Math.sin(t * TAU * 0.4);
    b.curl = 0.16 * Math.sin(t * TAU * 0.4 - 0.9);
    b.side = 0.22 * Math.sin(t * TAU * 0.33);
    const c = t % 1.5;
    switch (move) {
        case "Wave": {
            // The trunk says hello too.
            const up = pulse(t, 0.1, 2.85, 0.35);
            b.lift = 0.95 * up;
            b.curl = 0.5 * up;
            b.side = 0.65 * up * Math.sin(t * TAU * 1.2);
            break;
        }
        case "Positive":
        case "Jump":
            b.lift = 0.85 + 0.2 * Math.sin(t * TAU * 1.67);
            b.curl = 0.7;
            break;
        case "Dance":
            b.lift = 0.45 + 0.25 * Math.sin(t * TAU * 2);
            b.curl = 0.35;
            b.side = 0.8 * Math.sin(t * TAU);
            break;
        case "Eat": {
            // Reach for a snack, then tuck it into the mouth.
            const reach = pulse(c, 0, 0.6);
            const tuck = pulse(c, 0.55, 1.45);
            b.lift = 0.45 + 0.35 * reach + 0.2 * tuck;
            b.curl = -0.15 * reach - 1.45 * tuck;
            b.side = 0;
            break;
        }
        case "Sniff":
            b.lift = 0.5;
            b.curl = -0.5 + 0.28 * Math.sin(t * TAU * 4);
            b.side = 0.45 * Math.sin(t * TAU * 0.67);
            break;
        case "Sneeze": {
            const wind = pulse(t, 0.3, 1.38, 0.3);
            const blow = pulse(t, 1.36, 1.9, 0.08);
            b.lift = 0.6 * wind + 1.3 * blow;
            b.curl = 1 * wind - 0.6 * blow;
            b.side = 0;
            break;
        }
        case "Sleep":
        case "Lie Down":
            b.lift = 0.12 + 0.05 * Math.sin(t * TAU * 0.333 - 1.2);
            b.curl = -0.35 + 0.12 * Math.sin(t * TAU * 0.333 - 1.6);
            b.side = 0.3;
            break;
        case "Scared":
        case "Hurt":
            b.lift = 0.05;
            b.curl = 1 + 0.07 * Math.sin(t * TAU * 9);
            b.side = 0;
            break;
        case "Look Around":
        case "Head Tilt":
            b.lift = 0.3;
            b.curl = 0.4;
            b.side = 0.45 * Math.sin(t * TAU * 0.4);
            break;
        case "Walk":
            b.side = 0.45 * Math.sin(t * TAU * 0.9);
            break;
        case "Run":
        case "Hover":
            b.lift = 0.55 + 0.12 * Math.sin(t * TAU * 2);
            b.curl = 0.15 + 0.2 * Math.sin(t * TAU * 2 - 1);
            break;
        case "Shake":
            b.side = 0.75 * Math.sin(t * TAU * 3);
            break;
        case "Negative":
            b.side = 0.65 * Math.sin(t * TAU * 1.2);
            break;
        case "Dig":
            b.lift = 0.3 + 0.25 * Math.sin(t * TAU * 2);
            b.curl = -0.3 + 0.4 * Math.sin(t * TAU * 2 - 1.2);
            break;
    }
}

/** How much of the lift and curl each bone takes, brow to tip. The brow bone never moves. */
const LIFT = [0, 0.4, 0.35, 0.25, 0, 0, 0];
const CURL = [0, 0, 0.05, 0.2, 0.3, 0.3, 0.15];
const SIDE = [0, 0.2, 0.22, 0.22, 0.18, 0.12, 0.06];
const ACROSS = new Vector3(1, 0, 0);

/** Bones threaded through a baked trunk, so it bends smoothly from brow to tip. */
export class Trunk {
    private readonly bones: Bone[] = [];
    private readonly swings: Vector3[] = [];
    private readonly bends: Spring[] = [];
    private readonly sides: Spring[] = [];
    private readonly want = new Bend();
    private readonly turn = new Quaternion();
    private readonly roll = new Quaternion();

    constructor(joint: Object3D) {
        const solid = joint.children.find((child: Object3D): boolean => child instanceof Mesh);
        if (!(solid instanceof Mesh)) throw new Error("the trunk has no mesh");
        const skin = solid.material;
        if (!(skin instanceof MeshStandardMaterial)) throw new Error("the trunk has no skin");
        const line = TRUNK_PATH.map((p: number[]): Vector3 => new Vector3(p[0] - TRUNK_PATH[0][0], p[2] - TRUNK_PATH[0][2], TRUNK_PATH[0][1] - p[1]));
        const geometry = solid.geometry.clone();
        const position = geometry.getAttribute("position")!;
        const index: number[] = [];
        const weight: number[] = [];
        const point = new Vector3();
        const near = new Vector3();
        const step = new Vector3();
        for (let i = 0; i < position.count; i++) {
            point.set(position.getX(i), position.getY(i), position.getZ(i));
            // Distance along the trunk, counted in bones.
            let along = 0;
            let best = Infinity;
            for (let k = 0; k + 1 < line.length; k++) {
                step.subVectors(line[k + 1], line[k]);
                near.subVectors(point, line[k]);
                const u = Math.max(0, Math.min(1, near.dot(step) / step.lengthSq()));
                const gap = near.addScaledVector(step, -u).lengthSq();
                if (gap < best) {
                    best = gap;
                    along = k + u;
                }
            }
            const f = Math.max(0, Math.min(line.length - 1.001, along - 0.5));
            const low = Math.floor(f);
            const blend = f - low;
            const k = blend * blend * (3 - 2 * blend);
            index.push(low, low + 1, 0, 0);
            weight.push(1 - k, k, 0, 0);
        }
        geometry.setAttribute("skinIndex", new Uint16BufferAttribute(index, 4));
        geometry.setAttribute("skinWeight", new Float32BufferAttribute(weight, 4));
        const mesh = new SkinnedMesh(geometry, skin);
        mesh.name = solid.name;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        for (let k = 0; k < line.length; k++) {
            const bone = new Bone();
            bone.name = `trunk${k}`;
            bone.position.copy(line[k]);
            if (k > 0) bone.position.sub(line[k - 1]);
            (k > 0 ? this.bones[k - 1] : mesh).add(bone);
            this.bones.push(bone);
            this.bends.push(new Spring());
            this.sides.push(new Spring());
            // Swing about the axis square to the trunk here, so it bends sideways rather than twisting.
            step.subVectors(line[Math.min(k + 1, line.length - 1)], line[Math.max(k - 1, 0)]).normalize();
            this.swings.push(new Vector3().crossVectors(step, ACROSS).normalize());
        }
        joint.remove(solid);
        joint.add(mesh);
        mesh.updateMatrixWorld(true);
        mesh.bind(new Skeleton(this.bones));
    }

    /** `dip` is how far the head leans down; `drag` and `sway` are how the body's own motion throws the trunk about. */
    update(dt: number, move: string, t: number, dip: number, drag: number, sway: number): void {
        ask(move, t, this.want);
        // Lift clear of the floor as the head goes down.
        this.want.lift += Math.max(0, dip) * 1.5;
        for (let k = 1; k < this.bones.length; k++) {
            // Bones nearer the tip are looser, so every motion ripples down the trunk.
            const stiff = 190 - k * 18;
            const damp = 17 - k * 0.7;
            const bend = this.bends[k].step(this.want.lift * LIFT[k] + this.want.curl * CURL[k] - drag * 0.14, dt, stiff, damp);
            const side = this.sides[k].step((this.want.side + sway) * SIDE[k], dt, stiff, damp);
            this.turn.setFromAxisAngle(ACROSS, -bend);
            this.roll.setFromAxisAngle(this.swings[k], side);
            this.bones[k].quaternion.copy(this.roll).multiply(this.turn);
        }
    }
}
