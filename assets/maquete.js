import * as T from './vendor/three.module.js';

const palette = {
  concrete: 0xf0e7d9, white: 0xfff7e8, dark: 0x424743, glass: 0x617e7b,
  wood: 0xb28562, paving: 0xb9ae9a, earth: 0x7d8970, leaf: 0x617452,
  lawn: 0x9da887, floor: 0xe5cbac, tile: 0xc3cdc1, fabric: 0x829382,
  metal: 0x4e5b56, vehicle: 0xd2ba91
};

const materials = Object.fromEntries(Object.entries(palette).map(([key, color]) =>
  [key, new T.MeshStandardMaterial({ color, roughness: key === 'glass' ? .25 : .82 })]
));
const cube = new T.BoxGeometry(1, 1, 1);
const crown = new T.IcosahedronGeometry(1, 1);

function box(group, x, y, z, w, h, d, material) {
  const mesh = new T.Mesh(cube, materials[material]);
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  group.add(mesh);
}

function tree(group, x, z, y = 0, size = 1) {
  box(group, x, y + .61 * size, z, .22 * size, 1.22 * size, .22 * size, 'wood');
  const foliage = new T.Mesh(crown, materials.leaf);
  foliage.position.set(x, y + 1.5 * size, z);
  foliage.scale.set(.78 * size, .96 * size, .76 * size);
  group.add(foliage);
}

function wallX(group, x, z, length, h = .85, material = 'white') {
  box(group, x, h / 2, z, length, h, .14, material);
}

function wallZ(group, x, z, length, h = .85, material = 'white') {
  box(group, x, h / 2, z, .14, h, length, material);
}

function car(group, x, z, color) {
  box(group, x, .34, z, 1.65, .44, 3.12, color);
  box(group, x, .65, z - .14, 1.38, .32, 1.63, 'glass');
  for (const dx of [-.78, .78]) {
    for (const dz of [-.93, .93]) box(group, x + dx, .22, z + dz, .22, .36, .53, 'dark');
  }
}

function basement() {
  const group = new T.Group();
  box(group, 0, -.2, 0, 14.4, .4, 9.6, 'paving');
  wallX(group, 0, -4.65, 14.2, 1.25, 'concrete');
  wallZ(group, -7, 0, 9.2, 1.25, 'concrete');
  wallZ(group, 7, -1, 7.1, 1.25, 'concrete');
  for (const x of [-5.2, -2.65, 0, 2.65, 5.2]) {
    box(group, x - 1.1, .015, -2.6, .06, .03, 3.65, 'white');
    box(group, x - 1.15, .56, -.68, .32, 1.12, .34, 'concrete');
  }
  car(group, -5.2, -2.6, 'white');
  car(group, 0, -2.6, 'vehicle');
  car(group, 5.2, -2.6, 'fabric');
  return group;
}

function exterior(group, y) {
  box(group, 0, y - .13, 0, 12.8, .26, 8.2, 'concrete');
  box(group, 0, y + 2.15, 0, 12.55, .25, 8.0, 'concrete');
  for (const x of [-5.24, -2.62, 0, 2.62, 5.24]) {
    box(group, x, y + 1.01, 3.93, 2.31, 1.9, .20, 'glass');
    box(group, x, y + 1.05, -3.96, 2.3, 1.98, .25, 'glass');
    box(group, x, y + 1.02, 4.055, .06, 1.9, .055, 'metal');
    if (x !== 0) {
      box(group, x, y - .06, 4.52, 2.44, .18, 1.15, 'white');
      box(group, x, y + .32, 5.04, 2.42, .61, .09, 'glass');
      for (const dx of [-1.2, 1.2]) box(group, x + dx, y + .33, 4.52, .065, .62, 1.10, 'metal');
    }
  }
  for (const x of [-6.33, -3.93, -1.31, 1.31, 3.93, 6.33]) {
    box(group, x, y + 1.02, 3.98, .25, 2.06, .29, 'white');
    box(group, x, y + 1.02, -3.98, .25, 2.06, .29, 'white');
  }
  for (const x of [-6.27, 6.27]) {
    box(group, x, y + 1.03, 0, .25, 2.06, 7.85, 'concrete');
    box(group, x * 1.023, y + 1.16, .65, .09, .88, 2.4, 'glass');
  }
  for (let slat = -3; slat <= 3; slat += 1) {
    box(group, slat * .33, y + 1.11, 4.16, .10, 2.20, .3, 'wood');
  }
}

function roof() {
  const group = new T.Group();
  box(group, 0, -.12, 0, 12.95, .24, 8.35, 'white');
  box(group, 0, .01, 0, 12.1, .06, 7.55, 'paving');
  for (const z of [-4.06, 4.06]) wallX(group, 0, z, 12.9, .48);
  for (const x of [-6.38, 6.38]) wallZ(group, x, 0, 8.12, .48);
  box(group, -3.7, .63, -1.72, 2.9, 1.25, 2.33, 'concrete');
  box(group, -3.7, 1.30, -1.72, 3.09, .14, 2.51, 'white');
  box(group, 3.9, .14, -2.5, 3.1, .25, 1.55, 'lawn');
  box(group, 3.9, .14, 2.5, 3.1, .25, 1.55, 'lawn');
  for (const x of [-.1, .72, 1.54]) {
    const panel = new T.Mesh(cube, materials.glass);
    panel.position.set(x, .30, -1.5);
    panel.rotation.x = -.26;
    panel.scale.set(.72, .09, 1.72);
    group.add(panel);
  }
  for (const x of [2.5, 5.3]) tree(group, x, 2.49, .25, .58);
  return group;
}

function building() {
  const group = new T.Group();
  const lower = basement();
  lower.position.y = -1.55;
  group.add(lower);
  box(group, 0, -.25, -1, 17.4, .50, 11.5, 'earth');
  box(group, 0, .008, 5.6, 17.4, .12, 1.7, 'paving');
  box(group, 0, .025, 4.95, 2.25, .14, 2.9, 'paving');
  box(group, -5.65, .04, 5.45, 2.55, .23, 1.15, 'lawn');
  box(group, 5.65, .04, 5.45, 2.55, .23, 1.15, 'lawn');
  for (const [x, z, size] of [[-7.6, 1.5, 1], [-7.55, -3.5, .86], [7.55, -3.8, 1.05], [5.65, 5.42, .85], [-5.65, 5.42, .8]]) {
    tree(group, x, z, .13, size);
  }
  for (let level = 0; level < 3; level += 1) exterior(group, .14 + level * 2.35);
  const upper = roof();
  upper.position.y = 7.15;
  group.add(upper);
  return group;
}

function furniture(group, bedroomX, bedroomZ, livingX, livingZ) {
  box(group, bedroomX, .22, bedroomZ, 1.4, .44, 2.0, 'wood');
  box(group, bedroomX, .49, bedroomZ, 1.31, .18, 1.89, 'white');
  box(group, bedroomX, .61, bedroomZ - .59, .94, .10, .44, 'fabric');
  box(group, livingX, .19, livingZ, 1.85, .38, .78, 'fabric');
  box(group, livingX, .45, livingZ - .3, 1.85, .5, .21, 'fabric');
  box(group, livingX, .22, livingZ + 1.02, .86, .40, .53, 'wood');
}

function apartment(type) {
  const group = new T.Group();
  const wide = type === 'hmp';
  const w = wide ? 8.7 : 7.35;
  const d = 6.1;
  box(group, 0, -.17, 0, w, .34, d, 'floor');
  box(group, w / 2 - .88, .015, -2.0, 1.62, .03, 1.95, 'tile');
  wallX(group, 0, -d / 2 + .07, w, 1.14);
  wallZ(group, -w / 2 + .07, 0, d, 1.14);
  wallZ(group, w / 2 - .07, 0, d, .75);
  wallX(group, -w / 2 + 1.0, d / 2 - .07, 2, .66);
  wallX(group, w / 2 - .55, d / 2 - .07, 1.1, .66);
  wallZ(group, -.52, -1.83, 2.43, 1.06);
  wallX(group, -w / 2 + 1.18, -.61, 2.36, 1.06);
  wallZ(group, w / 2 - 1.75, -2.10, 1.9, .95);
  wallX(group, w / 2 - .55, -1.0, 1.10, .95);
  box(group, w / 2 - .38, .44, -.1, .55, .88, 1.53, 'concrete');
  box(group, w / 2 - .38, .44, 1.12, .55, .88, .78, 'wood');
  box(group, w / 2 - .71, .23, -2.55, .63, .43, .72, 'white');
  furniture(group, -w / 2 + 1.4, -1.83, .93, .83);
  if (wide) {
    wallX(group, -w / 2 + 1.13, .21, 2.26, .9);
    box(group, -w / 2 + 1.01, .23, 1.61, .93, .46, 1.81, 'wood');
    box(group, -w / 2 + 1.01, .51, 1.61, .88, .14, 1.71, 'white');
    box(group, -w / 2 + 1.01, .61, 1.02, .61, .09, .35, 'fabric');
  }
  return group;
}

function floor(level) {
  const group = new T.Group();
  const ground = level === 'ground';
  box(group, 0, -.18, 0, 12.75, .36, 8.16, 'floor');
  box(group, 0, .005, 0, 12.55, .025, 1.28, 'paving');
  wallX(group, 0, -4.0, 12.75, 1.08);
  wallZ(group, -6.28, 0, 8, .95);
  wallZ(group, 6.28, 0, 8, .95);
  for (const x of [-4.23, -.03, 4.15]) {
    wallZ(group, x - 2.00, -2.33, 3.42, 1.1);
    wallZ(group, x - 2.00, 2.33, 3.42, 1.1);
    wallX(group, x - .43, -.70, 3.10, 1.08);
    wallX(group, x + .43, .70, 3.10, 1.08);
    wallZ(group, x + .10, -2.90, 2.03, .86);
    wallZ(group, x + .08, 2.93, 2.03, .86);
    box(group, x - .90, .22, -2.85, 1.05, .44, 1.58, 'white');
    box(group, x + 1.0, .22, 2.90, 1.05, .44, 1.58, 'white');
    box(group, x - .79, .25, 2.01, 1.1, .50, .53, 'fabric');
    box(group, x + .98, .25, -1.11, 1.10, .50, .53, 'fabric');
    box(group, x, .29, 3.98, 3.94, .58, .15, 'glass');
  }
  wallZ(group, 2.12, -2.33, 3.42, 1.1);
  wallZ(group, 2.12, 2.33, 3.42, 1.1);
  if (ground) {
    box(group, 0, -.12, 4.57, 12.75, .24, 1.05, 'lawn');
    box(group, 0, .01, 4.56, 2.4, .05, 1.07, 'paving');
  }
  if (level === 'second') {
    box(group, 0, -.11, 4.44, 12.75, .22, .88, 'paving');
    wallX(group, 0, 4.84, 12.75, .45, 'glass');
  }
  return group;
}

const views = {
  all: building, basement, ground: () => floor('ground'),
  first: () => floor('first'), second: () => floor('second'), roof,
  hmp: () => apartment('hmp'), his: () => apartment('his')
};

export function createModel(view) {
  return views[view]();
}
