import { Euler, Group, Object3D, Quaternion, Vector3 } from "three";
import { scene } from "clay";
import { PaintedEyes, paintedEyes } from "../world/eye-shader";
import { dress } from "../world/look";
import { petModel } from "./models";
import { MOVES } from "./moves";
import { Eyes, Pose } from "./pose";
import { Spring } from "./spring";
import { Trunk } from "./trunk";

const GROUND = 0.53;
const HALF_H = 0.45;
const FADE = 0.28;
/** Seconds an ordinary blink takes. */
const BLINK = 0.19;
const FEET = ["footFL", "footFR", "footBL", "footBR"];
const FACES: Eyes[] = ["eyes", "shut", "happy", "wince"];

const base = new Vector3();
const lean = new Euler(0, 0, 0, "YXZ");
const turned = new Quaternion();

function clamp(value: number, limit: number): number {
    return Math.max(-limit, Math.min(limit, value));
}

export class Pet {
    readonly name: string;
    readonly holder = new Group();
    readonly delay: number;
    /** Blink now and then. */
    blinks = true;
    private readonly gaze: PaintedEyes;
    private readonly pose = new Pose();
    private readonly before = new Pose();
    private readonly parts = new Map<string, Object3D>();
    private readonly rest = new Map<string, Vector3>();
    private readonly ears = new Spring();
    private readonly tailSide = new Spring();
    private readonly tailLift = new Spring();
    private readonly beard = new Spring();
    private readonly trunk: Trunk | undefined;
    private moveName = "Idle";
    private moveTime = 0;
    private lastHeight = 0;
    private lastTurn = 0;
    private blinkIn: number;
    private blink = 0;
    private blinkTime = BLINK;

    constructor(name: string, x: number, z: number, delay: number, model = petModel(name)) {
        this.name = name;
        this.delay = delay;
        this.blinkIn = 0.6 + Math.random() * 3.5;
        dress(model);
        this.gaze = paintedEyes(name);
        for (const key of ["body", "mouth", "yum", "earL", "earR", "tail", "armL", "armR", "tuft", "beard", ...FEET, ...FACES]) {
            const part = model.getObjectByName(`${name}_${key}`);
            if (part === undefined) continue;
            this.parts.set(key, part);
            this.rest.set(key, part.position.clone());
        }
        for (const key of ["body", ...FEET, ...FACES]) {
            if (!this.parts.has(key)) throw new Error(`${name} is missing ${key}`);
        }
        model.position.set(0, GROUND, 0);
        this.holder.name = name;
        this.holder.position.set(x, 0, z);
        this.holder.add(model);
        const nose = model.getObjectByName(`${name}_trunk`);
        if (nose !== undefined) {
            this.holder.updateMatrixWorld(true);
            this.trunk = new Trunk(nose);
        }
        scene.add(this.holder);
    }

    /** Pose the pet `t` seconds into a move, fading out of the previous one. */
    update(dt: number, move: number, t: number, previous: number, previousT: number): void {
        const p = this.pose;
        p.reset();
        const k = Math.min(1, t / FADE);
        MOVES[move].play(Math.max(0, t), p);
        this.moveName = MOVES[move].name;
        this.moveTime = Math.max(0, t);
        if (k < 1) {
            this.before.reset();
            MOVES[previous].play(previousT, this.before);
            // Whole turns look the same, so never unwind one.
            this.before.turn = this.before.turn % (Math.PI * 2);
            if (this.before.turn > Math.PI) this.before.turn -= Math.PI * 2;
            p.blendFrom(this.before, Math.max(0, k) * Math.max(0, k) * (3 - 2 * Math.max(0, k)));
        }
        this.apply(dt, p);
    }

    private at(key: string): Vector3 {
        return this.rest.get(key)!;
    }

    /** Turn a part about its joint, if this animal has one. */
    private pivot(key: string, x: number, y: number, z: number): void {
        const part = this.parts.get(key);
        if (part !== undefined) part.rotation.set(x, y, z);
    }

    /** Take a pose straight away, with ears, tail and blinks following on. */
    apply(dt: number, p: Pose): void {
        // Lean about the feet, lifting just enough to keep the edges out of the floor.
        const body = this.parts.get("body")!;
        const tall = 1 + p.stretch;
        const wide = 1 - p.stretch * 0.55;
        lean.set(p.nod, p.turn, -p.tilt);
        turned.setFromEuler(lean);
        const clear = Math.max(0, 0.46 * Math.abs(Math.sin(p.nod)) - 0.07) + Math.max(0, 0.48 * Math.abs(Math.sin(p.tilt)) - 0.07);
        base.set(0, HALF_H * tall, 0).applyQuaternion(turned);
        const height = p.hop + clear - p.sink * 0.07;
        body.quaternion.copy(turned);
        body.scale.set(wide, tall, wide);
        body.position.set(base.x + p.slide, base.y - HALF_H + height, base.z);

        for (let i = 0; i < 4; i++) {
            const foot = this.parts.get(FEET[i])!;
            const home = this.at(FEET[i]);
            const side = i % 2 === 0 ? 1 : -1;
            const front = i < 2 ? 1 : -1;
            const out = 1 + p.splay * 0.2;
            let x = home.x * out;
            let y = home.y + p.hop + p.lift[i];
            let z = home.z * out + p.swing[i] + front * p.splay * 0.05;
            let pitch = -p.lift[i] * front * 4 - p.swing[i] * 0.6;
            // Feet follow full spins but stay planted for small turns.
            const swivel = Math.abs(p.turn) > 0.8 || p.hop > 0.2 ? p.turn : p.turn * 0.25;
            const c = Math.cos(swivel);
            const s = Math.sin(swivel);
            const rx = x * c + z * s;
            z = z * c - x * s;
            x = rx;
            let roll = 0;
            if (i === 0 && p.wave > 0 && !this.parts.has("armL")) {
                // Paw up beside the cheek, beans forward.
                x += (0.6 - x) * p.wave + p.wag * 0.06;
                y += (0.16 - home.y) * p.wave;
                z += (0.44 - z) * p.wave;
                pitch += (-1.45 - pitch) * p.wave;
                roll = -p.wag * 0.32 - 0.15 * p.wave;
            }
            foot.position.set(x + p.slide * 0.3, y, z);
            foot.rotation.set(pitch, swivel, roll * side);
        }

        // Ears and tail trail behind the body's motion.
        const rise = dt > 0 ? (height + base.y - this.lastHeight) / dt : 0;
        const whirl = dt > 0 ? (p.turn - this.lastTurn) / dt : 0;
        this.lastHeight = height + base.y;
        this.lastTurn = p.turn;
        const drag = clamp(rise * 0.17, 0.5);
        const flop = this.ears.step(p.ears + drag, dt, 260, 15);
        const sway = this.tailSide.step(p.tail + clamp(-whirl * 0.05, 0.6), dt, 170, 12);
        const lift = this.tailLift.step(p.tailUp - drag * 0.8, dt, 190, 12);
        const swing = this.beard.step(drag, dt, 200, 9);
        for (const side of [1, -1]) {
            this.pivot(side > 0 ? "earL" : "earR", -flop * 0.35, 0, -side * flop * 0.6);
            const arm = this.parts.get(side > 0 ? "armL" : "armR");
            if (arm === undefined) continue;
            let raise = p.arms * 0.85 + drag * 0.6;
            if (side > 0) raise += p.wave * 1.25 + p.wag * 0.3;
            if (this.name === "beetle") arm.rotation.set(0, side * Math.max(0, raise) * 0.25, side * Math.max(0, raise) * 0.4);
            else arm.rotation.set(0, 0, side * raise);
        }
        this.pivot("tail", -lift * 0.5, 0, sway * 0.8);
        this.pivot("tuft", -flop * 0.12, 0, sway * 0.12);
        if (this.trunk !== undefined) this.trunk.update(dt, this.moveName, this.moveTime, p.nod + p.sink * 0.1, drag, clamp(-whirl * 0.12, 0.9));
        this.pivot("beard", swing * 0.7, 0, -sway * 0.3);

        this.face(dt, p);
    }

    /** Blink right now, as slowly as asked. */
    blinkNow(seconds = BLINK): void {
        this.blink = this.blinkTime = seconds;
    }

    private face(dt: number, p: Pose): void {
        if (this.blinks) this.blinkIn -= dt;
        if (this.blinkIn <= 0) {
            this.blinkNow();
            this.blinkIn = Math.random() < 0.2 ? 0.3 : 1.6 + Math.random() * 3.4;
        }
        this.blink = Math.max(0, this.blink - dt);
        // Lids squash the eye part way, then the closed-eye curve takes over.
        const lid = Math.sin((this.blink / this.blinkTime) * Math.PI);
        const face = p.eyes === "eyes" && lid > 0.55 ? "shut" : p.eyes;
        for (const key of FACES) this.parts.get(key)!.visible = key === face;
        this.parts.get("eyes")!.scale.set(1 + lid * 0.06, 1 - lid * 0.6, 1);
        this.gaze.look(p.lookX, p.lookY, p.pupil);
        const open = this.parts.get("yum");
        const mouth = this.parts.get("mouth");
        if (open !== undefined) {
            open.visible = p.mouth;
            if (mouth !== undefined) mouth.visible = !p.mouth;
        } else if (mouth !== undefined) {
            // Beaks: the lower half drops open.
            mouth.rotation.x = p.mouth ? 0.34 : 0;
        }
    }
}
