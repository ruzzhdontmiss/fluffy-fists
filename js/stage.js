import * as THREE from 'three';

function createFloorTexture(baseHex, lineHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 3;
  for (let i = 0; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  for (let i = 0; i < 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
  grad.addColorStop(0, 'rgba(255,255,255,0.14)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export class StageManager {
  constructor(scene) {
    this.scene = scene;
    this.stageGroup = new THREE.Group();
    this.vfxGroup = new THREE.Group();
    this.scene.add(this.stageGroup);
    this.scene.add(this.vfxGroup);

    this.particles = [];
    this.petals = [];
    this.crystals = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.stageId = 'sakura';
  }

  loadStage(stageId = 'sakura') {
    this.stageId = stageId;
    while (this.stageGroup.children.length) {
      this.stageGroup.remove(this.stageGroup.children[0]);
    }
    this.petals = [];
    this.crystals = [];

    const themes = {
      sakura: {
        sky: 0x24133d,
        fog: 0x331c54,
        floorHex: '#c98e5b',
        lineHex: 'rgba(60, 25, 10, 0.28)',
        rim: 0xff8fab,
        ring: 0xffd166,
        petal: 0xffb3c6,
        moon: 0xffe8d6
      },
      bamboo: {
        sky: 0x0f2b27,
        fog: 0x163c35,
        floorHex: '#7d6846',
        lineHex: 'rgba(15, 45, 30, 0.35)',
        rim: 0x4ade80,
        ring: 0xa3e635,
        petal: 0xbef264,
        moon: 0xd9f99d
      },
      starlight: {
        sky: 0x070a1a,
        fog: 0x111736,
        floorHex: '#28315c',
        lineHex: 'rgba(120, 180, 255, 0.25)',
        rim: 0x38bdf8,
        ring: 0xc084fc,
        petal: 0x93c5fd,
        moon: 0xe0f2fe
      }
    };

    const t = themes[stageId] || themes.sakura;
    this.scene.background = new THREE.Color(t.sky);
    this.scene.fog = new THREE.FogExp2(t.fog, 0.017);

    const floorTex = createFloorTexture(t.floorHex, t.lineHex);

    // Main circular Tekken-style arena platform + stone rim
    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(12.6, 13.8, 1.5, 64),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.5, metalness: 0.14 })
    );
    platform.position.y = -0.75;
    platform.receiveShadow = true;
    this.stageGroup.add(platform);

    const outerTrim = new THREE.Mesh(
      new THREE.TorusGeometry(12.55, 0.24, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0x332d44, roughness: 0.65 })
    );
    outerTrim.rotation.x = Math.PI / 2;
    outerTrim.position.y = -0.02;
    this.stageGroup.add(outerTrim);

    // Glowing arena boundary ring & center emblem
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(9.55, 9.95, 64),
      new THREE.MeshBasicMaterial({ color: t.ring, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.015;
    this.stageGroup.add(ring);

    const centerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.38, 48),
      new THREE.MeshBasicMaterial({ color: t.rim, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.y = 0.012;
    this.stageGroup.add(centerRing);

    // Glowing Moon / Sun Orb in sky
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 24, 24),
      new THREE.MeshBasicMaterial({ color: t.moon })
    );
    moon.position.set(0, 12.5, -34);
    this.stageGroup.add(moon);

    // Starfield in background sky
    const starGeo = new THREE.OctahedronGeometry(0.11, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const starCount = stageId === 'starlight' ? 140 : 60;
    for (let i = 0; i < starCount; i++) {
      const s = new THREE.Mesh(starGeo, starMat);
      s.position.set(
        (Math.random() - 0.5) * 60,
        4 + Math.random() * 22,
        -18 - Math.random() * 22
      );
      s.scale.setScalar(0.5 + Math.random() * 1.1);
      this.stageGroup.add(s);
    }

    // Stage-Specific Scenery
    if (stageId === 'sakura') {
      // Torii Gate
      const toriiMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.42 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1d1b26, roughness: 0.7 });
      [-2.9, 2.9].forEach((px) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.32, 5.6, 14), toriiMat);
        col.position.set(px, 2.8, -8.4);
        this.stageGroup.add(col);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.55, 14), darkMat);
        base.position.set(px, 0.27, -8.4);
        this.stageGroup.add(base);
      });
      const lintel1 = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.44, 0.58), toriiMat);
      lintel1.position.set(0, 5.45, -8.4);
      this.stageGroup.add(lintel1);
      const lintel2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 0.42), toriiMat);
      lintel2.position.set(0, 4.5, -8.4);
      this.stageGroup.add(lintel2);

      // Multi-tiered Pagoda Temple in far background
      const pagMat = new THREE.MeshStandardMaterial({ color: 0x2a1d3d, roughness: 0.8 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x4b2a5e, roughness: 0.65 });
      for (let tier = 0; tier < 3; tier++) {
        const w = 4.6 - tier * 1.0;
        const y = 1.6 + tier * 2.2;
        const body = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 1.8, w * 0.7), pagMat);
        body.position.set(9.5, y, -16);
        this.stageGroup.add(body);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.85, 0.9, 4), roofMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.set(9.5, y + 1.25, -16);
        this.stageGroup.add(roof);
      }
    } else if (stageId === 'bamboo') {
      // Glowing Jade Waterfall Cliff
      const cliff = new THREE.Mesh(
        new THREE.BoxGeometry(7.5, 12, 3),
        new THREE.MeshStandardMaterial({ color: 0x1e3830, roughness: 0.92 })
      );
      cliff.position.set(0, 5.5, -14.5);
      this.stageGroup.add(cliff);

      const waterfall = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 11.5),
        new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.72 })
      );
      waterfall.position.set(0, 5.5, -12.9);
      this.stageGroup.add(waterfall);
    } else if (stageId === 'starlight') {
      // Floating Crystal Obelisks
      [-6.8, -3.4, 3.4, 6.8].forEach((px, idx) => {
        const crystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.85, 0),
          new THREE.MeshStandardMaterial({
            color: t.ring,
            emissive: t.ring,
            emissiveIntensity: 0.95,
            roughness: 0.15
          })
        );
        crystal.scale.set(0.68, 2.0, 0.68);
        crystal.position.set(px, 2.6 + (idx % 2) * 0.8, -7.4);
        crystal.userData = { baseY: crystal.position.y, phase: idx * 1.4 };
        this.stageGroup.add(crystal);
        this.crystals.push(crystal);
      });
    }

    // Distant mountain silhouettes
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const dist = 25 + (i % 2) * 5;
      const h = 8.5 + (i % 3) * 4.5;
      const m = new THREE.Mesh(
        new THREE.ConeGeometry(6.8, h, 7),
        new THREE.MeshStandardMaterial({ color: t.fog, roughness: 0.95 })
      );
      m.position.set(Math.cos(angle) * dist, h * 0.4 - 2, Math.sin(angle) * dist - 6);
      this.stageGroup.add(m);
    }

    // Perimeter lanterns & lush trees/bamboo
    for (let i = 0; i < 6; i++) {
      const x = -10 + i * 4;
      const z = -6.8 - (i % 2) * 1.4;

      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.22, 2.2, 8),
        new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.9 })
      );
      post.position.set(x, 1.1, z);
      this.stageGroup.add(post);

      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 12, 12),
        new THREE.MeshBasicMaterial({ color: t.ring })
      );
      lamp.position.set(x, 2.38, z);
      this.stageGroup.add(lamp);

      if (stageId === 'sakura' && (i === 0 || i === 5 || i === 1 || i === 4)) {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.25, 0.42, 3.8, 8),
          new THREE.MeshStandardMaterial({ color: 0x4a2e2b, roughness: 0.9 })
        );
        trunk.position.set(x * 1.15, 1.9, z - 2.2);
        this.stageGroup.add(trunk);

        // Multi-cluster sakura blossom canopy
        const offsets = [[0, 4.2, 0], [-1.1, 3.8, 0.3], [1.1, 3.9, -0.2]];
        offsets.forEach(([ox, oy, oz], idx) => {
          const canopy = new THREE.Mesh(
            new THREE.SphereGeometry(idx === 0 ? 2.1 : 1.45, 14, 12),
            new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0xff9ebb : 0xffb3c6, roughness: 0.85 })
          );
          canopy.scale.set(1.2, 0.82, 1.0);
          canopy.position.set(x * 1.15 + ox, oy, z - 2.2 + oz);
          this.stageGroup.add(canopy);
        });
      } else if (stageId === 'bamboo') {
        const stalk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.17, 8.6, 8),
          new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.55 })
        );
        stalk.position.set(x * 1.1, 4.2, z - 2.0);
        this.stageGroup.add(stalk);

        const leaves = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 10, 8),
          new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 })
        );
        leaves.scale.set(1.3, 0.65, 1.0);
        leaves.position.set(x * 1.1, 6.2, z - 2.0);
        this.stageGroup.add(leaves);
      }
    }

    // Floating ambient petals / fireflies
    const petalGeo = new THREE.PlaneGeometry(0.18, 0.12);
    const petalMat = new THREE.MeshBasicMaterial({
      color: t.petal,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88
    });
    for (let i = 0; i < 65; i++) {
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.position.set(
        (Math.random() - 0.5) * 24,
        Math.random() * 8.5 + 0.5,
        (Math.random() - 0.5) * 11 - 1
      );
      p.userData = {
        vy: -0.45 - Math.random() * 0.65,
        vx: (Math.random() - 0.5) * 0.65,
        rot: (Math.random() - 0.5) * 3.5
      };
      this.stageGroup.add(p);
      this.petals.push(p);
    }
  }

  spawnHitSparks(pos, colorHex, count = 18, speed = 7.5) {
    const geo = new THREE.OctahedronGeometry(0.18, 0);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const spd = speed * (0.45 + Math.random() * 0.85);
      mesh.userData = {
        vel: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * spd,
          Math.abs(Math.cos(phi)) * spd + 2.0,
          Math.sin(phi) * Math.sin(theta) * spd * 0.5
        ),
        life: 0.42 + Math.random() * 0.22,
        maxLife: 0.6
      };
      this.vfxGroup.add(mesh);
      this.particles.push(mesh);
    }
  }

  spawnDust(pos, count = 6) {
    const geo = new THREE.SphereGeometry(0.2, 8, 8);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfff3e6, transparent: true, opacity: 0.68 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos.x + (Math.random() - 0.5) * 0.5, 0.12, pos.z);
      mesh.userData = {
        vel: new THREE.Vector3((Math.random() - 0.5) * 2.8, 0.9 + Math.random() * 1.4, (Math.random() - 0.5) * 1.2),
        life: 0.35,
        maxLife: 0.35
      };
      this.vfxGroup.add(mesh);
      this.particles.push(mesh);
    }
  }

  spawnShockwave(pos, colorHex = 0xffd166, maxScale = 5.0) {
    const geo = new THREE.RingGeometry(0.4, 0.82, 36);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, 0.08, pos.z);
    ring.userData = { life: 0.42, maxLife: 0.42, maxScale };
    this.vfxGroup.add(ring);
    this.shockwaves.push(ring);
  }

  spawnComicWord(pos, text, color = '#ffd166') {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.font = '900 48px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1b102e';
    ctx.strokeText(text, 160, 64);
    ctx.fillStyle = color;
    ctx.fillText(text, 160, 64);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(pos.x, pos.y + 1.6, pos.z + 0.6);
    sprite.scale.set(2.9, 1.25, 1);
    sprite.userData = { life: 0.6, maxLife: 0.6 };
    this.vfxGroup.add(sprite);
    this.floatingTexts.push(sprite);
  }

  update(dt) {
    const now = performance.now() * 0.001;
    for (const c of this.crystals) {
      c.position.y = c.userData.baseY + Math.sin(now * 1.8 + c.userData.phase) * 0.32;
      c.rotation.y += dt * 0.7;
    }

    for (const p of this.petals) {
      p.position.y += p.userData.vy * dt;
      p.position.x += Math.sin(now * 1.5 + p.position.z) * 0.4 * dt + p.userData.vx * dt;
      p.rotation.z += p.userData.rot * dt;
      p.rotation.x += p.userData.rot * 0.6 * dt;
      if (p.position.y < 0.05) {
        p.position.y = 8.0 + Math.random() * 2;
        p.position.x = (Math.random() - 0.5) * 22;
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const m = this.particles[i];
      m.userData.life -= dt;
      m.userData.vel.y -= 14 * dt;
      m.position.addScaledVector(m.userData.vel, dt);
      m.rotation.x += 9 * dt;
      m.rotation.y += 9 * dt;
      const ratio = Math.max(0, m.userData.life / m.userData.maxLife);
      m.material.opacity = ratio;
      m.scale.setScalar(0.5 + ratio * 0.85);
      if (m.userData.life <= 0) {
        this.vfxGroup.remove(m);
        m.material.dispose();
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.userData.life -= dt;
      const prog = 1 - Math.max(0, s.userData.life / s.userData.maxLife);
      s.scale.setScalar(1 + prog * s.userData.maxScale);
      s.material.opacity = 1 - prog;
      if (s.userData.life <= 0) {
        this.vfxGroup.remove(s);
        s.geometry.dispose();
        s.material.dispose();
        this.shockwaves.splice(i, 1);
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const sp = this.floatingTexts[i];
      sp.userData.life -= dt;
      sp.position.y += 1.9 * dt;
      const ratio = Math.max(0, sp.userData.life / sp.userData.maxLife);
      sp.material.opacity = ratio;
      if (sp.userData.life <= 0) {
        this.vfxGroup.remove(sp);
        sp.material.map.dispose();
        sp.material.dispose();
        this.floatingTexts.splice(i, 1);
      }
    }
  }
}
