import { Color, Mesh, ShaderMaterial, Vector2 } from "three";
import { EyeLook, EYES, INK, LINER } from "../model/painted";
import fragmentShader from "./eye.frag.glsl";
import vertexShader from "./eye.vert.glsl";

type EyeUniforms = {
    opening: { value: Vector2 };
    shape: { value: number };
    tilt: { value: number };
    heavy: { value: number };
    ink: { value: Color };
    whiteness: { value: number };
    whiteColor: { value: Color };
    irisSize: { value: Vector2 };
    topColor: { value: Color };
    middleColor: { value: Color };
    bottomColor: { value: Color };
    glowColor: { value: Color };
    pupil: { value: Vector2 };
    pupilShape: { value: number };
    pupilRound: { value: number };
    pupilColor: { value: Color };
    sparkle: { value: number };
    star: { value: number };
    gaze: { value: Vector2 };
    dilate: { value: number };
    facets: { value: number };
};

/** Shader eyes of one pet, with the parts of the look that move. */
export class PaintedEyes {
    readonly material: ShaderMaterial<EyeUniforms>;
    readonly sparkle = { value: 1 };
    private readonly gaze = { value: new Vector2() };
    private readonly dilate = { value: 1 };
    /** How far the iris can wander. */
    private readonly reach: Vector2;

    constructor(eye: EyeLook) {
        this.sparkle.value = eye.sparkle ?? 1;
        this.reach = new Vector2(eye.w * 0.1, eye.h * 0.085);
        const ink = new Color(eye.ink ?? INK);
        const pale = ink.r + ink.g + ink.b > 1;
        const uniforms: EyeUniforms = {
            opening: { value: new Vector2(eye.w / 2, eye.h / 2) },
            shape: { value: eye.shape === "gem" ? 2 : eye.shape === "almond" ? 1 : 0 },
            tilt: { value: ((eye.tilt ?? 0) * Math.PI) / 180 },
            heavy: { value: pale || eye.shape === "gem" ? 0 : (eye.liner ?? LINER) * 0.75 },
            ink: { value: ink },
            whiteness: { value: eye.white === undefined ? 0 : 1 },
            whiteColor: { value: new Color(eye.white ?? 0xffffff) },
            irisSize: { value: new Vector2((eye.irisW ?? eye.w) / 2, (eye.irisH ?? eye.h * 1.03) / 2) },
            topColor: { value: new Color(eye.iris.top) },
            middleColor: { value: new Color(eye.iris.middle) },
            bottomColor: { value: new Color(eye.iris.bottom) },
            glowColor: { value: new Color(eye.iris.glow) },
            pupil: { value: new Vector2(eye.pupil.w / 2, eye.pupil.h / 2) },
            pupilShape: { value: eye.pupil.shape === "bar" ? 2 : eye.pupil.shape === "slit" ? 1 : 0 },
            pupilRound: { value: eye.pupil.round ?? 0 },
            pupilColor: { value: new Color(eye.pupil.color ?? 0x1f1424) },
            sparkle: this.sparkle,
            star: { value: eye.star === true ? 1 : 0 },
            gaze: this.gaze,
            dilate: this.dilate,
            facets: { value: eye.facets ?? 0 },
        };
        this.material = new ShaderMaterial<EyeUniforms>({ uniforms, vertexShader, fragmentShader });
    }

    /** Turn the gaze, from -1 to 1 each way, and widen or narrow the pupils. */
    look(x: number, y: number, dilate: number): void {
        this.gaze.value.set(x * this.reach.x, y * this.reach.y);
        this.dilate.value = dilate;
    }
}

const worn = new Map<string, PaintedEyes>();

/** Give a baked lens its shader. */
export function paintEyes(lens: Mesh): void {
    const name = lens.name.split("_")[0];
    const look = EYES.get(name);
    if (look === undefined) throw new Error(`${name} has no eyes in painted.ts`);
    const eyes = new PaintedEyes(look);
    worn.set(name, eyes);
    lens.material = eyes.material;
    lens.castShadow = false;
    lens.receiveShadow = false;
}

export function paintedEyes(name: string): PaintedEyes {
    const eyes = worn.get(name);
    if (eyes === undefined) throw new Error(`${name} has no painted eyes`);
    return eyes;
}
