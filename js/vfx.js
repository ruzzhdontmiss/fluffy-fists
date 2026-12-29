import * as THREE from 'three';

/**
 * High-impact 3D combat VFX: sweeping kick arcs, sonic punch cones,
 * speed lines, star bursts, and shockwave rings.
 */
export class VFXManager {
  constructor(scene) {
    this.group = new THREE.Group();
    scene.add(this.group);
    this.effects = [];
  }

  /**
   * 3D glowing crescent arc for kicks, jabs, and uppercuts.
   */
  spawnSlashArc({ pos, facing, color, radius = 1.6, tube = 0.22, tiltX = 0, tiltZ = 0, rotYStart = 0, spinSpeed = 12, life = 0.24 }) {
    const geo = new THREE.RingGeometry(radius - tube, radius, 28, 1, 0, Math.PI * 1.15);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.x = Math.PI / 2 + tiltX;
    mesh.rotation.z = tiltZ;
    mesh.rotation.y = rotYStart;

    this.group.add(mesh);
    this.effects.push({
      mesh,
      life,
      maxLife: life,
      update: (dt, prog) => {
        mesh.rotation.z += facing * spinSpeed * dt;
        mesh.scale.setScalar(0.85 + prog * 0.45);
        mat.opacity = (1 - prog) * 0.95;
      }
    });
  }

  /**
   * Sonic boom cone + speed rings for Flying Bear Punch.
   */
  spawnSonicCone(pos, facing, color) {
    const geo = new THREE.ConeGeometry(0.9, 1.9, 20, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const cone = new THREE.Mesh(geo, mat);
    cone.position.set(pos.x + facing * 0.75, pos.y + 1.0, pos.z);
    cone.rotation.z = facing === 1 ? -Math.PI / 2 : Math.PI / 2;
    this.group.add(cone);

    this.effects.push({
      mesh: cone,
      life: 0.28,
      maxLife: 0.28,
      update: (dt, prog) => {
        cone.position.x += facing * 11 * dt;
        cone.scale.set(1 + prog * 0.5, 1 + prog * 0.3, 1 + prog * 0.5);
        mat.opacity = (1 - prog) * 0.75;
      }
    });
  }

  /**
   * Speed line streaks trailing behind fast flying attacks.
   */
  spawnSpeedStreak(pos, facing, color) {
    const geo = new THREE.BoxGeometry(1.1, 0.06, 0.06);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const streak = new THREE.Mesh(geo, mat);
    streak.position.set(
      pos.x - facing * 0.4,
      pos.y + 0.5 + Math.random() * 1.1,
      (Math.random() - 0.5) * 0.7
    );
    this.group.add(streak);
    this.effects.push({
      mesh: streak,
      life: 0.22,
      maxLife: 0.22,
      update: (dt, prog) => {
        streak.position.x -= facing * 6 * dt;
        streak.scale.x = 1 + prog * 0.8;
        mat.opacity = (1 - prog) * 0.85;
      }
    });
  }

  /**
   * Rising spiral aura for Skyward Uppercut.
   */
  spawnUppercutSpiral(pos, color) {
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.TorusGeometry(0.65 + i * 0.22, 0.07, 8, 24);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(pos.x, pos.y + 0.4 + i * 0.45, pos.z);
      this.group.add(ring);
      this.effects.push({
        mesh: ring,
        life: 0.34,
        maxLife: 0.34,
        update: (dt, prog) => {
          ring.position.y += 7.5 * dt;
          ring.scale.setScalar(1 + prog * 0.8);
          mat.opacity = (1 - prog) * 0.9;
        }
      });
    }
  }

  /**
   * Dramatic Ultimate activation burst: expanding golden & character-colored rings + star pillar.
   */
  spawnUltimateBurst(pos, color) {
    const pillarGeo = new THREE.CylinderGeometry(0.95, 1.35, 7.5, 20, 1, true);
    const pillarMat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.set(pos.x, 3.6, pos.z);
    this.group.add(pillar);
    this.effects.push({
      mesh: pillar,
      life: 0.45,
      maxLife: 0.45,
      update: (dt, prog) => {
        pillar.rotation.y += 10 * dt;
        pillar.scale.set(1 + prog * 1.4, 1, 1 + prog * 1.4);
        pillarMat.opacity = (1 - prog) * 0.65;
      }
    });

    for (let i = 0; i < 2; i++) {
      const geo = new THREE.TorusGeometry(0.9 + i * 0.4, 0.1, 8, 28);
      const mat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xffd166 : color,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const torus = new THREE.Mesh(geo, mat);
      torus.rotation.x = Math.PI / 2;
      torus.position.set(pos.x, 0.25 + i * 0.4, pos.z);
      this.group.add(torus);
      this.effects.push({
        mesh: torus,
        life: 0.48,
        maxLife: 0.48,
        update: (dt, prog) => {
          torus.scale.setScalar(1 + prog * 3.2);
          mat.opacity = (1 - prog) * 0.95;
        }
      });
    }
  }

  /**
   * Subtle rising sparkle while Ultimate is fully charged.
   */
  spawnAuraSpark(pos, color) {
    const geo = new THREE.OctahedronGeometry(0.11, 0);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Mesh(geo, mat);
    sp.position.set(pos.x + (Math.random() - 0.5) * 1.3, 0.2, pos.z + (Math.random() - 0.5) * 0.8);
    this.group.add(sp);
    this.effects.push({
      mesh: sp,
      life: 0.45,
      maxLife: 0.45,
      update: (dt, prog) => {
        sp.position.y += 2.6 * dt;
        sp.rotation.y += 8 * dt;
        mat.opacity = (1 - prog) * 0.9;
      }
    });
  }

  update(dt) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      fx.life -= dt;
      const prog = Math.min(1, 1 - fx.life / fx.maxLife);
      fx.update(dt, prog);
      if (fx.life <= 0) {
        this.group.remove(fx.mesh);
        fx.mesh.geometry.dispose();
        fx.mesh.material.dispose();
        this.effects.splice(i, 1);
      }
    }
  }
}
