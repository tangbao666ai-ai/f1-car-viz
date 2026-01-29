import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import GUI from 'lil-gui';
import { EffectComposer, EffectPass, RenderPass, OutlineEffect } from 'postprocessing';
import { createF1Car } from './f1Car';
import { PARTS_BY_ID } from './partsData';

const app = document.getElementById('app')!;
const info = document.getElementById('info')!;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x070b14, 90, 260);

// Environment lighting (IBL)
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();
}

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(90, 52, 110);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 35;
controls.maxDistance = 420;
controls.target.set(-6, 5, 0);
controls.update();

// Stars
{
  const starGeom = new THREE.BufferGeometry();
  const N = 1600;
  const positions = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 900 * (0.6 + Math.random() * 0.4);
    const theta = Math.random() * Math.PI * 2;
    const u = Math.random() * 2 - 1;
    const s = Math.sqrt(1 - u * u);
    positions[i * 3 + 0] = r * s * Math.cos(theta);
    positions[i * 3 + 1] = r * u;
    positions[i * 3 + 2] = r * s * Math.sin(theta);
  }
  starGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({ color: 0x9fb0ff, size: 1.1, transparent: true, opacity: 0.5 });
  scene.add(new THREE.Points(starGeom, starMat));
}

scene.add(new THREE.AmbientLight(0x8aa2ff, 0.35));
const key = new THREE.DirectionalLight(0xffffff, 1.1);
key.position.set(140, 160, 90);
scene.add(key);

// Ground
{
  const grid = new THREE.GridHelper(360, 72, 0x142048, 0x0d1430);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.18;
  grid.position.y = 0;
  scene.add(grid);
}

const car = createF1Car();
scene.add(car.root);

// NPR: toon-ish look via outline + quantized lighting
{
  // quantize lighting by reducing specular and using strong key light already set
  for (const m of car.meshes) {
    const mat = m.material;
    if (mat instanceof THREE.MeshStandardMaterial) {
      mat.roughness = Math.min(1, mat.roughness + 0.15);
      mat.metalness = Math.max(0, mat.metalness - 0.1);
    }
  }
}

// Postprocessing composer for outlines
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const outlineEffect = new OutlineEffect(scene, camera, {
  edgeStrength: 4.0,
  pulseSpeed: 0.0,
  visibleEdgeColor: 0x0b0f1a,
  hiddenEdgeColor: 0x0b0f1a
});

const effectPass = new EffectPass(camera, outlineEffect);
effectPass.renderToScreen = true;
composer.addPass(effectPass);

// Selection
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let selected: THREE.Mesh | null = null;

function escapeHtml(s: string) {
  return s.replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

function setInfo(partId: string | null) {
  if (!partId) {
    info.innerHTML = '<div class="muted">Click a part to see details. Use “Explode” in Controls.</div>';
    return;
  }
  const spec = PARTS_BY_ID.get(partId);
  if (!spec) {
    info.innerHTML = `<div class="name">${escapeHtml(partId)}</div>`;
    return;
  }
  info.innerHTML = `
    <div class="name">${escapeHtml(spec.name)}</div>
    ${spec.desc.map(d => `<div>• ${escapeHtml(d)}</div>`).join('')}
    <div class="muted" style="margin-top:6px">id: ${escapeHtml(spec.id)}</div>
  `;
}

function clearHighlight() {
  if (!selected) return;
  const mat = selected.material;
  if (mat instanceof THREE.MeshStandardMaterial) {
    mat.emissive.setHex(0x000000);
    mat.emissiveIntensity = 0;
  }
  selected = null;
}

function highlight(mesh: THREE.Mesh) {
  clearHighlight();
  selected = mesh;
  const mat = mesh.material;
  if (mat instanceof THREE.MeshStandardMaterial) {
    mat.emissive.setHex(0x57d0ff);
    mat.emissiveIntensity = 0.55;
  }
}

renderer.domElement.addEventListener('pointerdown', (ev) => {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -(((ev.clientY - rect.top) / rect.height) * 2 - 1);
  raycaster.setFromCamera(mouse, camera);

  const hits = raycaster.intersectObjects(car.meshes, false);
  if (!hits.length) {
    clearHighlight();
    setInfo(null);
    return;
  }
  const hit = hits[0].object as THREE.Mesh;
  const partId = (hit.userData.partId as string) || hit.name;
  highlight(hit);
  setInfo(partId);
});

// Controls / explode
const state = {
  autoRotate: true,
  rotateSpeed: 0.25,
  explode: 0
};

const gui = new GUI({ width: 320, title: 'Controls' });
gui.add(state, 'autoRotate').name('Auto rotate');
gui.add(state, 'rotateSpeed', 0, 2, 0.01).name('Rotate speed');
gui.add(state, 'explode', 0, 1, 0.01).name('Explode');

// Base transforms cache
for (const [id, g] of Object.entries(car.groups)) {
  g.userData.basePos = g.position.clone();
}

function applyExplode(t: number) {
  // Push big sub-systems outward from the centerline.
  const map: Record<string, THREE.Vector3> = {
    front_wing: new THREE.Vector3(10, 0, 0),
    nose: new THREE.Vector3(7, 0, 0),
    front_suspension: new THREE.Vector3(5, 0, 0),
    rear_suspension: new THREE.Vector3(-5, 0, 0),
    wheels: new THREE.Vector3(0, 0, 8),
    brakes: new THREE.Vector3(0, 0, 10),
    sidepods: new THREE.Vector3(0, 0, 9),
    radiators: new THREE.Vector3(0, 0, 12),
    engine_cover: new THREE.Vector3(-6, 2.5, 0),
    airbox: new THREE.Vector3(0, 4.0, 0),
    power_unit: new THREE.Vector3(-6, 0, 0),
    gearbox: new THREE.Vector3(-10, 0, 0),
    rear_wing: new THREE.Vector3(-12, 4.0, 0),
    cockpit: new THREE.Vector3(0, 3.0, 0),
    halo: new THREE.Vector3(0, 5.0, 0),
    chassis: new THREE.Vector3(0, 0, 0)
  };

  for (const [id, g] of Object.entries(car.groups)) {
    const base = g.userData.basePos as THREE.Vector3;
    const dir = map[id] ?? new THREE.Vector3();
    g.position.copy(base).addScaledVector(dir, t);
  }
}

let last = performance.now();
function tick(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (state.autoRotate) {
    car.root.rotation.y += dt * state.rotateSpeed;
  }

  applyExplode(state.explode);
  controls.update();
  composer.render();
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});
