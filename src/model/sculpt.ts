import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Vector2, Vector3 } from "three";
import { Part } from "clay/modeling";
import { blushTexture, Cheek, cheekUVs, facing, Skin } from "./blush";

export type Finish = "matte" | "gloss" | "lens";

const matte = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
matte.name = "matte";
const gloss = new MeshStandardMaterial({ vertexColors: true, roughness: 0.18 });
gloss.name = "gloss";

function materialFor(finish: Finish): MeshStandardMaterial {
    return finish === "gloss" ? gloss : matte;
}

class Clump {
    readonly position: number[] = [];
    readonly normal: number[] = [];
    readonly color: number[] = [];
    /** Baked shading alone, for skins whose colour comes from a texture. */
    readonly shade: number[] = [];
    readonly index: number[] = [];
    /** Set only on lenses, which a shader paints. */
    readonly uv: number[] = [];
    /** Vertices already stored at each spot, so shared corners are kept once. */
    readonly seen = new Map<number, number[]>();
}

const GRID = 8192;

function spot(x: number, y: number, z: number): number {
    return (Math.round((x + 2) * GRID) * 65536 + Math.round((y + 2) * GRID)) * 65536 + Math.round((z + 2) * GRID);
}

class Joint {
    readonly name: string;
    readonly parent: string;
    /** Pivot in model space. */
    readonly pivot: Vector3;
    readonly clumps = new Map<string, Clump>();

    constructor(name: string, parent: string, pivot: Vector3) {
        this.name = name;
        this.parent = parent;
        this.pivot = pivot;
    }
}

const tint = new Color();
const low = new Color(0.8, 0.72, 0.84);
const high = new Color(1.05, 1.04, 1.0);

/** Collects coloured parts under named joints, then bakes each joint into one mesh per finish. */
export class Sculpt {
    readonly name: string;
    private readonly joints = new Map<string, Joint>();
    private readonly order: string[] = [];
    /** Matte pieces of the body, kept apart until it is known which ones the cheeks are painted on. */
    private readonly skins: Skin[] = [];
    /** Rosy cheeks, mirrored left and right. */
    cheek: Cheek | undefined;

    constructor(name: string) {
        this.name = name;
        this.joint("body", "", 0, 0, 0);
    }

    joint(name: string, parent: string, x: number, y: number, z: number): void {
        this.joints.set(name, new Joint(name, parent, new Vector3(x, y, z)));
        this.order.push(name);
    }

    has(name: string): boolean {
        return this.joints.has(name);
    }

    /** Move a part's triangles into a joint. The part is used up. `bare` parts, such as whiskers, never take blush. */
    add(joint: string, color: number, part: Part, finish: Finish = "matte", bare = false): void {
        const target = this.joints.get(joint);
        if (target === undefined) throw new Error(`${this.name} has no joint ${joint}`);
        let clump = target.clumps.get(finish);
        if (joint === "body" && finish === "matte" && !bare) {
            clump = new Clump();
            this.skins.push({ color, clump });
        } else if (clump === undefined) {
            clump = new Clump();
            target.clumps.set(finish, clump);
        }
        const object = part.mesh;
        if (!(object instanceof Mesh)) throw new Error(`${this.name} ${joint}: expected one mesh`);
        object.updateMatrixWorld();
        const geometry = object.geometry.clone();
        geometry.applyMatrix4(object.matrixWorld);
        const position = geometry.getAttribute("position");
        const normal = geometry.getAttribute("normal");
        if (position === undefined || normal === undefined) throw new Error(`${this.name} ${joint}: empty part`);
        const flat = new Color(color);
        const slots: number[] = [];
        clump.seen.clear();
        for (let i = 0; i < position.count; i++) {
            const x = position.getX(i);
            const y = position.getY(i);
            const z = position.getZ(i);
            if (Math.abs(x) + Math.abs(y) + Math.abs(z) > 3) throw new Error(`${this.name} ${joint} ${color.toString(16)}: stray vertex at ${x}, ${y}, ${z}`);
            const nx = normal.getX(i);
            const ny = normal.getY(i);
            const nz = normal.getZ(i);
            const key = spot(x, y, z);
            const here = clump.seen.get(key) ?? [];
            let slot = -1;
            for (const j of here) {
                if (clump.normal[j * 3] * nx + clump.normal[j * 3 + 1] * ny + clump.normal[j * 3 + 2] * nz > 0.985) {
                    slot = j;
                    break;
                }
            }
            if (slot < 0) {
                slot = clump.position.length / 3;
                clump.position.push(x - target.pivot.x, y - target.pivot.z, z + target.pivot.y);
                clump.normal.push(nx, ny, nz);
                tint.setRGB(1, 1, 1);
                if (finish === "matte") {
                    // Soft baked shading: cool and deep near the ground, sunny on top.
                    const rise = Math.max(0, Math.min(1, (y + 0.55) / 1.05));
                    const ease = 1 - (1 - rise) * (1 - rise);
                    tint.r *= low.r + (high.r - low.r) * ease;
                    tint.g *= low.g + (high.g - low.g) * ease;
                    tint.b *= low.b + (high.b - low.b) * ease;
                }
                clump.shade.push(tint.r, tint.g, tint.b);
                clump.color.push(tint.r * flat.r, tint.g * flat.g, tint.b * flat.b);
                here.push(slot);
                clump.seen.set(key, here);
            }
            slots.push(slot);
        }
        const index = geometry.getIndex();
        const corners = index === null ? position.count : index.count;
        for (let i = 0; i + 2 < corners; i += 3) {
            const a = slots[index === null ? i : index.getX(i)];
            const b = slots[index === null ? i + 1 : index.getX(i + 1)];
            const c = slots[index === null ? i + 2 : index.getX(i + 2)];
            if (a !== b && b !== c && a !== c) clump.index.push(a, b, c);
        }
        geometry.dispose();
        object.destroy();
    }

    /** Add a surface for a shader to paint. `chart` turns a point in model space into the shader's coordinates. */
    lens(joint: string, part: Part, chart: (point: Vector3) => Vector2): void {
        this.add(joint, 0xffffff, part, "lens");
        const target = this.joints.get(joint)!;
        const clump = target.clumps.get("lens")!;
        const point = new Vector3();
        for (let i = clump.uv.length / 2; i < clump.position.length / 3; i++) {
            point.set(clump.position[i * 3] + target.pivot.x, target.pivot.y - clump.position[i * 3 + 2], clump.position[i * 3 + 1] + target.pivot.z);
            const at = chart(point);
            clump.uv.push(at.x, at.y);
        }
    }

    /** Turn the skins under the cheeks into textured meshes, and pool the rest. */
    private paint(body: Joint): Mesh[] {
        const painted: Mesh[] = [];
        const cheek = this.cheek;
        const hosts = cheek === undefined ? [] : facing(cheek, this.skins);
        const pool = body.clumps.get("matte") ?? new Clump();
        for (const skin of this.skins) {
            const clump = skin.clump;
            if (cheek !== undefined && hosts.includes(skin)) {
                const geometry = new BufferGeometry();
                geometry.setAttribute("position", new Float32BufferAttribute(clump.position, 3));
                geometry.setAttribute("normal", new Float32BufferAttribute(clump.normal, 3));
                geometry.setAttribute("color", new Float32BufferAttribute(clump.shade, 3));
                geometry.setAttribute("uv", new Float32BufferAttribute(cheekUVs(cheek, clump.position), 2));
                geometry.setIndex(clump.index);
                const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, map: blushTexture(skin.color, cheek.color) });
                material.name = `${this.name}_paint${painted.length}`;
                const mesh = new Mesh(geometry, material);
                mesh.name = `${this.name}_body_paint${painted.length}`;
                painted.push(mesh);
                continue;
            }
            const first = pool.position.length / 3;
            for (const v of clump.position) pool.position.push(v);
            for (const v of clump.normal) pool.normal.push(v);
            for (const v of clump.color) pool.color.push(v);
            for (const i of clump.index) pool.index.push(first + i);
        }
        if (pool.index.length > 0) body.clumps.set("matte", pool);
        return painted;
    }

    finish(): Group {
        const painted = this.paint(this.joints.get("body")!);
        const groups = new Map<string, Group>();
        const root = new Group();
        root.name = this.name;
        for (const key of this.order) {
            const joint = this.joints.get(key)!;
            const group = new Group();
            group.name = `${this.name}_${key}`;
            const parent = this.joints.get(joint.parent);
            const from = parent === undefined ? new Vector3() : parent.pivot;
            group.position.set(joint.pivot.x - from.x, joint.pivot.z - from.z, from.y - joint.pivot.y);
            for (const [finish, clump] of joint.clumps) {
                const geometry = new BufferGeometry();
                geometry.setAttribute("position", new Float32BufferAttribute(clump.position, 3));
                geometry.setAttribute("normal", new Float32BufferAttribute(clump.normal, 3));
                geometry.setAttribute("color", new Float32BufferAttribute(clump.color, 3));
                if (clump.uv.length > 0) geometry.setAttribute("uv", new Float32BufferAttribute(clump.uv, 2));
                geometry.setIndex(clump.index);
                const mesh = new Mesh(geometry, materialFor(finish === "gloss" ? "gloss" : "matte"));
                mesh.name = `${this.name}_${key}_${finish}`;
                group.add(mesh);
            }
            if (key === "body") for (const mesh of painted) group.add(mesh);
            (groups.get(joint.parent) ?? root).add(group);
            groups.set(key, group);
        }
        return root;
    }
}
