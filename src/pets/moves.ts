import { Pose } from "./pose";

const TAU = Math.PI * 2;
/** Seconds each move plays for. */
export const MOVE_TIME = 3;

export type Emote = "none" | "zzz" | "heart" | "note" | "drop" | "question" | "star" | "crumb" | "puff";
export type Move = { name: string; emote: Emote; play: (t: number, p: Pose) => void };

function ramp(t: number, from: number, to: number): number {
    const k = Math.max(0, Math.min(1, (t - from) / (to - from)));
    return k * k * (3 - 2 * k);
}

/** Up over `a..b`, held, then back down over `c..d`. */
function hold(t: number, a: number, b: number, c: number, d: number): number {
    return ramp(t, a, b) * (1 - ramp(t, c, d));
}

/** A wobble that starts strong and settles. */
function settle(t: number, speed: number, fade: number): number {
    return t < 0 ? 0 : Math.sin(t * speed) * Math.exp(-t * fade);
}

function breathe(t: number, p: Pose): void {
    const s = Math.sin(t * TAU * 0.67);
    p.stretch += s * 0.022;
    p.ears += s * 0.035;
}

/** One hop: crouch, leap, land with a squish. `c` runs 0 to 1. */
function leap(c: number, height: number, p: Pose): void {
    p.stretch += -0.2 * hold(c, 0, 0.14, 0.17, 0.25);
    const air = Math.max(0, Math.min(1, (c - 0.2) / 0.46));
    p.hop += 4 * height * air * (1 - air);
    p.stretch += 0.17 * hold(c, 0.19, 0.27, 0.34, 0.52);
    p.stretch -= 0.24 * settle(c - 0.66, 15, 8.5);
    const dangle = hold(c, 0.2, 0.32, 0.52, 0.66);
    for (let i = 0; i < 4; i++) {
        p.lift[i] -= dangle * 0.03;
        p.swing[i] += dangle * (i < 2 ? 0.07 : -0.07);
    }
    p.arms += dangle;
}

function idle(t: number, p: Pose): void {
    breathe(t, p);
    p.tail = Math.sin(t * TAU * 1.0) * 0.22;
    p.tilt = Math.sin(t * TAU * 0.333) * 0.03;
    p.lookX = 0.7 * (hold(t, 0.7, 0.85, 1.4, 1.55) - hold(t, 1.8, 1.95, 2.5, 2.65));
    p.ears += 0.3 * settle(t - 1.6, 26, 7);
}

function walk(t: number, p: Pose): void {
    const a = t * TAU * 2;
    const s = Math.sin(a);
    p.hop = Math.abs(Math.cos(a)) * 0.045;
    p.stretch = Math.abs(Math.cos(a)) * 0.05 - 0.03;
    p.tilt = s * 0.085;
    p.turn = s * 0.07;
    for (let i = 0; i < 4; i++) {
        const side = i === 0 || i === 3 ? 1 : -1;
        p.swing[i] = side * s * 0.1;
        p.lift[i] = Math.max(0, side * Math.cos(a)) * 0.085;
    }
    p.tail = -s * 0.35;
    p.arms = 0.2 + 0.2 * s;
}

function run(t: number, p: Pose): void {
    const a = t * TAU * 3;
    const s = Math.sin(a);
    p.hop = Math.max(0, s) * 0.17;
    p.stretch = s * 0.085;
    p.nod = 0.09 + Math.cos(a) * 0.13;
    for (let i = 0; i < 4; i++) {
        const b = a + (i < 2 ? 0 : 2.3) + (i % 2) * 0.35;
        p.swing[i] = Math.cos(b) * 0.17;
        p.lift[i] = Math.max(0, Math.sin(b)) * 0.1;
    }
    p.ears = 0.4;
    p.tail = Math.sin(a) * 0.25;
    p.tailUp = 0.3;
    p.arms = 0.5 + s * 0.5;
    p.mouth = true;
}

function jump(t: number, p: Pose): void {
    const c = t % 1;
    leap(c, 0.62, p);
    const up = c > 0.22 && c < 0.7;
    p.nod = -0.12 * hold(c, 0.2, 0.3, 0.4, 0.6) + 0.1 * hold(c, 0.45, 0.6, 0.66, 0.8);
    p.mouth = up;
    if (up) p.eyes = "happy";
}

function sleep(t: number, p: Pose): void {
    const s = Math.sin(t * TAU * 0.333 - 1.2);
    p.sink = 1;
    p.splay = 0.8;
    p.stretch = -0.05 + s * 0.05;
    p.nod = 0.07 + s * 0.025;
    p.tilt = 0.05;
    p.ears = 0.45 - s * 0.06;
    p.tail = 0.35;
    p.tailUp = -0.35;
    p.eyes = "shut";
}

function lookAround(t: number, p: Pose): void {
    breathe(t, p);
    const left = hold(t, 0.12, 0.45, 1.15, 1.45);
    const right = hold(t, 1.45, 1.8, 2.45, 2.85);
    p.turn = left * 0.72 - right * 0.72;
    p.lookX = hold(t, 0, 0.12, 1.0, 1.25) - hold(t, 1.3, 1.45, 2.35, 2.6);
    p.lookY = 0.3 * (left + right);
    p.tilt = left * 0.06 - right * 0.06;
    p.stretch += 0.05 * (left + right);
    p.ears = -0.25 * (left + right);
    p.tail = Math.sin(t * TAU * 1.3) * 0.2;
}

function sniff(t: number, p: Pose): void {
    const c = t % 1.5;
    const busy = hold(c, 0.05, 0.25, 1.15, 1.45);
    p.nod = busy * (0.24 + 0.055 * Math.sin(c * TAU * 6));
    p.stretch = busy * 0.028 * Math.sin(c * TAU * 6);
    p.turn = Math.sin(t * TAU * 0.333) * 0.34;
    p.lookY = -0.9 * busy;
    p.tail = Math.sin(t * TAU * 2.6) * 0.32;
    p.tailUp = 0.25;
    p.ears = -0.12;
}

function shake(t: number, p: Pose): void {
    const c = t % 1.5;
    const power = hold(c, 0.05, 0.3, 0.85, 1.2);
    const s = Math.sin(c * TAU * 6.5);
    p.tilt = s * 0.23 * power;
    p.turn = Math.sin(c * TAU * 6.5 + 0.9) * 0.24 * power;
    p.stretch = -0.05 * power;
    p.ears = power * (0.5 + 0.45 * Math.sin(c * TAU * 6.5 + 1.8));
    p.arms = power * 0.6;
    p.tail = Math.sin(c * TAU * 6.5 + 2.4) * 0.6 * power;
    p.eyes = power > 0.25 ? "wince" : "eyes";
}

function wave(t: number, p: Pose): void {
    const up = hold(t, 0.1, 0.4, 2.5, 2.85);
    breathe(t, p);
    p.wave = up;
    p.wag = up * Math.sin(t * TAU * 2.4);
    p.tilt = -0.11 * up + 0.03 * p.wag;
    p.nod = -0.12 * up;
    p.tail = Math.sin(t * TAU * 2.4) * 0.35;
    p.mouth = up > 0.5;
    p.eyes = hold(t, 0.8, 0.9, 1.7, 1.8) > 0.5 ? "happy" : "eyes";
}

function scared(t: number, p: Pose): void {
    p.slide = Math.sin(t * TAU * 15) * 0.011;
    p.tilt = Math.sin(t * TAU * 13) * 0.012;
    p.sink = 0.75;
    p.stretch = -0.09 + Math.sin(t * TAU * 1.2) * 0.015;
    p.nod = -0.09;
    p.ears = 0.75;
    p.tailUp = -0.7;
    p.pupil = 0.72;
    p.lookX = Math.sin(t * TAU * 0.66) > 0 ? 0.6 : -0.6;
    p.splay = -0.25;
}

function eat(t: number, p: Pose): void {
    const c = t % 1.5;
    const down = hold(c, 0.05, 0.3, 0.62, 0.85);
    p.nod = down * (0.4 + 0.05 * Math.sin(c * TAU * 5));
    p.lookY = -down;
    const chew = hold(c, 0.8, 0.9, 1.4, 1.5);
    p.stretch = chew * 0.05 * Math.sin(c * TAU * 4.5);
    p.tilt = chew * 0.05 * Math.sin(c * TAU * 2.25);
    p.eyes = chew > 0.3 ? "happy" : "eyes";
    p.mouth = c > 0.3 && c < 0.62;
    p.tail = Math.sin(t * TAU * 2.7) * 0.35;
    p.tailUp = 0.2;
}

function dance(t: number, p: Pose): void {
    const beat = t * 2;
    const c = beat % 1;
    const side = Math.floor(beat) % 2 === 0 ? 1 : -1;
    const sway = Math.sin(beat * Math.PI + Math.PI / 2);
    p.hop = 4 * 0.13 * c * (1 - c);
    p.stretch = 0.09 * Math.sin(c * Math.PI) - 0.11 * hold(c, 0, 0.05, 0.08, 0.22);
    p.tilt = sway * 0.19;
    p.turn = -sway * 0.24;
    p.arms = 0.65 + 0.45 * sway;
    p.lift[side > 0 ? 0 : 1] = Math.sin(c * Math.PI) * 0.09;
    p.lift[side > 0 ? 3 : 2] = Math.sin(c * Math.PI) * 0.05;
    p.tail = sway * 0.55;
    p.ears = 0.12 - 0.2 * Math.sin(c * Math.PI);
    p.eyes = Math.floor(beat) % 4 === 3 ? "eyes" : "happy";
    p.mouth = true;
}

function positive(t: number, p: Pose): void {
    const s = Math.sin(t * TAU * 1.67);
    p.nod = 0.09 + s * 0.17;
    p.hop = Math.max(0, -s) * 0.07;
    p.stretch = -s * 0.05;
    p.tail = Math.sin(t * TAU * 3.33) * 0.5;
    p.arms = 0.4 - s * 0.4;
    p.eyes = "happy";
    p.mouth = true;
}

function negative(t: number, p: Pose): void {
    const s = Math.sin(t * TAU * 1.67);
    const on = hold(t, 0, 0.2, 2.6, 2.95);
    p.turn = s * 0.36 * on;
    p.tilt = -s * 0.05 * on;
    p.nod = 0.06 * on;
    p.stretch = -0.03 * on;
    p.ears = 0.3 * on;
    p.tailUp = -0.35 * on;
    p.eyes = on > 0.4 ? "shut" : "eyes";
}

function headTilt(t: number, p: Pose): void {
    breathe(t, p);
    const a = hold(t, 0.1, 0.38, 1.2, 1.45);
    const b = hold(t, 1.5, 1.78, 2.6, 2.9);
    p.tilt = (a - b) * 0.27;
    p.turn = (b - a) * 0.12;
    p.ears = -0.2 * (a + b);
    p.pupil = 1 + 0.07 * (a + b);
    p.lookY = 0.35 * (a + b);
    p.tail = Math.sin(t * TAU * 1.3) * 0.2;
}

function dig(t: number, p: Pose): void {
    const a = t * TAU * 4;
    const s = Math.sin(a);
    p.nod = 0.3 + 0.03 * Math.abs(s);
    p.tilt = s * 0.05;
    p.lookY = -0.9;
    p.swing[0] = 0.1 + s * 0.13;
    p.swing[1] = 0.1 - s * 0.13;
    p.lift[0] = Math.max(0, Math.cos(a)) * 0.1;
    p.lift[1] = Math.max(0, -Math.cos(a)) * 0.1;
    p.tail = Math.sin(t * TAU * 3) * 0.45;
    p.tailUp = 0.35;
    p.arms = 0.4 + 0.4 * s;
}

function sneeze(t: number, p: Pose): void {
    // Ah... ah...
    const build = 0.45 * hold(t, 0.25, 0.45, 0.5, 0.65) + hold(t, 0.75, 1.15, 1.32, 1.38);
    p.nod = -0.26 * build;
    p.stretch = 0.12 * build;
    p.ears = -0.3 * build;
    // ...CHOO!
    const s = t - 1.36;
    if (s > 0) {
        p.nod += 0.46 * Math.exp(-s * 5) * Math.min(1, s * 22);
        p.stretch -= 0.24 * Math.exp(-s * 5.5) * Math.cos(s * 14);
        p.hop = Math.max(0, 0.11 * Math.sin(Math.min(1, s / 0.22) * Math.PI));
        p.ears += 0.9 * Math.exp(-s * 4) * Math.min(1, s * 20);
        p.tail = settle(s, 22, 3) * 0.6;
        p.turn = 0.12 * hold(s, 0.7, 0.8, 1.2, 1.4) * Math.sin(s * TAU * 4);
    }
    if (s > -0.6 && s <= 0) p.eyes = "shut";
    if (s > 0 && s < 0.5) p.eyes = "wince";
    p.mouth = (s > -0.45 && s < 0.22);
}

function spin(t: number, p: Pose): void {
    const c = t % 1.5;
    p.turn = -0.3 * hold(c, 0, 0.18, 0.2, 0.36) + TAU * ramp(c, 0.22, 0.86);
    const k = Math.max(0, Math.min(1, (c - 0.2) / 0.56));
    p.hop = 4 * 0.3 * k * (1 - k);
    p.stretch = -0.13 * hold(c, 0, 0.16, 0.18, 0.26) + 0.1 * hold(c, 0.22, 0.34, 0.55, 0.74) - 0.17 * settle(c - 0.76, 15, 7);
    p.arms = hold(c, 0.2, 0.3, 0.7, 0.85) * 1.1;
    p.tilt = 0.09 * settle(c - 0.86, 13, 5);
    p.ears = 0.55 * hold(c, 0.22, 0.4, 0.7, 0.9);
    p.eyes = c > 0.2 && c < 1.15 ? "happy" : "eyes";
    p.mouth = c > 0.2 && c < 0.95;
}

function hurt(t: number, p: Pose): void {
    const c = t % 1.5;
    const hit = Math.min(1, c * 18) * Math.exp(-c * 3.4);
    p.nod = -0.3 * hit;
    p.tilt = 0.24 * hit + settle(c, 32, 5) * 0.09;
    p.slide = -0.05 * hit;
    p.hop = 0.12 * Math.max(0, Math.sin(Math.min(1, c / 0.26) * Math.PI));
    p.stretch = -0.16 * hit * Math.cos(c * 17);
    p.ears = 0.8 * hit + 0.2;
    p.tailUp = -0.4;
    p.arms = hit;
    p.eyes = c < 0.8 ? "wince" : "eyes";
    p.mouth = c < 0.3;
    p.pupil = 0.92;
}

function hover(t: number, p: Pose): void {
    const s = Math.sin(t * TAU * 0.667);
    p.hop = 0.36 + s * 0.075;
    p.tilt = Math.sin(t * TAU * 0.333) * 0.1;
    p.nod = 0.03 + Math.cos(t * TAU * 0.667) * 0.05;
    p.stretch = 0.03 - s * 0.02;
    for (let i = 0; i < 4; i++) {
        p.swing[i] = Math.sin(t * TAU * 1.33 + i * 1.7) * 0.05;
        p.lift[i] = -0.035;
    }
    p.arms = 0.6 + 0.6 * Math.sin(t * TAU * 5);
    p.ears = 0.12 - s * 0.16;
    p.tail = Math.sin(t * TAU * 1) * 0.3;
}

function loaf(k: number, p: Pose): void {
    p.sink = k;
    p.splay = k;
    p.stretch -= 0.06 * k;
    p.nod += 0.05 * k;
    p.ears += 0.28 * k;
    p.tailUp -= 0.25 * k;
}

function lieDown(t: number, p: Pose): void {
    // Two little steps in place, then a soft flop.
    const circle = 1 - ramp(t, 0.7, 0.85);
    p.lift[0] = circle * Math.max(0, Math.sin(t * TAU * 2.8)) * 0.07;
    p.lift[1] = circle * Math.max(0, -Math.sin(t * TAU * 2.8)) * 0.07;
    p.tilt = circle * Math.sin(t * TAU * 2.8) * 0.06;
    loaf(ramp(t, 0.8, 1.15), p);
    p.stretch -= 0.12 * settle(t - 1.12, 13, 4.5);
    p.stretch += ramp(t, 1.6, 2) * Math.sin(t * TAU * 0.667) * 0.02;
    p.tail = Math.sin(t * TAU * 0.9) * 0.3;
    p.eyes = t > 1.1 && t < 2.1 ? "happy" : "eyes";
}

function getUp(t: number, p: Pose): void {
    loaf(1 - ramp(t, 0.35, 0.6), p);
    // A long bow of a stretch, a wiggle, and up with a hop.
    const bow = hold(t, 0.4, 0.75, 1.15, 1.45);
    p.nod += 0.27 * bow;
    p.stretch += 0.07 * bow;
    p.swing[0] = p.swing[1] = 0.13 * bow;
    p.tailUp += 0.6 * bow;
    p.tail = Math.sin(t * TAU * 3) * 0.3 * bow;
    if (t > 1.75) leap((t - 1.75) / 0.85, 0.24, p);
    p.eyes = t > 0.45 && t < 1.35 ? "shut" : t > 1.9 && t < 2.5 ? "happy" : "eyes";
    p.mouth = bow > 0.6;
}

/** The running order. */
export const MOVES: Move[] = [
    { name: "Jump", emote: "none", play: jump },
    { name: "Sleep", emote: "zzz", play: sleep },
    { name: "Look Around", emote: "none", play: lookAround },
    { name: "Sniff", emote: "none", play: sniff },
    { name: "Shake", emote: "none", play: shake },
    { name: "Wave", emote: "none", play: wave },
    { name: "Scared", emote: "drop", play: scared },
    { name: "Idle", emote: "none", play: idle },
    { name: "Walk", emote: "none", play: walk },
    { name: "Run", emote: "none", play: run },
    { name: "Eat", emote: "crumb", play: eat },
    { name: "Dance", emote: "note", play: dance },
    { name: "Positive", emote: "heart", play: positive },
    { name: "Negative", emote: "none", play: negative },
    { name: "Head Tilt", emote: "question", play: headTilt },
    { name: "Dig", emote: "crumb", play: dig },
    { name: "Sneeze", emote: "puff", play: sneeze },
    { name: "Spin", emote: "none", play: spin },
    { name: "Hurt", emote: "star", play: hurt },
    { name: "Hover", emote: "none", play: hover },
    { name: "Lie Down", emote: "none", play: lieDown },
    { name: "Get Up", emote: "none", play: getUp },
];
