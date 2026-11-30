import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const loader = new GLTFLoader();
const models = new Map();
const floors = {
  all: [],
  basement: ['basement', 'stairs-s0'],
  ground: ['ground', 'stairs-s0', 'stairs-t1'],
  first: ['first', 'stairs-t1', 'stairs-12'],
  second: ['second', 'stairs-12', 'stairs-2r'],
  roof: ['roof', 'stairs-2r']
};

function loadGLB(name) {
  if (!models.has(name)) {
    const file = new URL('./models/' + name + '.glb', import.meta.url);
    const request = loader.loadAsync(file.href)
      .then(result => result.scene)
      .catch(error => {
        models.delete(name);
        throw error;
      });
    models.set(name, request);
  }
  return models.get(name);
}

export async function loadModel(view, mirrored) {
  if (!Object.hasOwn(floors, view)) return loadGLB(view + (mirrored ? '-espelhado' : ''));
  const building = await loadGLB('edificio');
  const viewModel = new T.Group();
  for (const mesh of building.children) {
    if (view === 'all' || floors[view].some(section => mesh.name.startsWith(section + '-'))) viewModel.add(mesh.clone());
  }
  if (!viewModel.children.length) throw new Error('Vista sem geometria');
  return viewModel;
}
