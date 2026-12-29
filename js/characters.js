import * as THREE from 'three';

export const ROSTER = [
  {
    id: 'bao',
    name: 'Bao',
    emoji: '🐼',
    title: 'Bamboo Panda',
    specialNote: 'Balanced martial artist. Ultimate: Bamboo Meteor Slam!',
    ultimateName: 'BAMBOO METEOR SLAM!',
    power: 82,
    speed: 80,
    fluff: 95,
    stats: { speed: 7.5, power: 1.04, weight: 1.0 },
    colors: {
      fur: 0xf7f5f2,
      secondary: 0x22232b,
      belly: 0xffffff,
      earInner: 0x22232b,
      paw: 0xffb3c6,
      accent: 0xff476f,
      spark: 0xff5d8f
    },
    accessory: 'headband',
    earScale: 1.0,
    tailScale: 0.9
  },
  {
    id: 'barnaby',
    name: 'Barnaby',
    emoji: '🐻',
    title: 'Honey Grizzly',
    specialNote: 'Heavy brawler with a honey pot. Ultimate: Honey Quake!',
    ultimateName: 'MEGA HONEY QUAKE!',
    power: 96,
    speed: 66,
    fluff: 98,
    stats: { speed: 6.5, power: 1.18, weight: 1.18 },
    colors: {
      fur: 0x9c5a32,
      secondary: 0x6b3a1e,
      belly: 0xe6b88a,
      earInner: 0xd99b66,
      paw: 0xffc49b,
      accent: 0xffbe0b,
      spark: 0xffd166
    },
    accessory: 'honeypot',
    earScale: 0.95,
    tailScale: 0.85
  },
  {
    id: 'kuro',
    name: 'Kuro',
    emoji: '🌑',
    title: 'Shadow Black Bear',
    specialNote: 'Ninja bear with a scroll. Ultimate: Eclipse Hurricane!',
    ultimateName: 'ECLIPSE HURRICANE!',
    power: 78,
    speed: 95,
    fluff: 84,
    stats: { speed: 8.4, power: 0.98, weight: 0.92 },
    colors: {
      fur: 0x282636,
      secondary: 0x161521,
      belly: 0x514c6e,
      earInner: 0x8b5cf6,
      paw: 0xc4b5fd,
      accent: 0x8b5cf6,
      spark: 0xa78bfa
    },
    accessory: 'ninja',
    earScale: 1.0,
    tailScale: 0.8
  },
  {
    id: 'mochi',
    name: 'Mochi',
    emoji: '❄️',
    title: 'Frost Polar Bear',
    specialNote: 'Cozy earmuff brawler. Ultimate: Blizzard Avalanche!',
    ultimateName: 'BLIZZARD AVALANCHE!',
    power: 88,
    speed: 74,
    fluff: 100,
    stats: { speed: 7.1, power: 1.08, weight: 1.08 },
    colors: {
      fur: 0xf4f9ff,
      secondary: 0xdbeafe,
      belly: 0xffffff,
      earInner: 0x7dd3fc,
      paw: 0xbae6fd,
      accent: 0x38bdf8,
      spark: 0x38bdf8
    },
    accessory: 'earmuffs',
    earScale: 0.92,
    tailScale: 1.0
  },
  {
    id: 'pip',
    name: 'Pip',
    emoji: '🦊',
    title: 'Acrobat Red Panda',
    specialNote: 'Striped-tail trickster. Ultimate: Comet Tail Spin!',
    ultimateName: 'COMET TAIL SPIN!',
    power: 74,
    speed: 96,
    fluff: 92,
    stats: { speed: 8.6, power: 0.94, weight: 0.88 },
    colors: {
      fur: 0xd95d39,
      secondary: 0x3a241d,
      belly: 0xffe8d6,
      earInner: 0xfff3e6,
      paw: 0xffb5a7,
      accent: 0x2ec4b6,
      spark: 0xff9f1c
    },
    accessory: 'scarf',
    earScale: 1.15,
    tailScale: 1.9
  },
  {
    id: 'sunny',
    name: 'Sunny',
    emoji: '🌟',
    title: 'Golden Sun Bear',
    specialNote: 'Radiant striker. Ultimate: Supernova Bear Crash!',
    ultimateName: 'SUPERNOVA CRASH!',
    power: 84,
    speed: 86,
    fluff: 86,
    stats: { speed: 7.9, power: 1.02, weight: 0.96 },
    colors: {
      fur: 0x45374a,
      secondary: 0x2c2230,
      belly: 0xffd166,
      earInner: 0xffd166,
      paw: 0xffe699,
      accent: 0xffd166,
      spark: 0xfde047
    },
    accessory: 'suncrest',
    earScale: 0.95,
    tailScale: 0.85
  },
  {
    id: 'berry',
    name: 'Berry',
    emoji: '🐨',
    title: 'Plush Star Koala',
    specialNote: 'Caped cuddle champ. Ultimate: Starlight Galaxy Drop!',
    ultimateName: 'STARLIGHT GALAXY DROP!',
    power: 80,
    speed: 82,
    fluff: 99,
    stats: { speed: 7.6, power: 1.0, weight: 0.95 },
    colors: {
      fur: 0xa693c9,
      secondary: 0x7b68a6,
      belly: 0xf3ecff,
      earInner: 0xffc2d9,
      paw: 0xffb3c6,
      accent: 0xf472b6,
      spark: 0xf472b6
    },
    accessory: 'cape',
    earScale: 1.45,
    tailScale: 0.75
  },
  {
    id: 'biscuit',
    name: 'Biscuit',
    emoji: '🥊',
    title: 'Caramel Boxer Bear',
    specialNote: 'Championship boxer. Ultimate: Caramel Knockout!',
    ultimateName: 'CARAMEL KNOCKOUT!',
    power: 86,
    speed: 88,
    fluff: 90,
    stats: { speed: 8.0, power: 1.06, weight: 0.98 },
    colors: {
      fur: 0xd99b52,
      secondary: 0xb07230,
      belly: 0xfff1d6,
      earInner: 0xffe0b2,
      paw: 0xffc8dd,
      accent: 0xef4444,
      spark: 0xfb7185
    },
    accessory: 'wraps',
    earScale: 1.0,
    tailScale: 0.95
  }
];

let cachedFurBump = null;
function getFurBumpTexture() {
  if (cachedFurBump) return cachedFurBump;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2000; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 128;
    const v = 85 + Math.floor(Math.random() * 120);
    ctx.strokeStyle = `rgb(${v},${v},${v})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y + 4 + Math.random() * 4);
    ctx.stroke();
  }
  cachedFurBump = new THREE.CanvasTexture(c);
  cachedFurBump.wrapS = THREE.RepeatWrapping;
  cachedFurBump.wrapT = THREE.RepeatWrapping;
  cachedFurBump.repeat.set(3, 3);
  return cachedFurBump;
}

function furMat(color, bumpMap) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.88,
    metalness: 0.02,
    bumpMap,
    bumpScale: 0.04
  });
}

function accentMat(color, emissiveIntensity = 0.25) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.18,
    emissive: color,
    emissiveIntensity
  });
}

/**
 * Builds a detailed, multi-jointed, fluffy 3D bear fighter with toe-beans & props.
 */
export function buildBearMesh(charDef) {
  const c = charDef.colors;
  const bump = getFurBumpTexture();
  const root = new THREE.Group();
  const flashMats = [];

  const mainFur = furMat(c.fur, bump);
  const secFur = furMat(c.secondary, bump);
  const bellyMat = furMat(c.belly, bump);
  const earInnerMat = new THREE.MeshStandardMaterial({ color: c.earInner, roughness: 0.82 });
  const pawMat = new THREE.MeshStandardMaterial({ color: c.paw, roughness: 0.55 });
  const accMat = accentMat(c.accent, 0.25);
  const goldMat = accentMat(0xffd166, 0.35);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0e0e14, roughness: 0.08, metalness: 0.35 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x1a141c, roughness: 0.15, metalness: 0.25 });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xff8fab, transparent: true, opacity: 0.68 });

  flashMats.push(mainFur, secFur, bellyMat);

  // Hip / Torso pivot
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.96;
  root.add(torsoPivot);

  // Plump fluffy torso
  const torsoGeo = new THREE.SphereGeometry(0.57, 26, 22);
  torsoGeo.scale(1.05, 1.12, 0.95);
  const torso = new THREE.Mesh(torsoGeo, mainFur);
  torso.castShadow = true;
  torso.receiveShadow = true;
  torsoPivot.add(torso);

  // Soft belly patch
  const bellyGeo = new THREE.SphereGeometry(0.43, 22, 18);
  bellyGeo.scale(0.92, 1.05, 0.62);
  const belly = new THREE.Mesh(bellyGeo, bellyMat);
  belly.position.set(0, -0.04, 0.3);
  torsoPivot.add(belly);

  // Fluffy collar & hip tufts
  for (let i = -2; i <= 2; i++) {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 10), mainFur);
    tuft.position.set(i * 0.14, 0.45, 0.28 - Math.abs(i) * 0.05);
    tuft.castShadow = true;
    torsoPivot.add(tuft);
  }

  // Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.32, -0.46);
  if (charDef.id === 'pip') {
    // Striped Red Panda fluffy tail!
    for (let s = 0; s < 4; s++) {
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(0.21 - s * 0.02, 12, 12),
        s % 2 === 0 ? mainFur : bellyMat
      );
      seg.position.set(0, s * 0.06, -0.18 - s * 0.22);
      seg.castShadow = true;
      tailPivot.add(seg);
    }
  } else {
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.2 * charDef.tailScale, 12, 12), secFur);
    tail.castShadow = true;
    tailPivot.add(tail);
  }
  torsoPivot.add(tailPivot);

  // Head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.85, 0.04);
  torsoPivot.add(headPivot);

  const headGeo = new THREE.SphereGeometry(0.5, 26, 22);
  headGeo.scale(1.1, 0.98, 1.02);
  const head = new THREE.Mesh(headGeo, mainFur);
  head.castShadow = true;
  headPivot.add(head);

  // Cute crown fluff tuft on top of head
  const crownTuft = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), mainFur);
  crownTuft.scale.set(0.8, 1.35, 0.8);
  crownTuft.position.set(0, 0.48, 0.06);
  headPivot.add(crownTuft);

  // Cheek puffs + blush
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 12), mainFur);
    cheek.position.set(side * 0.37, -0.1, 0.16);
    headPivot.add(cheek);

    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), blushMat);
    blush.scale.set(1.3, 0.7, 0.4);
    blush.position.set(side * 0.29, -0.06, 0.43);
    headPivot.add(blush);
  });

  // Snout, glossy nose & cute 3D mouth
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 14), bellyMat);
  snout.scale.set(1.18, 0.86, 0.95);
  snout.position.set(0, -0.11, 0.44);
  headPivot.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), noseMat);
  nose.scale.set(1.25, 0.85, 0.8);
  nose.position.set(0, -0.04, 0.6);
  headPivot.add(nose);

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 8, 16, Math.PI), noseMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.14, 0.57);
  headPivot.add(smile);

  // Panda eye patches
  if (charDef.id === 'bao') {
    [-1, 1].forEach((side) => {
      const patch = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), secFur);
      patch.scale.set(1.12, 0.92, 0.45);
      patch.position.set(side * 0.19, 0.08, 0.43);
      patch.rotation.z = side * -0.25;
      headPivot.add(patch);
    });
  }

  // Glossy Eyes (double catchlight!) + Expressive Eyebrows
  const brows = [];
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 14), eyeMat);
    eye.position.set(side * 0.185, 0.085, 0.47);
    headPivot.add(eye);

    const shine1 = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), shineMat);
    shine1.position.set(side * 0.185 + 0.02, 0.11, 0.53);
    headPivot.add(shine1);

    const shine2 = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), shineMat);
    shine2.position.set(side * 0.185 - 0.02, 0.065, 0.53);
    headPivot.add(shine2);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.038, 0.045), secFur);
    brow.position.set(side * 0.185, 0.21, 0.48);
    brow.rotation.z = side * -0.15;
    headPivot.add(brow);
    brows.push(brow);
  });

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(
      new THREE.SphereGeometry(0.185 * charDef.earScale, 14, 14),
      charDef.id === 'bao' ? secFur : mainFur
    );
    ear.scale.set(1, 1, 0.65);
    ear.position.set(side * 0.4, 0.4, 0.02);
    ear.castShadow = true;
    headPivot.add(ear);

    const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.105 * charDef.earScale, 10, 10), earInnerMat);
    earIn.scale.set(1, 1, 0.5);
    earIn.position.set(side * 0.4, 0.4, 0.085);
    headPivot.add(earIn);
  });

  // Character-Specific 3D Props & Accessories
  let ribbonTail = null;
  if (charDef.accessory === 'headband') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.055, 10, 28), accMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.22;
    headPivot.add(band);

    ribbonTail = new THREE.Group();
    ribbonTail.position.set(-0.18, 0.2, -0.48);
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.45, 0.03), accMat);
    t1.position.y = -0.2;
    t1.rotation.set(0.35, 0, 0.3);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.03), accMat);
    t2.position.set(0.1, -0.18, 0);
    t2.rotation.set(0.25, 0, -0.25);
    ribbonTail.add(t1, t2);
    headPivot.add(ribbonTail);
  } else if (charDef.accessory === 'honeypot') {
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.085, 10, 24), accMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.48;
    torsoPivot.add(scarf);

    // 3D Honey Pot strapped to hip!
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), goldMat);
    pot.scale.set(1, 1.15, 1);
    pot.position.set(-0.52, -0.25, 0.12);
    torsoPivot.add(pot);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), secFur);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-0.52, -0.04, 0.12);
    torsoPivot.add(rim);
  } else if (charDef.accessory === 'ninja') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.055, 10, 28), accMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.22;
    headPivot.add(band);

    // Crescent crest on forehead
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), goldMat);
    crest.position.set(0, 0.24, 0.5);
    headPivot.add(crest);

    // Ninja scroll on back
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.85, 12), accMat);
    scroll.position.set(0, 0.1, -0.48);
    scroll.rotation.z = 0.7;
    torsoPivot.add(scroll);
  } else if (charDef.accessory === 'earmuffs') {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.04, 8, 24, Math.PI), accMat);
    arc.position.y = 0.06;
    headPivot.add(arc);
    [-1, 1].forEach((side) => {
      const muff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), accMat);
      muff.position.set(side * 0.52, 0.06, 0);
      headPivot.add(muff);
    });
  } else if (charDef.accessory === 'scarf') {
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 10, 24), accMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.48;
    torsoPivot.add(scarf);

    ribbonTail = new THREE.Group();
    ribbonTail.position.set(-0.26, 0.42, 0.34);
    const scarfEnd = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.44, 0.06), accMat);
    scarfEnd.position.y = -0.2;
    scarfEnd.rotation.z = 0.22;
    ribbonTail.add(scarfEnd);
    torsoPivot.add(ribbonTail);
  } else if (charDef.accessory === 'suncrest') {
    const sun = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldMat);
    sun.scale.set(1, 1, 0.35);
    sun.position.set(0, 0.12, 0.51);
    torsoPivot.add(sun);
  } else if (charDef.accessory === 'cape') {
    ribbonTail = new THREE.Group();
    ribbonTail.position.set(0, 0.42, -0.44);
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.98, 0.05), accMat);
    cape.position.y = -0.46;
    cape.rotation.x = 0.22;
    cape.castShadow = true;
    ribbonTail.add(cape);

    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
    star.scale.set(1, 1, 0.35);
    star.position.set(0, -0.45, -0.05);
    ribbonTail.add(star);
    torsoPivot.add(ribbonTail);
  } else if (charDef.accessory === 'wraps') {
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.06, 10, 24), goldMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = -0.26;
    torsoPivot.add(belt);
  }

  // Two-Segment Articulated Arms with Toe-Bean Paws
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.58, 0.3, 0.04);

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.155, 0.22, 8, 12),
      charDef.id === 'bao' ? secFur : mainFur
    );
    upper.position.y = -0.14;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.28, 0);
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.145, 0.2, 8, 12),
      charDef.id === 'bao' ? secFur : mainFur
    );
    forearm.position.y = -0.14;
    forearm.castShadow = true;
    elbow.add(forearm);

    const fist = new THREE.Mesh(
      new THREE.SphereGeometry(charDef.accessory === 'wraps' ? 0.26 : 0.22, 16, 14),
      charDef.accessory === 'wraps' ? accMat : (charDef.id === 'bao' ? secFur : mainFur)
    );
    fist.position.y = -0.3;
    fist.castShadow = true;
    elbow.add(fist);

    // Cute palm pad + 3 mini toe-beans
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), pawMat);
    pad.position.set(0, -0.33, 0.16);
    elbow.add(pad);
    [-0.08, 0, 0.08].forEach((tx, idx) => {
      const bean = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), pawMat);
      bean.position.set(tx, -0.23 - (idx === 1 ? 0.01 : 0.025), 0.18);
      elbow.add(bean);
    });

    return { shoulder, elbow };
  };

  const leftArmRig = makeArm(-1);
  const rightArmRig = makeArm(1);
  torsoPivot.add(leftArmRig.shoulder, rightArmRig.shoulder);

  // Two-Segment Articulated Legs
  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.27, 0.54, 0);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.185, 0.18, 8, 12),
      charDef.id === 'bao' ? secFur : mainFur
    );
    thigh.position.y = -0.13;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.26, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.165, 0.16, 8, 12),
      charDef.id === 'bao' ? secFur : mainFur
    );
    shin.position.y = -0.12;
    shin.castShadow = true;
    knee.add(shin);

    const foot = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 14, 12),
      charDef.id === 'bao' ? secFur : mainFur
    );
    foot.scale.set(1.0, 0.72, 1.42);
    foot.position.set(0, -0.24, 0.1);
    foot.castShadow = true;
    knee.add(foot);

    return { hip, knee };
  };

  const leftLegRig = makeLeg(-1);
  const rightLegRig = makeLeg(1);
  root.add(leftLegRig.hip, rightLegRig.hip);

  // Guard bubble
  const shield = new THREE.Mesh(
    new THREE.SphereGeometry(1.22, 24, 20),
    new THREE.MeshBasicMaterial({
      color: c.accent,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending
    })
  );
  shield.position.y = 1.05;
  shield.visible = false;
  root.add(shield);

  // Ultimate Ready Aura Ring at feet
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.25, 32),
    new THREE.MeshBasicMaterial({
      color: c.spark,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.04;
  auraRing.visible = false;
  root.add(auraRing);

  // Ground shadow blob
  const shadowBlob = new THREE.Mesh(
    new THREE.CircleGeometry(0.8, 24),
    new THREE.MeshBasicMaterial({ color: 0x090514, transparent: true, opacity: 0.42 })
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.02;
  root.add(shadowBlob);

  return {
    root,
    torsoPivot,
    headPivot,
    leftArm: leftArmRig.shoulder,
    leftElbow: leftArmRig.elbow,
    rightArm: rightArmRig.shoulder,
    rightElbow: rightArmRig.elbow,
    leftLeg: leftLegRig.hip,
    leftKnee: leftLegRig.knee,
    rightLeg: rightLegRig.hip,
    rightKnee: rightLegRig.knee,
    tailPivot,
    ribbonTail,
    brows,
    shield,
    auraRing,
    shadowBlob,
    flashMats
  };
}
