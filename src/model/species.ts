import { Vector3 } from "three";
import { at, atProfile, cut, ellipse, polygon, extrude, fillet, Frame, poly, wedge } from "clay/modeling";
import { band, bodyFront, bodyTop, HALF_D, patch, pillow, xy } from "./body";
import { eyes } from "./eyes";
import { ball, BLUSH, CREAM, Critter, INK, p3, PINK, WHITE } from "./critter";

const NAVY = 0x3b3a52;
const SIDES = [1, -1];

// Back row

function clownfish(): Critter {
    const c = new Critter("clownfish", 0xff8f3f);
    c.stripe(NAVY, -0.13, 0.21, -1, 0.009);
    c.stripe(WHITE, -0.09, 0.17, -1, 0.017);
    eyes(c);
    c.smile();
    c.blush(0xff6f61);
    c.wings(0xffa04d, NAVY, 0.26, 20);
    c.sculpt.joint("tuft", "body", 0, -0.05, 0.42);
    c.add("tuft", NAVY, at(ball(0.1, 0.46, 0.26), { y: 0.0, z: 0.46, rx: -10 }));
    c.sculpt.joint("tail", "body", 0, HALF_D - 0.04, 0);
    c.add("tail", 0xffa04d, at(ball(0.1, 0.2, 0.18), { y: 0.5, z: 0 }));
    for (const s of SIDES) c.add("tail", 0xffa04d, at(ball(0.09, 0.2, 0.34), { y: 0.62, z: s * 0.12, rx: s * -38 }));
    c.feet(0xff9f4a);
    return c;
}

function giraffe(): Critter {
    const c = new Critter("giraffe", 0xffcf52);
    const brown = 0xd9843f;
    eyes(c);
    c.muzzle(0xf0a55a, 0.31, 0.2, 0.12, -0.17);
    for (const s of SIDES) c.dot("body", 0xb8682f, s * 0.05, -0.125, 0.03, 0.022, 0.014);
    c.smile(-0.18, 0.09);
    c.blush(0xff9a72);
    c.sideEars(0xffcf52, 0xffb9a0, 0.23, 8, 0.27);
    for (const s of SIDES) {
        c.cord("body", 0xffcf52, p3([s * 0.13, -0.15, 0.4], [s * 0.135, -0.15, 0.5], [s * 0.14, -0.15, 0.58]), 0.062);
        c.add("body", brown, at(ball(0.115, 0.115, 0.115), { x: s * 0.14, y: -0.15, z: 0.62 }));
    }
    for (const side of ["left", "right"]) {
        const view = side === "left" ? "left" : "right";
        const f = side === "left" ? 1 : -1;
        c.spot(view, brown, f * 0.12, 0.16, 0.22, 0.24, 20);
        c.spot(view, brown, f * -0.14, -0.04, 0.17, 0.18, -15);
        c.spot(view, brown, f * 0.15, -0.2, 0.2, 0.17, 10);
    }
    c.spot("top", brown, 0.16, 0.18, 0.2, 0.17, 25);
    c.spot("top", brown, -0.14, 0.05, 0.16, 0.19, -20);
    c.tuftTail(0xffcf52, brown);
    c.feet(0xffcf52, { beans: 0xd98a5a });
    return c;
}

function monkey(): Critter {
    const c = new Critter("monkey", 0xc97a4a);
    const peach = 0xffcfa3;
    const mask = poly(xy([-0.4, -0.33], [0.4, -0.33], [0.42, 0.1], [0.3, 0.24], [0.13, 0.23], [0, 0.15], [-0.13, 0.23], [-0.3, 0.24], [-0.42, 0.1]), 0.07);
    c.add("body", peach, patch("front", mask, 0.012));
    c.flapEars(0xc97a4a, peach, 0.3, 0.33, 0.46, 0.06, 0, -0.08);
    eyes(c);
    for (const s of SIDES) c.dot("body", 0xb06a44, s * 0.022, -0.105, 0.018, 0.016, 0.012, "matte", 0.012);
    c.smile(-0.17, 0.1);
    c.blush(0xff9a86, 0.345);
    c.tuft(0xa9603a);
    c.curlTail(0xc97a4a, 0xa9603a);
    c.feet(peach, { beans: 0xe59a78 });
    return c;
}

function pig(): Critter {
    const c = new Critter("pig", 0xffa9c4);
    eyes(c);
    c.snout(0xff8bb0, 0xc9527c);
    c.blush(0xff7d9f);
    c.pointyEars(0xffa9c4, 0xff86a8, 0.3, 0.27, 30, 0xffa9c4, 34, 0.3);
    c.pigTail(0xff8bb0);
    c.feet(0xff94b6);
    return c;
}

function boar(): Critter {
    const c = new Critter("boar", 0xb9683f);
    for (const y of [-0.12, 0.08, 0.28]) c.stripe(0xe09a62, y - 0.04, y + 0.04, 0.02, 0.012);
    eyes(c);
    c.snout(0xe08d62, 0x7a3d28, 0.3, 0.19);
    for (const s of SIDES) c.cord("body", CREAM, p3([s * 0.12, -0.5, -0.235], [s * 0.185, -0.545, -0.245], [s * 0.215, -0.55, -0.185]), 0.07, 0.036, "gloss");
    c.blush(0xf08a68, 0.38);
    c.pointyEars(0xb9683f, 0xf0a988, 0.22, 0.22, 24, 0x8a4a2e, 10);
    c.tuft(0x8a4a2e, -0.2, 1.1);
    c.tuftTail(0xb9683f, 0x8a4a2e, 0.05);
    c.feet(0x8a4a2e);
    return c;
}

function polarbear(): Critter {
    const c = new Critter("polarbear", 0xf8f7fb);
    eyes(c);
    c.muzzle(0xffffff, 0.31, 0.21);
    c.nose(INK, -0.115);
    c.omega(-0.175);
    c.blush(0xffb0bd);
    c.roundEars(0xf8f7fb, 0xffc4cf, 0.23);
    c.puffTail(0xffffff);
    c.feet(0xf1f0f7, { beans: PINK });
    return c;
}

function squirrel(): Critter {
    const c = new Critter("squirrel", 0xe07a45);
    c.belly(CREAM, 0.7, 0.42, -0.42);
    eyes(c);
    c.muzzle(CREAM, 0.29, 0.18, 0.075, -0.175);
    c.nose(0x7a3b2a, -0.12, 0.075, 0.052);
    c.omega(-0.17, 0.066);
    c.teeth(-0.222);
    c.blush(0xff8f73);
    c.pointyEars(0xe07a45, 0xffc49a, 0.2, 0.28, 12, 0xb8562c);
    c.tuft(0xb8562c, -0.25, 0.95);
    c.bushyTail([0xe07a45, 0xe07a45, 0xe07a45, 0xe88a52, CREAM], 0.42, [[0, 0.42, -0.26], [0, 0.64, -0.2], [0, 0.72, 0.1], [0, 0.66, 0.42], [0, 0.72, 0.66], [0, 0.9, 0.7]], 0.5);
    c.feet(0xb8562c, { beans: PINK });
    return c;
}

function platypus(): Critter {
    const c = new Critter("platypus", 0x9c5145);
    const bill = 0xffa53f;
    eyes(c);
    c.beak(bill, 0.4, 0.105, 0.2, -0.155);
    for (const s of SIDES) c.add("body", 0xd97a26, at(ball(0.03, 0.03, 0.02), { x: s * 0.045, y: -0.6, z: -0.105 }));
    c.smirk(0.17, -0.135, 0.235, -0.095, 0.02);
    c.blush(0xe8786a);
    c.tuft(0x7f3e36);
    c.paddleTail(bill, 0.32, 0.42);
    c.feet(bill, { toes: 0xffb254 });
    return c;
}

function tapir(): Critter {
    const c = new Critter("tapir", 0x4a4760);
    c.stripe(WHITE, -0.02, 1, -1, 0.012);
    c.line = 0xd9d3ea;
    eyes(c);
    c.cord("body", 0x625c80, p3([0, -0.41, -0.04], [0, -0.53, -0.07], [0, -0.6, -0.14], [0, -0.63, -0.18]), 0.21, 0.16);
    c.add("body", PINK, at(ball(0.095, 0.04, 0.07), { y: -0.7, z: -0.185, rx: -14 }));
    c.smile(-0.29, 0.17);
    c.blush(0xff8fa5, 0.375, -0.15);
    c.roundEars(WHITE, 0x4a4760, 0.23);
    c.puffTail(WHITE, 0.15);
    c.feet(0x3c394f, { beans: PINK });
    return c;
}

// Second row

function tiger(): Critter {
    const c = new Critter("tiger", 0xff9d3f);
    c.belly(WHITE, 0.78, 0.4, -0.42);
    for (const y of [0.0, 0.2]) c.stripe(NAVY, y - 0.045, y + 0.045, -0.06, 0.012);
    eyes(c);
    c.muzzle(WHITE, 0.31, 0.2);
    c.nose(0x3b2b38, -0.115, 0.082, 0.056);
    c.omega(-0.17);
    c.wedges(NAVY, [[0, 0.5, 0, 0.2, 0.08], [0.125, 0.5, 0.095, 0.27, 0.062], [0.58, 0.2, 0.385, 0.165, 0.07], [0.58, 0.05, 0.4, 0.035, 0.065], [0.58, -0.28, 0.36, -0.265, 0.065]]);
    c.blush(0xff8a70);
    c.roundEars(0xff9d3f, 0xffd9b8, 0.25);
    c.curlTail(0xff9d3f, WHITE);
    c.feet(0xffa850, { beans: PINK });
    return c;
}

function lion(): Critter {
    const c = new Critter("lion", 0xffc64a);
    const mane = 0xd9703a;
    // Two rings of tufts around the face, big puffs behind small ones.
    for (const [count, rx, rz, size, y, shift] of [[13, 0.5, 0.46, 0.27, -0.2, 0], [12, 0.47, 0.435, 0.2, -0.33, 0.5]]) {
        const rim = (a: number): number[] => [Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.62) * rx, Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.62) * rz];
        // Walk the outline in small steps so the tufts sit evenly, corners and sides alike.
        const walked: number[] = [0];
        for (let k = 1; k <= 720; k++) {
            const from = rim(((k - 1) / 360) * Math.PI);
            const to = rim((k / 360) * Math.PI);
            walked.push(walked[k - 1] + Math.hypot(to[0] - from[0], to[1] - from[1]));
        }
        for (let i = 0; i < count; i++) {
            const goal = ((i + shift) / count) * walked[720];
            const a = (walked.findIndex((d: number): boolean => d >= goal) / 360) * Math.PI;
            const [px, pz] = rim(a);
            c.add("body", size > 0.22 ? 0xc25f31 : mane, at(ball(size, size * 0.9, size * 1.12), { x: px, y, z: pz + 0.02, ry: (a * 180) / Math.PI }));
        }
    }
    eyes(c);
    c.muzzle(0xffe2b0, 0.29, 0.19);
    c.nose(0x9a4a30, -0.115, 0.084, 0.058);
    c.omega(-0.172, 0.072);
    c.blush(0xff9466, 0.315);
    c.roundEars(0xffc64a, 0xffdca8, 0.21, 0.27, 0.42, 20, -0.34);
    c.tuftTail(0xffc64a, mane, 0.07);
    c.feet(0xffce5e, { beans: 0xf08a6a });
    return c;
}

function bunny(): Critter {
    const c = new Critter("bunny", 0xe59b6d);
    c.belly(CREAM, 0.6, 0.34, -0.42);
    eyes(c);
    c.muzzle(0xffe3cc, 0.27, 0.17, 0.07, -0.175);
    c.nose(0xff7f9a, -0.125, 0.07, 0.05);
    c.omega(-0.172, 0.064);
    c.teeth(-0.222);
    c.blush(0xff8f8a);
    c.longEars(0xe59b6d, 0xffb9b4, 0.56, 0.21, 12);
    c.puffTail(WHITE, 0.24);
    c.feet(0xeca67a, { beans: PINK });
    return c;
}

function parrot(): Critter {
    const c = new Critter("parrot", 0xf7504a);
    for (const s of SIDES) c.dot("body", 0xffe9df, s * 0.205, -0.01, 0.33, 0.39, 0.018, "matte", -0.002);
    eyes(c);
    c.hookedBeak(0x4a4262, 0x2f2940, 0.21, 0.19, 0.135, -0.12);
    c.smirk(0.085, -0.17, 0.135, -0.135, 0.018);
    c.blush(0xffb06a, 0.385, -0.2);
    c.wings(0xf7504a, 0x6b5cff, 0.3, 24);
    c.sculpt.joint("tuft", "body", 0, -0.15, 0.42);
    for (const [y, h, lean] of [[-0.24, 0.2, 12], [-0.12, 0.25, -14], [0.0, 0.2, -36]]) c.add("tuft", y === -0.12 ? 0xffb63f : 0xf7504a, at(ball(0.085, 0.12, h), { y, z: 0.5, rx: lean }));
    c.featherTail(0xf7504a, 1.15, 0.1, 0x6b5cff);
    c.feet(0xffc23f, { toes: 0xffcd5e });
    return c;
}

function chick(): Critter {
    const c = new Critter("chick", 0xffd84d);
    eyes(c);
    c.beak(0xff9d2e, 0.15, 0.09, 0.115, -0.12);
    c.smirk(0.05, -0.15, 0.1, -0.118, 0.018);
    c.blush(0xff9f6b, 0.34, -0.15);
    c.wings(0xffcb38, 0xffcb38, 0.25, 34);
    c.tuft(0xffc22e, -0.18, 1.15);
    c.featherTail(0xffcb38, 0.75, 0.06);
    c.feet(0xff9d2e, { toes: 0xffab49, wide: 0.92 });
    return c;
}

function bee(): Critter {
    const c = new Critter("bee", 0xffcd3c);
    c.stripe(NAVY, -0.08, 0.1, -1, 0.012);
    c.stripe(NAVY, 0.25, 0.4, -1, 0.012);
    eyes(c);
    c.smile();
    c.blush(0xff9a5c);
    for (const s of SIDES) {
        const ear = s > 0 ? "earL" : "earR";
        c.sculpt.joint(ear, "body", s * 0.13, -0.28, 0.4);
        c.cord(ear, NAVY, p3([s * 0.13, -0.28, 0.4], [s * 0.15, -0.32, 0.52], [s * 0.2, -0.39, 0.59]), 0.036);
        c.add(ear, NAVY, at(ball(0.105, 0.105, 0.105), { x: s * 0.21, y: -0.4, z: 0.61 }));
        const arm = s > 0 ? "armL" : "armR";
        c.sculpt.joint(arm, "body", s * 0.12, 0.08, 0.42);
        c.add(arm, 0xeaf4ff, at(ball(0.27, 0.1, 0.42), { x: s * 0.27, y: 0.1, z: 0.6, ry: s * 38, rx: -12 }), "gloss");
        c.add(arm, 0xd6e8ff, at(ball(0.19, 0.09, 0.27), { x: s * 0.29, y: 0.2, z: 0.47, ry: s * 66, rx: -12 }), "gloss");
    }
    c.sculpt.joint("tail", "body", 0, 0.43, -0.05);
    c.cord("tail", NAVY, p3([0, 0.44, -0.05], [0, 0.5, -0.05], [0, 0.57, -0.06]), 0.13, 0.03);
    c.feet(NAVY, { wide: 0.85 });
    return c;
}

function donkey(): Critter {
    const c = new Critter("donkey", 0x8f8aa3);
    c.belly(0xe9e4f0, 0.8, 0.34, -0.42);
    eyes(c);
    c.horseMuzzle(0xe4deee, 0x6d647f, 0.4, 0.28);
    c.blush(0xff97ab, 0.39, -0.16);
    c.longEars(0x8f8aa3, 0xff9fb2, 0.48, 0.22, 22, 0.21);
    c.ridge(0x57526b, 5, 0.15, false, -0.3, 0.32);
    c.tuftTail(0x8f8aa3, 0x57526b);
    c.feet(0x6d6780);
    return c;
}

function skunk(): Critter {
    const c = new Critter("skunk", 0x47445c);
    c.line = 0xd9d3ea;
    c.add("body", WHITE, patch("front", poly(xy([-0.13, 0.55], [0.13, 0.55], [0.12, 0.36], [0.065, 0.12], [0, -0.05], [-0.065, 0.12], [-0.12, 0.36]), 0.03), 0.022));
    c.add("body", WHITE, patch("top", poly(xy([-0.13, 0], [0.13, 0], [0.14, 0.55], [-0.14, 0.55])), 0.022));
    eyes(c);
    c.muzzle(WHITE, 0.28, 0.19);
    c.nose(0xff7f9a, -0.12, 0.08, 0.055);
    c.line = INK;
    c.omega(-0.172, 0.07);
    c.line = 0xd9d3ea;
    c.belly(WHITE, 0.62, 0.3, -0.43);
    c.blush(0xff8fa5);
    c.roundEars(0x47445c, 0xa9a2c4, 0.2);
    c.bushyTail([0x47445c, 0x47445c, 0x47445c, WHITE, WHITE], 0.42, [[0, 0.42, -0.26], [0, 0.66, -0.18], [0, 0.74, 0.14], [0, 0.7, 0.46], [0, 0.52, 0.78]], 0.6);
    c.feet(0x3a374d, { beans: PINK });
    return c;
}

function zebra(): Critter {
    const c = new Critter("zebra", 0xf4f1fa);
    for (const y of [-0.04, 0.16, 0.34]) c.stripe(NAVY, y - 0.045, y + 0.045, -0.24, 0.012);
    eyes(c);
    c.line = 0xe9e4f6;
    c.horseMuzzle(0x5c5874, 0x35314a);
    c.line = INK;
    c.wedges(NAVY, [[0, 0.5, 0, 0.12, 0.085], [0.15, 0.5, 0.095, 0.21, 0.07], [0.56, 0.3, 0.3, 0.235, 0.075], [0.58, 0.13, 0.375, 0.1, 0.07], [0.58, -0.02, 0.38, -0.035, 0.062], [0.58, -0.31, 0.27, -0.285, 0.07]]);
    c.blush(0xffa3b4, 0.385, -0.16);
    c.pointyEars(0xf4f1fa, 0xffb9c6, 0.2, 0.25, 20, NAVY);
    c.ridge(NAVY, 6, 0.14, false, -0.36, 0.34);
    c.tuftTail(0xf4f1fa, NAVY);
    c.feet(NAVY);
    return c;
}

// Middle row

function caterpillar(): Critter {
    const c = new Critter("caterpillar", 0x5cc97a);
    c.stripe(0xffd04a, -0.06, 0.1, -0.12, 0.014);
    c.stripe(0xffd04a, 0.24, 0.36, -0.12, 0.014);
    eyes(c);
    c.smile();
    c.blush(0xffb3a0);
    for (const s of SIDES) {
        const ear = s > 0 ? "earL" : "earR";
        c.sculpt.joint(ear, "body", s * 0.14, -0.24, 0.4);
        c.cord(ear, 0x45ad66, p3([s * 0.14, -0.24, 0.4], [s * 0.155, -0.26, 0.5], [s * 0.18, -0.29, 0.57]), 0.07);
        c.add(ear, 0xffd04a, at(ball(0.125, 0.125, 0.125), { x: s * 0.185, y: -0.3, z: 0.6 }));
    }
    c.puffTail(0x5cc97a, 0.17, -0.22);
    c.feet(0x45ad66);
    return c;
}

function cow(): Critter {
    const c = new Critter("cow", WHITE);
    const spot = 0x4a4258;
    c.add("body", spot, patch("front", atProfile(ellipse(0.42, 0.48), { x: 0.31, y: 0.15, rz: -25 }), 0.007));
    c.spot("left", spot, 0.2, -0.02, 0.3, 0.36, 15);
    c.spot("left", spot, -0.06, -0.26, 0.2, 0.16, 0);
    c.spot("right", spot, -0.12, 0.1, 0.32, 0.3, -20);
    c.spot("top", spot, -0.2, 0.16, 0.34, 0.3, 30);
    eyes(c);
    c.snout(0xffb8a6, 0xc96f6c, 0.33, 0.21);
    c.blush(0xffa3a8, 0.385, -0.15);
    c.sideEars(WHITE, 0xffb8b8, 0.25, 10);
    c.horns(0xf2c58c, [[0.16, -0.16, 0.4], [0.19, -0.16, 0.5], [0.17, -0.17, 0.575]], 0.105, 0.055);
    c.tuft(spot, -0.26, 0.9);
    c.tuftTail(WHITE, spot);
    c.feet(0x6b5f74);
    return c;
}

function dog(): Critter {
    const c = new Critter("dog", 0xd08352);
    c.belly(CREAM, 0.62, 0.36, -0.42);
    c.spot("front", CREAM, 0, 0.24, 0.13, 0.5, 0, 0.008);
    eyes(c);
    c.muzzle(CREAM, 0.33, 0.22, 0.105, -0.175);
    c.nose(INK, -0.105, 0.105, 0.07);
    c.omega(-0.175, 0.082);
    c.dot("body", 0xff7f93, 0, -0.245, 0.075, 0.1, 0.036, "matte", 0.004);
    c.blush(0xff9478, 0.385);
    c.flapEars(0x8f4f35, undefined, 0.17, 0.44, 0.49, 0.1, -10);
    c.sculpt.joint("tail", "body", 0, HALF_D - 0.04, 0.05);
    c.cord("tail", 0xd08352, p3([0, 0.42, 0.04], [0, 0.55, 0.14], [0, 0.6, 0.32], [0, 0.56, 0.45]), 0.13, 0.085);
    c.feet(CREAM, { beans: PINK });
    return c;
}

function cat(): Critter {
    const c = new Critter("cat", 0x6f6a86);
    c.line = 0x2c2738;
    eyes(c);
    c.muzzle(0x8d88a6, 0.25, 0.15, 0.055, -0.172);
    c.nose(0xff8fa8, -0.128, 0.066, 0.045);
    c.omega(-0.168, 0.072);
    c.whiskers(0xe3def0);
    c.blush(0xff8fa5, 0.365, -0.17);
    c.pointyEars(0x6f6a86, 0xffa9ba, 0.27, 0.27, 12);
    for (const [x, w] of [[0, 0.045], [0.08, 0.036], [-0.08, 0.036]]) c.add("body", 0x55506a, at(ball(w, 0.2, 0.05), { x, y: -0.3, z: bodyTop(x, -0.3) - 0.004, rx: 14 }));
    c.curlTail(0x6f6a86, 0x8d88a6);
    c.feet(0x7d7895, { beans: PINK });
    return c;
}

function elephant(): Critter {
    const c = new Critter("elephant", 0xb7b3d6);
    eyes(c);
    c.elephantEars(0xb7b3d6, 0xffbccb);
    c.trunk(0xb7b3d6, 0x9a94c0, 0xdcb4d2);
    for (const s of SIDES) c.tusk(WHITE, p3([s * 0.14, -0.44, -0.14], [s * 0.19, -0.56, -0.205], [s * 0.235, -0.67, -0.19]), 0.115, 0.06);
    c.smile(-0.33, 0.25, 0.15);
    c.blush(0xff9db4, 0.375, -0.16);
    c.tuft(0x9f9ac4);
    c.tuftTail(0xb7b3d6, 0x8f8ab4, 0.045);
    c.feet(0xa9a4cc, { toes: 0xe9e4f6 });
    return c;
}

function beaver(): Critter {
    const c = new Critter("beaver", 0xc06a42);
    c.belly(0xe8a878, 0.62, 0.34, -0.42);
    eyes(c);
    c.muzzle(0xf0bb8c, 0.32, 0.19, 0.09, -0.165);
    c.nose(0x5a2f2a, -0.105, 0.105, 0.07);
    c.omega(-0.165, 0.075);
    c.teeth(-0.222);
    c.blush(0xff8a6a, 0.385);
    c.roundEars(0xc06a42, 0xe89a78, 0.18, 0.34, 0.38);
    c.tuft(0x9a4f30, -0.24, 0.85);
    c.paddleTail(0x7f4034, 0.36, 0.52);
    c.feet(0x9a4f30, { beans: 0xf0a08a });
    return c;
}

function mouse(): Critter {
    const c = new Critter("mouse", 0xc6c1da);
    eyes(c);
    c.muzzle(WHITE, 0.25, 0.17, 0.09, -0.17);
    c.nose(0xff7f9a, -0.13, 0.085, 0.062);
    c.omega(-0.182, 0.06);
    c.whiskers(0x9a93b8);
    c.blush(0xff93ac, 0.36, -0.17);
    c.roundEars(0xc6c1da, 0xffa3b8, 0.42, 0.36, 0.38, 30);
    c.sculpt.joint("tail", "body", 0, HALF_D - 0.04, -0.1);
    c.cord("tail", 0xff9db4, p3([0, 0.4, -0.12], [0, 0.6, -0.1], [0, 0.68, 0.1], [0, 0.6, 0.3], [0, 0.66, 0.5]), 0.062, 0.04);
    c.feet(0xff9db4);
    return c;
}

function hamster(): Critter {
    const c = new Critter("hamster", 0xffb978);
    c.belly(WHITE, 0.86, 0.46, -0.42);
    eyes(c);
    for (const s of SIDES) c.bulge(WHITE, s * 0.225, -0.41, -0.19, 0.29, 0.11, 0.25);
    c.muzzle(WHITE, 0.2, 0.15, 0.1, -0.165);
    c.nose(0xff7f9a, -0.125, 0.068, 0.048);
    c.omega(-0.17, 0.052);
    c.teeth(-0.215);
    c.blush(BLUSH, 0.265, -0.17, 0.125, 0.085);
    c.spot("top", 0xe8955a, 0, 0.27, 0.2, 0.9, 0, 0.007);
    c.roundEars(0xffb978, 0xffa3a8, 0.2, 0.33, 0.37);
    c.puffTail(WHITE, 0.13);
    c.feet(0xffc9c0, { wide: 0.9 });
    return c;
}

function goat(): Critter {
    const c = new Critter("goat", 0xfdf8f2);
    eyes(c);
    c.muzzle(0xffd3b0, 0.27, 0.19, 0.09, -0.165);
    c.nose(0xa85c48, -0.12, 0.08, 0.052);
    c.omega(-0.17, 0.062);
    c.sculpt.joint("beard", "body", 0, -0.5, -0.27);
    c.add("beard", 0xfffdf8, at(ball(0.13, 0.11, 0.2), { y: -0.5, z: -0.335 }));
    c.blush(0xffa79a);
    c.sideEars(0xfdf8f2, 0xffc6b0, 0.25, 20);
    c.horns(0x9a5a4a, [[0.13, -0.18, 0.39], [0.16, -0.12, 0.54], [0.2, -0.0, 0.62], [0.22, 0.1, 0.59]], 0.11, 0.06);
    c.tuft(0xffffff, -0.27);
    c.puffTail(WHITE, 0.16, -0.02);
    c.feet(0x8f6a5e);
    return c;
}

// Fourth row

function deer(): Critter {
    const c = new Critter("deer", 0xdd8d58);
    c.belly(CREAM, 0.76, 0.36, -0.42);
    eyes(c);
    c.muzzle(CREAM, 0.27, 0.18, 0.085, -0.17);
    c.nose(0x6a3a30, -0.115, 0.09, 0.062);
    c.omega(-0.172, 0.064);
    c.blush(0xff947c);
    c.sideEars(0xdd8d58, 0xffd0b4, 0.27, -8, 0.27);
    c.antlers(0x9a5a42);
    for (const [x, y] of [[0.2, 0.0], [-0.16, 0.08], [0.05, 0.2], [0.3, 0.24], [-0.28, 0.28]]) c.spot("top", CREAM, x, y, 0.085, 0.085, 0, 0.007);
    for (const s of SIDES) for (const [y, z] of [[0.04, 0.2], [0.24, 0.1], [0.1, 0.0]]) c.spot(s > 0 ? "left" : "right", CREAM, s * y, z, 0.09, 0.09, 0, 0.007);
    c.puffTail(CREAM, 0.17, -0.02);
    c.feet(0x8a5040);
    return c;
}

function penguin(): Critter {
    const c = new Critter("penguin", 0x474a68);
    const face = poly(xy([-0.36, -0.5], [0.36, -0.5], [0.4, 0.08], [0.27, 0.235], [0.1, 0.19], [0, 0.09], [-0.1, 0.19], [-0.27, 0.235], [-0.4, 0.08]), 0.07);
    c.add("body", WHITE, patch("front", face, 0.012));
    eyes(c);
    c.beak(0xffa83a, 0.15, 0.09, 0.12, -0.12);
    c.smirk(0.06, -0.15, 0.115, -0.118, 0.018);
    c.blush(0xffa3a8, 0.305, -0.16);
    c.wings(0x474a68, 0x474a68, 0.3, 46);
    c.tuft(0x5b5f82, -0.2);
    c.featherTail(0x474a68, 0.6, -0.16);
    c.feet(0xffa83a, { toes: 0xffb654 });
    return c;
}

function fox(): Critter {
    const c = new Critter("fox", 0xff9440);
    c.belly(WHITE, 0.84, 0.44, -0.42);
    eyes(c);
    for (const s of SIDES) c.dot("body", WHITE, s * 0.35, -0.17, 0.23, 0.18, 0.05, "matte", -0.012);
    c.muzzle(WHITE, 0.27, 0.17, 0.12, -0.165);
    c.nose(INK, -0.125, 0.09, 0.062);
    c.omega(-0.175, 0.062);
    c.blush(0xff9a86, 0.375, -0.165);
    c.pointyEars(0xff9440, 0xffe3cc, 0.27, 0.32, 14, 0x5a3440);
    c.bushyTail([0xff9440, 0xff9440, 0xff9440, CREAM], 0.44, [[0, 0.42, -0.26], [0, 0.66, -0.2], [0, 0.8, 0.06], [0.03, 0.82, 0.34], [0.06, 0.74, 0.66]], 0.42);
    c.feet(0x5a3440, { beans: PINK });
    return c;
}

function crab(): Critter {
    const c = new Critter("crab", 0xff6a4a);
    c.belly(0xffa07a, 0.7, 0.3, -0.42);
    eyes(c);
    for (const s of SIDES) c.cord("body", 0xe5523a, p3([s * 0.16, -0.2, 0.36], [s * 0.172, -0.23, 0.45], [s * 0.183, -0.255, 0.53]), 0.13);
    c.smile(0.03, 0.12);
    c.blush(0xffb09a, 0.27, 0.05);
    for (const s of SIDES) {
        const arm = s > 0 ? "armL" : "armR";
        c.sculpt.joint(arm, "body", s * 0.46, -0.1, -0.08);
        c.cord(arm, 0xe5523a, p3([s * 0.45, -0.1, -0.1], [s * 0.58, -0.14, -0.1], [s * 0.66, -0.18, 0.0]), 0.11);
        const claw = cut(ball(0.34, 0.24, 0.36), at(wedge("bite", 0.2, 1, 0.3), { x: -s * 0.045, z: 0.3, rx: 180 }));
        c.add(arm, 0xff6a4a, at(claw, { x: s * 0.68, y: -0.19, z: 0.17, ry: s * 14 }));
        for (const [y, z] of [[0.02, -0.3], [0.2, -0.3]]) c.cord("body", 0xe5523a, p3([s * 0.44, y, z], [s * 0.57, y, z + 0.03], [s * 0.63, y, z - 0.12]), 0.085, 0.05);
    }
    c.feet(0xe5523a, { wide: 0.9 });
    return c;
}

function panda(): Critter {
    const c = new Critter("panda", WHITE);
    c.stripe(NAVY, -0.14, 0.13, -1, 0.012);
    for (const s of SIDES) c.dot("body", NAVY, s * 0.222, -0.025, 0.34, 0.4, 0.024, "matte", -0.001, s * 22);
    c.line = 0xf4eefb;
    eyes(c);
    c.line = INK;
    c.muzzle(0xffffff, 0.27, 0.17, 0.07, -0.18);
    c.nose(INK, -0.135, 0.084, 0.056);
    c.omega(-0.185, 0.066);
    c.blush(0xffa3b4, 0.375, -0.225);
    c.roundEars(NAVY, 0x5b5878, 0.25);
    c.puffTail(WHITE, 0.18);
    c.feet(NAVY, { beans: PINK });
    return c;
}

function koala(): Critter {
    const c = new Critter("koala", 0x9a9bb8);
    c.belly(0xe6e4f2, 0.6, 0.32, -0.42);
    eyes(c);
    c.add("body", 0x45405a, at(pillow("nose", 0.15, 0.11, 0.23, 2.3), { y: bodyFront(0, -0.08) - 0.022, z: -0.085 }));
    c.omega(-0.212, 0.085);
    c.blush(0xff9fb4, 0.375, -0.17);
    c.roundEars(0x9a9bb8, 0xffc4d2, 0.4, 0.45, 0.24, 42, -0.1);
    for (const s of SIDES) {
        const ear = s > 0 ? "earL" : "earR";
        for (const [x, z] of [[0.64, 0.17], [0.68, 0.28], [0.58, 0.1]]) c.add(ear, 0xc3c3da, at(ball(0.12, 0.13, 0.12), { x: s * x, y: -0.14, z }));
    }
    c.puffTail(0xe6e4f2, 0.13);
    c.feet(0x85869f, { beans: PINK });
    return c;
}

function ox(): Critter {
    const c = new Critter("ox", 0x9a4f3c);
    eyes(c);
    c.snout(0xffa27c, 0xa84f3c, 0.33, 0.2, -0.165);
    c.blush(0xf07a62, 0.385, -0.17);
    c.sideEars(0x9a4f3c, 0xffb08c, 0.22, 24, 0.17);
    c.horns(CREAM, [[0.4, -0.12, 0.3], [0.56, -0.13, 0.33], [0.63, -0.14, 0.44], [0.6, -0.15, 0.56]], 0.125, 0.05);
    c.sculpt.joint("tuft", "body", 0, -0.26, 0.42);
    for (const [x, y, z, s] of [[0, -0.36, 0.41, 0.22], [0.13, -0.34, 0.4, 0.2], [-0.13, -0.34, 0.4, 0.2], [0.07, -0.24, 0.47, 0.22], [-0.07, -0.24, 0.47, 0.22], [0, -0.44, 0.31, 0.15], [0.1, -0.44, 0.32, 0.13], [-0.1, -0.44, 0.32, 0.13]]) {
        c.add("tuft", 0xe88a4e, at(ball(s, s, s * 1.1), { x, y, z }));
    }
    c.tuftTail(0x9a4f3c, 0xe88a4e);
    c.feet(0x5f3434);
    return c;
}

function raccoon(): Critter {
    const c = new Critter("raccoon", 0x9b98ad);
    const mask = 0x4a4760;
    c.belly(WHITE, 0.72, 0.32, -0.43);
    c.stripe(0x6d6a84, 0.02, 0.2, -0.2, 0.012);
    for (const s of SIDES) {
        c.dot("body", WHITE, s * 0.235, 0.035, 0.43, 0.42, 0.03, "matte", -0.01, s * 10);
        c.dot("body", mask, s * 0.245, -0.025, 0.4, 0.38, 0.036, "matte", -0.004, s * 14);
    }
    c.line = 0xe9e4f6;
    eyes(c);
    c.line = INK;
    c.muzzle(WHITE, 0.27, 0.18, 0.11, -0.175);
    c.nose(INK, -0.125, 0.084, 0.058);
    c.omega(-0.18, 0.062);
    c.blush(0xffa3b4, 0.385, -0.235);
    c.roundEars(mask, 0xd9d4e8, 0.22);
    c.bushyTail([0x9b98ad, mask, 0x9b98ad, mask, 0x9b98ad, mask], 0.38, [[0, 0.42, -0.26], [0, 0.66, -0.18], [0, 0.76, 0.12], [0, 0.74, 0.4], [0, 0.6, 0.76]], 0.6);
    c.feet(mask, { beans: PINK });
    return c;
}

function eagle(): Critter {
    const c = new Critter("eagle", 0xfdfbf7);
    c.add("body", 0x8f4f3a, band(0.012, -1, 1, -1, -0.2));
    eyes(c);
    c.hookedBeak(0xffbe3a, 0xe8912c, 0.23, 0.155, 0.13, -0.105);
    c.smirk(0.1, -0.15, 0.17, -0.105, 0.019);
    c.blush(0xffa79a, 0.36, -0.145);
    c.wings(0x8f4f3a, 0x7a4032, 0.33, 22);
    c.tuft(0xffffff, -0.2, 1.15);
    c.featherTail(0xffffff, 1.05, 0.06);
    c.feet(0xffbe3a, { toes: 0xffca5c });
    return c;
}

// Front row

function dragon(): Critter {
    const c = new Critter("dragon", 0x57c078);
    c.belly(0xffe0a8, 0.62, 0.38, -0.42);
    eyes(c);
    c.muzzle(0x74d392, 0.36, 0.19, 0.11, -0.165);
    for (const s of SIDES) c.dot("body", 0x35805a, s * 0.06, -0.12, 0.034, 0.024, 0.014);
    c.smile(-0.185, 0.115);
    c.add("body", 0xffcb4a, at(ball(0.07, 0.07, 0.11), { y: -0.55, z: -0.055, rx: 18 }));
    for (const s of SIDES) c.add("body", 0xffffff, at(ball(0.036, 0.026, 0.058), { x: s * 0.085, y: c.front(0.085, -0.21) - 0.004, z: -0.222 }), "gloss");
    c.blush(0xff9a86);
    c.horns(CREAM, [[0.24, -0.14, 0.38], [0.3, -0.12, 0.52], [0.32, -0.06, 0.66]], 0.125, 0.045);
    c.ridge(0xffcb4a, 4, 0.17, true, -0.28, 0.34);
    for (const s of SIDES) {
        const arm = s > 0 ? "armL" : "armR";
        c.sculpt.joint(arm, "body", s * 0.42, 0.14, 0.16);
        const web = poly(xy([0, 0], [0.12, 0.27], [0.38, 0.34], [0.35, 0.18], [0.27, 0.1], [0.26, -0.02], [0.15, -0.0], [0.08, -0.08]), 0.028);
        const wing = fillet(extrude("wing", web, 0.06, { both: true, on: new Frame(new Vector3(s * 0.42, 0.14, 0.16), new Vector3(0, -s, 0), new Vector3(0, 0, 1)) }), 0.02);
        c.add(arm, 0xff6f5c, wing);
        c.cord(arm, 0xffa07a, p3([s * 0.42, 0.14, 0.16], [s * 0.52, 0.14, 0.38], [s * 0.66, 0.14, 0.47], [s * 0.8, 0.14, 0.5]), 0.075, 0.045);
    }
    c.sculpt.joint("tail", "body", 0, HALF_D - 0.04, -0.2);
    c.cord("tail", 0x57c078, p3([0, 0.38, -0.24], [0, 0.6, -0.26], [0, 0.76, -0.12], [0, 0.78, 0.1]), 0.2, 0.08);
    c.add("tail", 0xffcb4a, at(ball(0.15, 0.1, 0.19), { y: 0.775, z: 0.17 }));
    c.feet(0x49ad69, { toes: 0xffe7bd });
    return c;
}

function jackalope(): Critter {
    const c = new Critter("jackalope", 0xe8a07a);
    c.belly(WHITE, 0.74, 0.38, -0.42);
    eyes(c);
    c.muzzle(WHITE, 0.27, 0.17, 0.07, -0.175);
    c.nose(0xff7f9a, -0.125, 0.07, 0.05);
    c.omega(-0.172, 0.064);
    c.teeth(-0.222);
    c.blush(0xff8f8a);
    c.longEars(0xe8a07a, 0xff9fb2, 0.48, 0.2, 38, 0.28);
    c.antlers(0x8f5240, 0.1, -0.16);
    c.puffTail(WHITE, 0.24);
    c.feet(0xd98a66, { beans: PINK });
    return c;
}

function crystal(color: number, c: Critter, joint: string, x: number, y: number, z: number, w: number, h: number, lean: number, forward = 0): void {
    const gem = extrude("gem", polygon(6, w), h * 0.62);
    const cap = extrude("cap", polygon(6, w), h * 0.38, { taper: (Math.atan2(w * 0.36, h * 0.38) * 180) / Math.PI });
    c.add(joint, color, at(gem, { x, y, z, ry: lean, rx: forward }), "gloss");
    const a = (lean * Math.PI) / 180;
    const b = (forward * Math.PI) / 180;
    const up = h * 0.62;
    c.add(joint, color, at(cap, { x: x + Math.sin(a) * Math.cos(b) * up, y: y - Math.sin(b) * up, z: z + Math.cos(a) * Math.cos(b) * up, ry: lean, rx: forward }), "gloss");
}

function golem(): Critter {
    const c = new Critter("golem", 0xc3b2e6);
    eyes(c);
    c.smile();
    c.blush(0xff9fc4);
    const gem = fillet(extrude("gem", atProfile(poly(xy([0, 0.1], [0.07, 0], [0, -0.1], [-0.07, 0])), { y: 0.25 }), 0.05, { on: new Frame(new Vector3(0, bodyFront(0, 0.25) + 0.022, 0), new Vector3(0, -1, 0), new Vector3(0, 0, 1)) }), 0.012);
    c.add("body", 0x9a5cf0, gem, "gloss");
    c.sculpt.joint("tuft", "body", 0, -0.02, 0.4);
    crystal(0x9a5cf0, c, "tuft", 0, -0.08, 0.38, 0.25, 0.42, 0);
    crystal(0xa9c8ff, c, "tuft", 0.2, -0.02, 0.36, 0.19, 0.3, 24);
    crystal(0xa9c8ff, c, "tuft", -0.2, -0.02, 0.36, 0.19, 0.28, -24);
    crystal(0xc48cff, c, "tuft", 0.04, 0.2, 0.36, 0.18, 0.28, 8, -20);
    c.wings(0xa795cf, 0x8f7cba, 0.3, 58);
    for (const s of SIDES) crystal(0x9a5cf0, c, s > 0 ? "armL" : "armR", s * 0.5, -0.01, 0.0, 0.13, 0.17, s * 48);
    c.sculpt.joint("tail", "body", 0, 0.42, -0.1);
    crystal(0xa9c8ff, c, "tail", 0, 0.42, -0.1, 0.16, 0.24, 0, -62);
    c.feet(0x8f7cba);
    return c;
}

function yeti(): Critter {
    const c = new Critter("yeti", 0xe9effd);
    c.dot("body", 0xb9d2f7, 0, -0.03, 0.8, 0.5, 0.03, "matte", -0.008);
    eyes(c);
    c.omega(-0.15, 0.1);
    for (const s of SIDES) c.add("body", 0xffffff, at(pillow("fang", 0.036, 0.028, 0.055, 2.4), { x: s * 0.072, y: c.front(0.07, -0.2) - 0.008, z: -0.205 }), "gloss");
    c.blush(0xff9fb8, 0.345, -0.15);
    c.horns(0x8fb0ea, [[0.33, -0.1, 0.32], [0.45, -0.11, 0.4], [0.47, -0.12, 0.55]], 0.13, 0.05);
    c.sculpt.joint("tuft", "body", 0, -0.2, 0.42);
    for (const [x, y, z, s] of [[0, -0.33, 0.42, 0.22], [0.14, -0.27, 0.42, 0.2], [-0.14, -0.27, 0.42, 0.2], [0, -0.16, 0.47, 0.24]]) c.add("tuft", 0xffffff, at(ball(s, s, s), { x, y, z }));
    c.wings(0xe9effd, 0xffffff, 0.36, 60);
    for (const [x, z] of [[-0.3, -0.38], [-0.15, -0.41], [0, -0.42], [0.15, -0.41], [0.3, -0.38]]) c.add("body", 0xffffff, at(ball(0.17, 0.12, 0.17), { x, y: bodyFront(x, -0.36) + 0.02, z: z + 0.02 }));
    c.puffTail(0xffffff, 0.2);
    c.feet(0x9fb8e4, { toes: 0xd5e2fb });
    return c;
}

function unicorn(): Critter {
    const c = new Critter("unicorn", 0xfffafd);
    const mane = [0xff9fcf, 0xb58cff, 0x8fd0ff, 0xa8f0d0, 0xb58cff, 0xff9fcf];
    eyes(c);
    c.horseMuzzle(0xdccbf5, 0x8f74bd);
    c.blush(0xff93b4, 0.385, -0.16);
    c.pointyEars(0xfffafd, 0xffa9cb, 0.2, 0.24, 14);
    c.cord("body", 0xffc94a, p3([0, -0.27, 0.4], [0, -0.31, 0.56], [0, -0.35, 0.74]), 0.125, 0.028, "gloss");
    for (const [k, w] of [[0.2, 0.122], [0.45, 0.102], [0.68, 0.078]]) c.add("body", 0xffe08a, at(ball(w, w, 0.032), { y: -0.27 - k * 0.08, z: 0.4 + k * 0.34, rx: 22 }), "gloss");
    for (let i = 0; i < 6; i++) {
        const y = -0.14 + i * 0.1;
        c.add("body", mane[i], at(ball(0.21, 0.19, 0.2), { x: i % 2 === 0 ? 0.03 : -0.03, y, z: bodyTop(0, y) + 0.05 }));
    }
    c.sculpt.joint("tail", "body", 0, HALF_D - 0.04, 0.1);
    for (let i = 0; i < 5; i++) c.add("tail", mane[i], at(ball(0.2 - i * 0.015, 0.2, 0.24), { x: i % 2 === 0 ? 0.035 : -0.035, y: 0.53 + Math.sin(i * 0.8) * 0.1, z: 0.16 - i * 0.11 }));
    c.feet(0xa57cf0);
    return c;
}

function duck(): Critter {
    const c = new Critter("duck", 0x3fae72);
    c.add("body", WHITE, band(0.016, -1, 1, -0.24, -0.15));
    c.add("body", 0xa8604a, band(0.012, -1, 1, -1, -0.235));
    eyes(c);
    c.beak(0xffc23a, 0.31, 0.095, 0.18, -0.12);
    c.smirk(0.12, -0.135, 0.185, -0.095, 0.02);
    c.blush(0xffa07a, 0.385, -0.1);
    c.wings(0xb5b0c8, 0x7f9ce0, 0.31, 28);
    c.tuft(0x2f9560, -0.2, 1.05);
    c.featherTail(0x5b5878, 0.85, 0.02);
    c.feet(0xff9d2e, { toes: 0xffab49 });
    return c;
}

function hyena(): Critter {
    const c = new Critter("hyena", 0xf5bd5a);
    const brown = 0xa9623c;
    c.belly(CREAM, 0.66, 0.34, -0.42);
    eyes(c);
    c.muzzle(0xb8704a, 0.3, 0.2, 0.11, -0.165);
    c.nose(INK, -0.11, 0.1, 0.068);
    c.omega(-0.172, 0.09);
    c.blush(0xff9466, 0.38);
    for (const s of SIDES) for (const [y, z, w] of [[-0.06, 0.18, 0.15], [0.16, 0.06, 0.19], [-0.1, -0.1, 0.13], [0.24, -0.2, 0.15], [0.05, -0.26, 0.12], [0.3, 0.24, 0.12]]) c.spot(s > 0 ? "left" : "right", brown, s * y, z, w, w * 1.1, 0, 0.009);
    c.roundEars(0xf5bd5a, 0xe89a78, 0.28);
    c.ridge(0xd9703a, 5, 0.19, false, -0.34, 0.32);
    c.curlTail(0xf5bd5a, brown, 0.075, 0.1);
    c.feet(brown, { beans: PINK });
    return c;
}

function axolotl(): Critter {
    const c = new Critter("axolotl", 0xffa3c2);
    const frill = 0xff7a5c;
    c.belly(0xffd3df, 0.62, 0.32, -0.42);
    eyes(c);
    c.smile(-0.14, 0.1);
    c.blush(0xff6f7f, 0.375, -0.165);
    for (const s of SIDES) {
        const ear = s > 0 ? "earL" : "earR";
        c.sculpt.joint(ear, "body", s * 0.45, -0.1, 0.1);
        for (const [z, tilt, long] of [[0.25, -38, 0.36], [0.05, -6, 0.4], [-0.14, 26, 0.33]]) {
            const a = (tilt * Math.PI) / 180;
            // Feathery frond: a flat leaf with a scalloped edge and a pale quill.
            const frond = (k: number, off: number, w: number, h: number, y: number, color: number): void => {
                const u = 0.02 + long * k;
                c.add(ear, color, at(ball(w, 0.085, h), { x: s * (0.42 + Math.cos(a) * u + Math.sin(a) * off), y, z: z - Math.sin(a) * u + Math.cos(a) * off, ry: s * tilt }));
            };
            frond(0.5, 0, long, 0.15, -0.1, frill);
            for (const [k, off, w] of [[0.3, 0.06, 0.13], [0.3, -0.06, 0.13], [0.58, 0.058, 0.125], [0.58, -0.058, 0.125], [0.84, 0.04, 0.11], [0.84, -0.04, 0.11], [0.98, 0, 0.1]]) frond(k, off, w, w, -0.1, frill);
            frond(0.46, 0, long * 0.86, 0.045, -0.135, 0xffc2d4);
        }
    }
    c.sculpt.joint("tail", "body", 0, HALF_D - 0.04, -0.05);
    c.cord("tail", 0xffa3c2, p3([0, 0.4, -0.12], [0, 0.6, -0.08], [0, 0.76, 0.06]), 0.17, 0.07);
    c.add("tail", 0xff8fb0, at(ball(0.055, 0.42, 0.34), { y: 0.64, z: 0.04, rx: 34 }));
    c.feet(0xff94b6, { beans: 0xff6f8f });
    return c;
}

function beetle(): Critter {
    const c = new Critter("beetle", 0x8a5cf0);
    c.line = 0x2c1c50;
    for (const s of SIDES) {
        // Wing cases with a gap down the middle of the back.
        const half = poly(xy([s * 0.018, -0.1], [s * 1, -0.1], [s * 1, 1], [s * 0.05, 1]));
        const joint = s > 0 ? "armL" : "armR";
        c.sculpt.joint(joint, "body", s * 0.2, -0.08, 0.4);
        c.add(joint, 0x7446dc, patch("top", half, 0.04), "gloss");
        for (const [y, w] of [[0.06, 0.15], [0.27, 0.11]]) c.add(joint, 0xb492ff, at(ball(w, w, 0.03), { x: s * 0.25, y, z: bodyTop(0.25, y) + 0.042 }), "gloss");
    }
    eyes(c);
    c.smile(-0.16);
    c.blush(0xff8fd0, 0.375, -0.18);
    c.cord("body", 0x4a3a6e, p3([0, -0.34, 0.37], [0, -0.43, 0.49], [0, -0.49, 0.6]), 0.17, 0.11, "gloss");
    for (const s of SIDES) c.cord("body", 0x4a3a6e, p3([0, -0.49, 0.59], [s * 0.07, -0.51, 0.67], [s * 0.15, -0.51, 0.72]), 0.105, 0.065, "gloss");
    c.feet(0x4a3a6e);
    return c;
}

export function build(name: string): Critter {
    switch (name) {
        case "clownfish": return clownfish();
        case "giraffe": return giraffe();
        case "monkey": return monkey();
        case "pig": return pig();
        case "boar": return boar();
        case "polarbear": return polarbear();
        case "squirrel": return squirrel();
        case "platypus": return platypus();
        case "tapir": return tapir();
        case "tiger": return tiger();
        case "lion": return lion();
        case "bunny": return bunny();
        case "parrot": return parrot();
        case "chick": return chick();
        case "bee": return bee();
        case "donkey": return donkey();
        case "skunk": return skunk();
        case "zebra": return zebra();
        case "caterpillar": return caterpillar();
        case "cow": return cow();
        case "dog": return dog();
        case "cat": return cat();
        case "elephant": return elephant();
        case "beaver": return beaver();
        case "mouse": return mouse();
        case "hamster": return hamster();
        case "goat": return goat();
        case "deer": return deer();
        case "penguin": return penguin();
        case "fox": return fox();
        case "crab": return crab();
        case "panda": return panda();
        case "koala": return koala();
        case "ox": return ox();
        case "raccoon": return raccoon();
        case "eagle": return eagle();
        case "dragon": return dragon();
        case "jackalope": return jackalope();
        case "golem": return golem();
        case "yeti": return yeti();
        case "unicorn": return unicorn();
        case "duck": return duck();
        case "hyena": return hyena();
        case "axolotl": return axolotl();
        case "beetle": return beetle();
        default: throw new Error(`no pet called ${name}`);
    }
}
