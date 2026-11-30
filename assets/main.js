import * as T from './vendor/three.module.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { createModel } from './maquete.js';

const stage = document.querySelector('#stage');
const status = document.querySelector('#status');
const viewer = document.querySelector('#viewer');
const title = document.querySelector('#view-title');
const description = document.querySelector('#view-description');
const nav = Array.from(document.querySelectorAll('[data-view]'));
const actions = Array.from(document.querySelectorAll('[data-action]'));
const mirror = document.querySelector('#mirror');
const menu = document.querySelector('details');
const mobile = matchMedia('(max-width: 700px)');
if (mobile.matches) menu.open = false;

const summaries = {
  all: 'Explore o edifício e sua implantação.',
  basement: 'Garagem em corte com vagas e circulação.',
  ground: 'Planta em corte com acesso e circulação interna.',
  first: 'Planta em corte do primeiro pavimento.',
  second: 'Planta em corte com varanda frontal.',
  roof: 'Terraço ilustrativo com área técnica e vegetação.',
  hmp: 'Tipologia fictícia de dois dormitórios.',
  his: 'Tipologia fictícia de um dormitório.'
};

const scene = new T.Scene();
scene.background = new T.Color(0xd8ded6);
scene.fog = new T.Fog(0xd8ded6, 32, 100);
const camera = new T.PerspectiveCamera(39, 1, .05, 160);
const hemi = new T.HemisphereLight(0xfff8e7, 0x8c9a91, 2.05);
scene.add(hemi);
const sun = new T.DirectionalLight(0xfff0d6, 2.50);
sun.position.set(-7, 15, 6);
scene.add(sun);
const fill = new T.DirectionalLight(0xe2f3ff, .85);
fill.position.set(0, 5, -8);
scene.add(fill);
const grid = new T.GridHelper(94, 94, 0xbdc6bb, 0xbdc6bb);
grid.material.transparent = true;
grid.material.opacity = .53;
scene.add(grid);

const shadowCanvas = document.createElement('canvas');
shadowCanvas.width = shadowCanvas.height = 64;
const ctx = shadowCanvas.getContext('2d');
const shade = ctx.createRadialGradient(32, 32, 9, 32, 32, 32);
shade.addColorStop(0, 'rgba(39,49,41,0.32)');
shade.addColorStop(1, 'rgba(39,49,41,0)');
ctx.fillStyle = shade;
ctx.fillRect(0, 0, 64, 64);
const shadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({
  map: new T.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false
}));
shadow.rotation.x = -Math.PI / 2;
scene.add(shadow);

let renderer;
let controls;
let currentModel;
let currentView;
let frame;
let contextLost = false;
const bounds = new T.Box3();
const size = new T.Vector3();
const center = new T.Vector3();
const models = new Map();
const fullscreen = document.querySelector('[data-action="fullscreen"]');

function redraw() {
  if (frame || contextLost) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    renderer.render(scene, camera);
  });
}

function fit() {
  const elevation = currentView === 'all' ? .70 : 1.00;
  const direction = new T.Vector3(.68, elevation, 1).normalize();
  const sphere = bounds.getBoundingSphere(new T.Sphere());
  const vertical = T.MathUtils.degToRad(camera.fov / 2);
  const horizontal = Math.atan(Math.tan(vertical) * camera.aspect);
  const right = new T.Vector3(0, 1, 0).cross(direction).normalize();
  const up = new T.Vector3().crossVectors(direction, right);
  const corner = new T.Vector3();
  let distance = 0;
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) {
        corner.set(x, y, z).sub(center);
        const depth = corner.dot(direction);
        distance = Math.max(distance,
          depth + Math.abs(corner.dot(right)) / (.86 * Math.tan(horizontal)),
          depth + Math.abs(corner.dot(up)) / (.86 * Math.tan(vertical)));
      }
    }
  }
  controls.target.copy(center);
  camera.position.copy(center).addScaledVector(direction, distance);
  controls.minDistance = sphere.radius * .20;
  controls.maxDistance = distance * 2.2;
  controls.update();
  redraw();
}

function measure() {
  bounds.setFromObject(currentModel);
  bounds.getSize(size);
  bounds.getCenter(center);
  grid.position.y = bounds.min.y - .055;
  shadow.position.set(center.x, grid.position.y + .01, center.z);
  shadow.scale.set(size.x * 1.52, size.z * 1.56, 1);
  fit();
}

function show(key) {
  if (currentModel) scene.remove(currentModel);
  currentView = key;
  if (!models.has(key)) models.set(key, createModel(key));
  currentModel = models.get(key);
  currentModel.scale.x = 1;
  scene.add(currentModel);
  const active = nav.find(button => button.dataset.view === key);
  for (const button of nav) button.setAttribute('aria-pressed', String(button === active));
  title.textContent = active.textContent;
  description.textContent = summaries[key];
  mirror.hidden = !['hmp', 'his'].includes(key);
  mirror.setAttribute('aria-pressed', 'false');
  stage.setAttribute('aria-label', active.textContent + ', maquete interativa');
  measure();
}

function resize() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (!width || !height) return;
  const oldAspect = camera.aspect;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  if (currentModel && Math.abs(oldAspect - camera.aspect) > .03) fit();
  redraw();
}

function zoom(amount) {
  camera.position.sub(controls.target).multiplyScalar(amount).add(controls.target);
  controls.update();
}

function orbit(azimuth, polar) {
  const vector = camera.position.clone().sub(controls.target);
  const coords = new T.Spherical().setFromVector3(vector);
  coords.theta += azimuth;
  coords.phi = T.MathUtils.clamp(coords.phi + polar, .06, Math.PI / 2 - .015);
  camera.position.copy(vector.setFromSpherical(coords).add(controls.target));
  controls.update();
}

function setExpanded(expanded) {
  viewer.classList.toggle('expanded', expanded);
  document.body.classList.toggle('viewer-expanded', expanded);
  fullscreen.textContent = expanded ? 'Sair da tela cheia' : 'Tela cheia';
}

async function toggleFullscreen() {
  if (viewer.classList.contains('expanded')) {
    setExpanded(false);
    return;
  }
  if (document.fullscreenElement === viewer) {
    await document.exitFullscreen();
    return;
  }
  if (document.fullscreenEnabled && viewer.requestFullscreen) {
    try {
      await viewer.requestFullscreen();
      return;
    } catch {
      // Some browsers only allow full-viewport expansion.
    }
  }
  setExpanded(true);
}

function initialize() {
  renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.append(renderer.domElement);
  controls = new OrbitControls(camera, renderer.domElement);
  controls.maxPolarAngle = Math.PI / 2 - .015;
  controls.enableDamping = false;
  controls.addEventListener('change', redraw);
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost = true;
    status.textContent = 'A visualização foi interrompida. Recarregue a página se a maquete não voltar.';
    status.hidden = false;
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    status.hidden = true;
    redraw();
  });

  const keys = {
    ArrowLeft: () => orbit(-.15, 0), ArrowRight: () => orbit(.15, 0),
    ArrowUp: () => orbit(0, -.12), ArrowDown: () => orbit(0, .12),
    '+': () => zoom(.83), '=': () => zoom(.83), '-': () => zoom(1.2),
    Home: fit
  };
  stage.addEventListener('keydown', event => {
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    keys[event.key]();
  });
  resize();
  show('all');
  new ResizeObserver(resize).observe(stage);
  for (const button of nav) {
    button.disabled = false;
    button.addEventListener('click', () => {
      show(button.dataset.view);
      if (mobile.matches) {
        menu.open = false;
        stage.focus({ preventScroll: true });
        viewer.scrollIntoView({ block: 'start' });
      }
    });
  }
  const handlers = {
    'zoom-in': () => zoom(.83), 'zoom-out': () => zoom(1.2),
    fit, fullscreen: toggleFullscreen
  };
  for (const button of actions) {
    button.disabled = false;
    button.addEventListener('click', handlers[button.dataset.action]);
  }
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement === viewer ? 'Sair da tela cheia' : 'Tela cheia';
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && viewer.classList.contains('expanded')) {
      setExpanded(false);
      fullscreen.focus({ preventScroll: true });
    }
  });
  mirror.addEventListener('click', () => {
    currentModel.scale.x *= -1;
    mirror.setAttribute('aria-pressed', String(currentModel.scale.x < 0));
    redraw();
  });
  status.hidden = true;
}

try {
  initialize();
} catch {
  status.textContent = 'A maquete 3D não pôde ser exibida. Abra a página em um navegador com WebGL 2.';
  for (const button of [...nav, ...actions]) button.disabled = true;
}
