import { Group, Vector3 } from "three";
import { at, detail, Part, wire } from "clay/modeling";
import { ball, curve, p3 } from "./critter";
import { Sculpt } from "./sculpt";

/** Little puffy symbols, each about 1 m across and facing the front. The game scales them down. */
class Charm {
    readonly sculpt: Sculpt;
    private readonly color: number;

    constructor(name: string, color: number) {
        this.sculpt = new Sculpt(name);
        this.color = color;
    }

    add(part: Part): Charm {
        this.sculpt.add("body", this.color, part, "gloss");
        return this;
    }

    blob(x: number, z: number, w: number, h: number, turn = 0, d = w * 0.7): Charm {
        return this.add(at(ball(w, d, h), { x, z, ry: turn }));
    }

    line(points: number[][], width: number): Charm {
        const path: Vector3[] = p3(...points.map((p: number[]): number[] => [p[0], 0, p[1]]));
        this.add(wire("line", curve(path), { diameter: width }));
        for (const p of [points[0], points[points.length - 1]]) this.blob(p[0], p[1], width, width, 0, width);
        return this;
    }
}

export function buildEmotes(): Group {
    detail(18);
    const all = new Group();
    all.name = "emotes";
    const charms: Charm[] = [
        new Charm("zzz", 0x8f8df0)
            .line([[-0.32, 0.36], [0, 0.365], [0.32, 0.36]], 0.2)
            .line([[0.32, 0.36], [0, 0], [-0.32, -0.36]], 0.2)
            .line([[-0.32, -0.36], [0, -0.365], [0.32, -0.36]], 0.2),
        new Charm("heart", 0xff6f91).blob(-0.17, 0.02, 0.52, 0.94, -38, 0.42).blob(0.17, 0.02, 0.52, 0.94, 38, 0.42),
        new Charm("note", 0x9a6bea)
            .blob(-0.17, -0.34, 0.44, 0.33, -20, 0.3)
            .line([[0.01, -0.3], [0.02, 0.1], [0.03, 0.46]], 0.11)
            .line([[0.03, 0.46], [0.22, 0.3], [0.32, 0.06]], 0.15),
        new Charm("drop", 0x57b8f2).blob(0, -0.16, 0.6, 0.62, 0, 0.5).blob(0, 0.05, 0.42, 0.66, 0, 0.36).blob(0, 0.24, 0.2, 0.56, 0, 0.18),
        new Charm("question", 0xffb23e)
            .line([[-0.23, 0.24], [-0.12, 0.43], [0.1, 0.43], [0.23, 0.25], [0.12, 0.06], [0, -0.04], [0, -0.16]], 0.19)
            .blob(0, -0.42, 0.21, 0.21, 0, 0.21),
        new Charm("crumb", 0xc98a4e).blob(0, 0, 0.9, 0.8, 20, 0.8),
        new Charm("puff", 0xffffff).blob(-0.2, -0.05, 0.55, 0.52).blob(0.2, -0.08, 0.5, 0.46).blob(0.02, 0.16, 0.56, 0.54),
    ];
    const star = new Charm("star", 0xffcf3f).blob(0, 0, 0.56, 0.56, 0, 0.3);
    for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        star.blob(Math.sin(a) * 0.23, Math.cos(a) * 0.23, 0.3, 0.6, (a * 180) / Math.PI, 0.24);
    }
    charms.push(star);
    for (const charm of charms) all.add(charm.sculpt.finish());
    return all;
}
