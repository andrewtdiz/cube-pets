import { DirectionalLight, HemisphereLight, LinearFilter, Mesh, MeshStandardMaterial, Object3D } from "three";
import { renderer, scene } from "clay";
import { paintEyes } from "./eye-shader";

// Materials for baked pets, matched by the names the sculpting kit gives them.
const matte = new MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
export const gloss = new MeshStandardMaterial({ vertexColors: true, roughness: 0.16 });
/** Skins with painted cheeks keep the texture they were baked with. */
function painted(part: Mesh): MeshStandardMaterial {
    const baked = part.material;
    if (!(baked instanceof MeshStandardMaterial) || baked.map === undefined || baked.map === null) throw new Error(`${part.name} lost its cheek texture`);
    baked.map.minFilter = LinearFilter;
    return new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, map: baked.map });
}

export function dress(pet: Object3D): void {
    pet.traverse((part: Object3D): void => {
        if (!(part instanceof Mesh)) return;
        if (part.name.endsWith("_lens")) {
            paintEyes(part);
            return;
        }
        part.material = part.name.includes("_body_paint") ? painted(part) : part.name.endsWith("_gloss") ? gloss : matte;
        part.castShadow = true;
        part.receiveShadow = true;
    });
}

renderer.pixelRatio = window.devicePixelRatio;
renderer.shadowMap.enabled = true;

scene.add(new HemisphereLight(0xfff8f2, 0xc6a6dc, 1.75));

export const sun = new DirectionalLight(0xfff0dc, 1.75);
sun.position.set(-5, 12, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
sun.shadow.camera.left = -11;
sun.shadow.camera.right = 11;
sun.shadow.camera.top = 11;
sun.shadow.camera.bottom = -11;
sun.shadow.camera.near = 0.5;
sun.shadow.camera.far = 40;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 4;
sun.shadow.intensity = 0.55;
scene.add(sun);

const rim = new DirectionalLight(0xffc9e4, 0.6);
rim.position.set(8, 5, -7);
scene.add(rim);
