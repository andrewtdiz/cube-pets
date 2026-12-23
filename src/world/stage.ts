import { Color, Fog, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Vector3 } from "three";
import { OrbitControls, renderer, scene } from "clay";

const SKY = 0xaacdec;
scene.background = new Color(SKY);
scene.fog = new Fog(SKY, 70, 170);

const floor = new Mesh(new PlaneGeometry(260, 260), new MeshStandardMaterial({ color: 0xa4d8fb, roughness: 1 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// A three-quarter view: rows run away to the lower right.
const AROUND = (30.6 * Math.PI) / 180;
const ABOVE = (26.5 * Math.PI) / 180;
const FOV = 14;
const FIT_WIDTH = 20.2;
const FIT_HEIGHT = 11.3;
const CENTRE = new Vector3(0.35, 0.35, 0.55);

export const camera = new PerspectiveCamera(FOV, window.innerWidth / window.innerHeight, 1, 220);
scene.add(camera);
renderer.camera = camera;

const controls = new OrbitControls(camera);
controls.enableDamping = true;
controls.minDistance = 4;
controls.maxDistance = 90;
controls.maxPolarAngle = 1.5;
controls.target.copy(CENTRE);

function frameEveryone(): void {
    const view = 2 * Math.tan((FOV * Math.PI) / 360);
    const away = Math.max(FIT_HEIGHT / view, FIT_WIDTH / (view * (window.innerWidth / window.innerHeight)));
    camera.position.set(
        CENTRE.x + Math.sin(AROUND) * Math.cos(ABOVE) * away,
        CENTRE.y + Math.sin(ABOVE) * away,
        CENTRE.z + Math.cos(AROUND) * Math.cos(ABOVE) * away,
    );
    camera.lookAt(CENTRE);
}
frameEveryone();
window.addEventListener("resize", frameEveryone);
