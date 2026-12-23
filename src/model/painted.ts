import { Color } from "three";

/** Colours of an iris from under the lid down to its lower edge, and the light pooled there. */
export type Iris = { top: number; middle: number; bottom: number; glow: number };

/** One pair of eyes. The shader paints them; sizes are in metres and angles in degrees. */
export type EyeLook = {
    /** Middle of the eye on the face, and the size of its opening. */
    x: number;
    z: number;
    w: number;
    h: number;
    /** How far the outer corner is raised. */
    tilt?: number;
    shape?: "round" | "almond" | "gem";
    /** Thickness of the lens. Large values bulge out like beads. */
    plump?: number;
    /** Outline: its width and colour. Dark outlines are heavier along the top. */
    liner?: number;
    ink?: number;
    /** White of the eye. Without it the iris fills the opening. */
    white?: number;
    iris: Iris;
    irisW?: number;
    irisH?: number;
    /** `round` softens the points of a slit or the corners of a bar, from 0 to 1. */
    pupil: { shape?: "round" | "slit" | "bar"; w: number; h: number; round?: number; color?: number };
    /** Insect eye: distance between its facets. They run from the iris's `top` colour to its `bottom`, on a ground of `middle`, each lit with `glow`. */
    facets?: number;
    /** Strength of the painted white sparkle, from 0 to 1. */
    sparkle?: number;
    star?: boolean;
    lashes?: number;
    /** Ridge or tuft over the eye. A positive tilt frowns, a negative one pleads. */
    brow?: { color: number; w: number; h: number; tilt: number; dx?: number; dz: number; thick?: number };
    /** Ring of paler fur the eye sits in. */
    fur?: { color: number; w: number; h: number; dz?: number };
    /** Eyeball that stands out of the head. `skin` is its closed lid. */
    dome?: { skin: number; deep: number; y?: number };
};

/** Outline used when a look names none. */
export const INK = 0x33283a;
export const LINER = 0.01;

const WHITE = 0xfffdfb;
const PLUM = new Color(0x35122e);

function blend(from: number, to: Color, k: number): number {
    return new Color(from).lerp(to, k).getHex();
}

/** Coloured iris shaded from one colour, with `light` gathered at the bottom. */
function iris(color: number, light: number): Iris {
    return { top: blend(color, PLUM, 0.5), middle: color, bottom: blend(color, new Color(light), 0.7), glow: blend(light, new Color(0xffffff), 0.45) };
}

/** Big dark eye with a hint of colour pooled at the bottom. */
function dark(light: number): Iris {
    return { top: 0x1a111f, middle: blend(0x2a1b30, new Color(light), 0.16), bottom: blend(0x2a1b30, new Color(light), 0.72), glow: blend(light, new Color(0xffffff), 0.12) };
}

/** Pupil that all but melts into a dark eye. */
function deep(w: number, h: number): EyeLook["pupil"] {
    return { w: w * 0.66, h: h * 0.62, color: 0x140c1a };
}

/** Plain dark eye. */
function bead(x: number, z: number, w: number, h: number, light: number): EyeLook {
    return { x, z, w, h, iris: dark(light), pupil: deep(w, h), liner: 0.005, ink: 0x1f1526 };
}

/** Dark eye with white showing round it. */
function doe(x: number, z: number, w: number, h: number, light: number): EyeLook {
    return { x, z, w, h, white: WHITE, iris: dark(light), irisW: w * 0.86, irisH: h * 0.88, pupil: deep(w * 0.86, h * 0.88) };
}

export const EYES = new Map<string, EyeLook>([
    // Back row
    ["clownfish", { x: 0.29, z: 0, w: 0.27, h: 0.28, liner: 0, ink: 0xcfc3e2, white: WHITE, iris: iris(0xffa51f, 0xffe794), irisW: 0.208, irisH: 0.213, pupil: { w: 0.142, h: 0.148 }, dome: { skin: 0xff8f3f, deep: 0.1 } }],
    ["giraffe", { ...doe(0.205, 0.03, 0.25, 0.31, 0xb8702e), lashes: 3 }],
    ["monkey", { x: 0.165, z: 0, w: 0.225, h: 0.25, white: WHITE, iris: iris(0xa3592a, 0xf4b878), irisW: 0.184, irisH: 0.2, pupil: { w: 0.118, h: 0.13 }, brow: { color: 0x9a5a34, w: 0.15, h: 0.036, tilt: 3, dz: 0.185, thick: 0.03 } }],
    ["pig", { x: 0.215, z: 0.02, w: 0.18, h: 0.21, white: WHITE, iris: iris(0x3f93dc, 0xc4ecff), irisW: 0.156, irisH: 0.18, pupil: { w: 0.098, h: 0.113 } }],
    ["boar", { x: 0.205, z: 0.015, w: 0.2, h: 0.22, ink: 0x4e241c, liner: 0.013, iris: iris(0xf09a34, 0xffe6a4), pupil: { w: 0.14, h: 0.158 }, brow: { color: 0x7a3f28, w: 0.17, h: 0.05, tilt: 2, dz: 0.168, thick: 0.05 } }],
    ["polarbear", bead(0.18, 0, 0.13, 0.155, 0x6a7ec8)],
    ["squirrel", { ...bead(0.215, 0, 0.205, 0.255, 0xc0683a), fur: { color: 0xffe6c4, w: 0.29, h: 0.345 } }],
    ["platypus", { ...bead(0.225, 0.055, 0.12, 0.142, 0xb87848), fur: { color: 0xe3a47c, w: 0.19, h: 0.2, dz: -0.01 } }],
    ["tapir", { x: 0.225, z: 0.01, w: 0.21, h: 0.225, ink: 0x2c2840, white: WHITE, iris: iris(0x96623f, 0xe8b88c), irisW: 0.178, irisH: 0.19, pupil: { w: 0.12, h: 0.13 } }],

    // Second row
    ["tiger", { x: 0.205, z: 0, w: 0.27, h: 0.262, tilt: 12, liner: 0.018, ink: 0x33222f, iris: iris(0xffae1f, 0xfff0a0), pupil: { w: 0.152, h: 0.168 }, brow: { color: 0xfffaf5, w: 0.17, h: 0.085, tilt: 4, dx: 0.01, dz: 0.195, thick: 0.03 } }],
    ["lion", { x: 0.185, z: 0, w: 0.235, h: 0.258, tilt: 6, liner: 0.015, ink: 0x5a2a1c, iris: iris(0xc46c1a, 0xffd272), pupil: { w: 0.14, h: 0.158 }, brow: { color: 0xfff0c8, w: 0.14, h: 0.055, tilt: 2, dz: 0.18, thick: 0.03 } }],
    ["bunny", { ...bead(0.265, 0.01, 0.195, 0.29, 0xc46068), fur: { color: 0xffe3cc, w: 0.275, h: 0.375 } }],
    ["parrot", { x: 0.205, z: 0.0, w: 0.21, h: 0.225, liner: 0.012, ink: 0x3a3048, iris: iris(0xf2bd38, 0xfff3b4), pupil: { w: 0.15, h: 0.165 } }],
    ["chick", bead(0.195, 0.02, 0.122, 0.148, 0xa8682c)],
    ["bee", { x: 0.285, z: 0.025, w: 0.29, h: 0.36, liner: 0.004, ink: 0x23111c, iris: { top: 0x6a3636, middle: 0x2a1522, bottom: 0xd07a3a, glow: 0xffd09a }, facets: 0.054, pupil: { w: 0, h: 0 }, dome: { skin: 0xffcd3c, deep: 0.12 } }],
    ["donkey", { ...bead(0.225, 0.04, 0.205, 0.25, 0x9484c8), fur: { color: 0xded8ea, w: 0.3, h: 0.335 }, lashes: 2 }],
    ["skunk", { ...bead(0.205, 0, 0.18, 0.21, 0x948cd8), liner: 0.016, ink: 0xdcd3ec }],
    ["zebra", { x: 0.215, z: 0.03, w: 0.22, h: 0.245, liner: 0.018, ink: 0x33314a, iris: iris(0x8a5238, 0xe4b48c), pupil: { w: 0.158, h: 0.15 }, lashes: 3 }],

    // Middle row
    ["caterpillar", bead(0.185, 0.02, 0.205, 0.24, 0x43b468)],
    ["cow", { ...doe(0.205, 0.02, 0.27, 0.33, 0xa8685e), lashes: 3 }],
    ["dog", { x: 0.205, z: 0, w: 0.25, h: 0.28, white: WHITE, iris: iris(0x86461e, 0xe6a868), irisW: 0.216, irisH: 0.242, pupil: { w: 0.138, h: 0.154 }, brow: { color: 0xffd9a8, w: 0.095, h: 0.07, tilt: 0, dx: -0.005, dz: 0.205, thick: 0.03 } }],
    ["cat", { x: 0.205, z: 0, w: 0.31, h: 0.285, tilt: 14, shape: "almond", liner: 0.017, ink: 0x2a2038, iris: { top: 0xd9791c, middle: 0xffb92e, bottom: 0xffe45c, glow: 0xfffbb8 }, pupil: { shape: "slit", w: 0.142, h: 0.212, round: 0.45, color: 0x241733 } }],
    ["elephant", { x: 0.24, z: 0.045, w: 0.205, h: 0.228, white: WHITE, iris: iris(0xac6626, 0xf6c87c), irisW: 0.174, irisH: 0.196, pupil: { w: 0.11, h: 0.126 }, lashes: 3 }],
    ["beaver", bead(0.205, 0.03, 0.135, 0.158, 0xb06a3c)],
    ["mouse", { ...bead(0.2, 0.01, 0.225, 0.24, 0x8272c4), plump: 0.17 }],
    ["hamster", { ...bead(0.23, 0.045, 0.19, 0.205, 0xc46c50), plump: 0.16 }],
    // Goats have sideways pupils. Kept large and soft, or they stare.
    ["goat", { x: 0.215, z: 0.03, w: 0.23, h: 0.245, liner: 0.012, ink: 0x7a4c38, iris: iris(0xf0a834, 0xfff0b0), pupil: { shape: "bar", w: 0.172, h: 0.134, round: 0.94, color: 0x33202c } }],

    // Fourth row
    ["deer", { ...bead(0.215, 0.005, 0.235, 0.3, 0xc07a4c), fur: { color: 0xfff1dc, w: 0.295, h: 0.365 }, lashes: 3 }],
    ["penguin", bead(0.175, 0, 0.135, 0.17, 0x6a7ec8)],
    ["fox", { x: 0.205, z: 0.02, w: 0.29, h: 0.25, tilt: 17, shape: "almond", liner: 0.018, ink: 0x38202a, iris: { top: 0xb8541a, middle: 0xf59a26, bottom: 0xffd658, glow: 0xfff4b0 }, pupil: { shape: "slit", w: 0.132, h: 0.188, round: 0.45, color: 0x2a1626 } }],
    ["crab", { x: 0.185, z: 0.6, w: 0.29, h: 0.29, liner: 0, ink: 0xcfc3e2, white: WHITE, iris: dark(0xc05a44), irisW: 0.205, irisH: 0.218, pupil: deep(0.205, 0.218), dome: { skin: 0xff6a4a, deep: 0.145, y: -0.27 } }],
    ["panda", { x: 0.205, z: -0.005, w: 0.215, h: 0.24, liner: 0.008, ink: 0x3b3a52, white: WHITE, iris: iris(0x7a4630, 0xd8a484), irisW: 0.188, irisH: 0.21, pupil: { w: 0.126, h: 0.142 } }],
    ["koala", { x: 0.235, z: 0.02, w: 0.2, h: 0.22, liner: 0.012, ink: 0x3f3a54, iris: iris(0x9c5a2c, 0xf2bc80), pupil: { w: 0.142, h: 0.162 } }],
    ["ox", { ...bead(0.21, 0.01, 0.195, 0.23, 0xbc6e42), liner: 0.012, ink: 0x4e2019 }],
    ["raccoon", { ...bead(0.205, 0, 0.195, 0.22, 0x74c09e), liner: 0.012, ink: 0xd8d0e8 }],
    ["eagle", { x: 0.205, z: 0, w: 0.235, h: 0.235, tilt: 6, liner: 0.015, ink: 0x45251f, iris: iris(0xffb41a, 0xfff2a8), pupil: { w: 0.15, h: 0.16 } }],

    // Front row
    ["dragon", { x: 0.205, z: 0.03, w: 0.3, h: 0.28, tilt: 14, shape: "almond", liner: 0.017, ink: 0x1d4434, iris: { top: 0xc23a16, middle: 0xff8420, bottom: 0xffd03c, glow: 0xfff3a4 }, pupil: { shape: "slit", w: 0.135, h: 0.212, round: 0.4, color: 0x2c1420 }, brow: { color: 0x3f9a5f, w: 0.19, h: 0.06, tilt: 6, dx: 0.01, dz: 0.205, thick: 0.08 } }],
    ["jackalope", { x: 0.25, z: 0.01, w: 0.21, h: 0.278, liner: 0.011, ink: 0x5a2c1c, iris: iris(0xd27c22, 0xffdf98), pupil: { w: 0.15, h: 0.2 }, fur: { color: 0xffe9d6, w: 0.3, h: 0.375 } }],
    ["golem", { x: 0.205, z: 0.01, w: 0.25, h: 0.27, shape: "gem", liner: 0.022, ink: 0x4a3184, iris: { top: 0x6a2cc4, middle: 0xb05cff, bottom: 0xe0a4ff, glow: 0xffe6ff }, pupil: { w: 0, h: 0 } }],
    ["yeti", { x: 0.205, z: 0.02, w: 0.25, h: 0.27, liner: 0.01, ink: 0x3c4a7c, white: WHITE, iris: iris(0x2fa4ec, 0xd2f7ff), irisW: 0.212, irisH: 0.23, pupil: { w: 0.122, h: 0.136 }, brow: { color: 0xffffff, w: 0.2, h: 0.085, tilt: 4, dz: 0.2, thick: 0.1 } }],
    ["unicorn", { x: 0.205, z: 0.02, w: 0.27, h: 0.33, ink: 0x4a2c5c, white: WHITE, iris: { top: 0x6a30b8, middle: 0xae66ea, bottom: 0xff9ce0, glow: 0xffe4f8 }, irisW: 0.232, irisH: 0.292, pupil: { w: 0.128, h: 0.168, color: 0x381a64 }, star: true, lashes: 3 }],
    ["duck", bead(0.225, 0.07, 0.14, 0.162, 0xa8704a)],
    ["hyena", { x: 0.205, z: 0, w: 0.222, h: 0.245, liner: 0.015, ink: 0x33283a, iris: iris(0x9c5424, 0xf6b868), pupil: { w: 0.142, h: 0.162 } }],
    ["axolotl", { ...bead(0.315, 0, 0.102, 0.114, 0x9c6478), liner: 0.013, ink: 0xffe2b0 }],
    ["beetle", { x: 0.285, z: 0, w: 0.24, h: 0.29, liner: 0.004, ink: 0x17102e, iris: { top: 0x2f6a94, middle: 0x191236, bottom: 0x52dcb4, glow: 0xc4ffea }, facets: 0.054, pupil: { w: 0, h: 0 }, dome: { skin: 0x8a5cf0, deep: 0.095 } }],
]);
