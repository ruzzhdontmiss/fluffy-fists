import * as THREE from 'three';
import { buildBearMesh } from './characters.js';
import { sound } from './audio.js';

export const MOVES = {
  jab: {
    name: 'Paw Jab',
    startup: 0.07,
    active: 0.14,
    recovery: 0.15,
    damage: 9,
    range: 2.0,
    height: 1.35,
    knockbackX: 3.3,
    knockbackY: 1.2,
    hitstun: 0.24,
    superGain: 12,
    word: 'BOOP!',
    heavy: false
  },
  kick: {
    name: 'Spinning Kick',
    startup: 0.13,
    active: 0.2,
    recovery: 0.23,
    damage: 14,
    range: 2.45,
    height: 1.45,
    knockbackX: 6.8,
    knockbackY: 2.8,
    hitstun: 0.35,
    superGain: 18,
    word: 'WHAM!',
    heavy: true
  },
  flying: {
    name: 'Flying Bear Punch',
    startup: 0.1,
    active: 0.34,
    recovery: 0.22,
    damage: 17,
    range: 2.15,
    height: 1.55,
    knockbackX: 8.0,
    knockbackY: 3.4,
    hitstun: 0.4,
    superGain: 22,
    word: 'ZOOM!',
    heavy: true
  },
  uppercut: {
    name: 'Skyward Uppercut',
    startup: 0.11,
    active: 0.24,
    recovery: 0.26,
    damage: 16,
    range: 1.95,
    height: 2.5,
    knockbackX: 2.7,
    knockbackY: 10.8,
    hitstun: 0.58,
    superGain: 20,
    word: 'LAUNCH!',
    heavy: true
  },
  super: {
    name: 'Ultimate Bear Slam',
    startup: 0.2,
    active: 0.4,
    recovery: 0.34,
    damage: 32,
    range: 3.4,
    height: 2.6,
    knockbackX: 11.0,
    knockbackY: 8.6,
    hitstun: 0.72,
    superGain: 0,
    word: 'ULTIMATE!!',
    heavy: true
  }
};

export class Fighter {
  constructor(charDef, slot, scene, stageMgr, vfxMgr) {
    this.charDef = charDef;
    this.slot = slot;
    this.scene = scene;
    this.stage = stageMgr;
    this.vfx = vfxMgr;

    this.rig = buildBearMesh(charDef);
    this.mesh = this.rig.root;
    this.scene.add(this.mesh);

    this.pos = new THREE.Vector3(slot === 1 ? -3.4 : 3.4, 0, 0);
    this.vel = new THREE.Vector3(0, 0, 0);
    this.facing = slot === 1 ? 1 : -1;

    this.maxHp = 100;
    this.hp = 100;
    this.superMeter = 0;
    this.roundsWon = 0;

    this.state = 'idle';
    this.stateTime = 0;
    this.currentMove = null;
    this.moveHitDone = false;
    this.moveVfxDone = false;

    this.comboCount = 0;
    this.comboTimer = 0;
    this.grounded = true;
    this.dashCooldown = 0;
    this.animClock = Math.random() * 10;
    this.hitFlash = 0;
    this.squash = 1;
    this.streakTimer = 0;
  }

  resetForRound() {
    this.pos.set(this.slot === 1 ? -3.4 : 3.4, 0, 0);
    this.vel.set(0, 0, 0);
    this.facing = this.slot === 1 ? 1 : -1;
    this.hp = this.maxHp;
    this.state = 'idle';
    this.stateTime = 0;
    this.currentMove = null;
    this.moveHitDone = false;
    this.moveVfxDone = false;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.grounded = true;
    this.hitFlash = 0;
    this.squash = 1;
    this.rig.shield.visible = false;
    this.mesh.rotation.set(0, this.facing === 1 ? Math.PI / 2 : -Math.PI / 2, 0);
  }

  destroy() {
    this.scene.remove(this.mesh);
  }

  canAct() {
    return this.state === 'idle' || this.state === 'move' || this.state === 'jump' || this.state === 'guard';
  }

  startAttack(moveKey) {
    if (!this.canAct()) return false;
    if (moveKey === 'super' && this.superMeter < 100) return false;

    const move = MOVES[moveKey];
    if (!move) return false;

    if (moveKey === 'super') {
      this.superMeter = 0;
      this.vel.y = 10.8;
      this.vel.x = this.facing * 7.2;
      this.grounded = false;
      this.squash = 1.28;
      sound.superSlam();
      this.stage.spawnShockwave(this.pos, this.charDef.colors.spark, 4.2);
      this.stage.spawnComicWord(this.pos, this.charDef.ultimateName || 'ULTIMATE!!', '#ffd166');
      if (this.vfx) this.vfx.spawnUltimateBurst(this.pos, this.charDef.colors.spark);
    } else if (moveKey === 'flying') {
      this.vel.x = this.facing * 13.0;
      this.vel.y = 4.4;
      this.grounded = false;
      this.squash = 1.2;
      sound.flyingZoom();
      this.stage.spawnDust(this.pos, 8);
      if (this.vfx) this.vfx.spawnSonicCone(this.pos, this.facing, this.charDef.colors.spark);
    } else if (moveKey === 'uppercut') {
      this.vel.y = 8.8;
      this.vel.x = this.facing * 3.0;
      this.grounded = false;
      this.squash = 1.22;
      sound.uppercutLaunch();
      if (this.vfx) this.vfx.spawnUppercutSpiral(this.pos, this.charDef.colors.spark);
    } else if (moveKey === 'kick') {
      this.vel.x = this.facing * 3.4;
      this.vel.y = 2.6;
      this.grounded = false;
      sound.whoosh();
    } else {
      this.vel.x = this.facing * 2.5;
      sound.whoosh();
    }

    this.state = 'attack';
    this.stateTime = 0;
    this.currentMove = moveKey;
    this.moveHitDone = false;
    this.moveVfxDone = false;
    this.rig.shield.visible = false;
    return true;
  }

  startDash(dir) {
    if (!this.canAct() || this.dashCooldown > 0) return;
    this.state = 'dash';
    this.stateTime = 0;
    this.dashCooldown = 0.42;
    this.vel.x = dir * 14.0;
    this.squash = 0.85;
    this.stage.spawnDust(this.pos, 7);
    if (this.vfx) this.vfx.spawnSpeedStreak(this.pos, dir, this.charDef.colors.spark);
    sound.whoosh();
  }

  jump() {
    if (!this.grounded || !this.canAct()) return;
    this.vel.y = 11.6;
    this.grounded = false;
    this.state = 'jump';
    this.stateTime = 0;
    this.squash = 1.25;
    this.stage.spawnDust(this.pos, 6);
    sound.jump();
  }

  receiveHit(move, attacker) {
    if (this.state === 'ko') return { hit: false };

    const isGuarding = this.state === 'guard' && this.grounded;
    const rawDmg = move.damage * attacker.charDef.stats.power;

    if (isGuarding) {
      const chip = Math.max(1, Math.round(rawDmg * 0.22));
      this.hp = Math.max(0, this.hp - chip);
      this.vel.x = attacker.facing * (move.knockbackX * 0.45);
      this.superMeter = Math.min(100, this.superMeter + 8);
      sound.block();
      this.stage.spawnHitSparks(new THREE.Vector3(this.pos.x, this.pos.y + 1.1, 0.35), 0x93c5fd, 10, 5.2);
      this.stage.spawnComicWord(this.pos, 'BLOCK!', '#93c5fd');
      return { hit: true, blocked: true, damage: chip };
    }

    const dmg = Math.round(rawDmg);
    this.hp = Math.max(0, this.hp - dmg);
    this.superMeter = Math.min(100, this.superMeter + 10);
    attacker.superMeter = Math.min(100, attacker.superMeter + move.superGain);

    const weightFactor = 1 / this.charDef.stats.weight;
    this.vel.x = attacker.facing * move.knockbackX * weightFactor;
    this.vel.y = Math.max(this.vel.y, move.knockbackY * weightFactor);
    if (this.vel.y > 0.5) this.grounded = false;

    this.state = this.hp <= 0 ? 'ko' : 'hitstun';
    this.stateTime = 0;
    this.hitstunDuration = move.hitstun;
    this.currentMove = null;
    this.hitFlash = 0.12;
    this.squash = 0.78;
    this.rig.shield.visible = false;

    if (move.heavy) sound.hitHeavy();
    else sound.hitLight();

    this.stage.spawnHitSparks(
      new THREE.Vector3(this.pos.x, this.pos.y + 1.15, 0.4),
      attacker.charDef.colors.spark,
      move.heavy ? 24 : 14,
      move.heavy ? 9.0 : 5.8
    );
    this.stage.spawnComicWord(this.pos, move.word, move.heavy ? '#ffd166' : '#ff8fab');

    if (this.hp <= 0) {
      sound.ko();
      this.stage.spawnShockwave(this.pos, 0xff5d8f, 4.6);
    }

    return { hit: true, blocked: false, damage: dmg, heavy: move.heavy };
  }

  update(dt, input, opponent, frozen = false) {
    this.animClock += dt;
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.squash += (1 - this.squash) * Math.min(1, dt * 12);

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.comboCount = 0;
    }

    if (frozen) {
      this._syncMesh(dt);
      return null;
    }

    // Passive Ultimate charge over time (~11s to full, faster with hits!)
    if (this.state !== 'ko' && this.state !== 'win' && this.superMeter < 100) {
      this.superMeter = Math.min(100, this.superMeter + 9.0 * dt);
    }
    if (this.superMeter >= 100 && this.vfx && Math.random() < dt * 8) {
      this.vfx.spawnAuraSpark(this.pos, this.charDef.colors.spark);
    }

    this.stateTime += dt;
    let attackResult = null;

    if (this.canAct() && opponent) {
      const dx = opponent.pos.x - this.pos.x;
      if (Math.abs(dx) > 0.25) this.facing = dx >= 0 ? 1 : -1;
    }

    if (this.state === 'hitstun') {
      if (this.stateTime >= (this.hitstunDuration || 0.3) && this.grounded) {
        this.state = 'idle';
        this.stateTime = 0;
      }
    } else if (this.state === 'dash') {
      if (this.stateTime >= 0.18) {
        this.state = 'idle';
        this.stateTime = 0;
      }
    } else if (this.state === 'attack') {
      const move = MOVES[this.currentMove];
      const total = move.startup + move.active + move.recovery;

      // Spawn 3D slash/kick arc VFX right as active frames begin!
      if (!this.moveVfxDone && this.stateTime >= move.startup && this.vfx) {
        this.moveVfxDone = true;
        const c = this.charDef.colors.spark;
        if (this.currentMove === 'kick') {
          this.vfx.spawnSlashArc({
            pos: new THREE.Vector3(this.pos.x + this.facing * 0.3, this.pos.y + 1.05, 0.2),
            facing: this.facing,
            color: c,
            radius: 1.75,
            tube: 0.32,
            tiltX: 0.18,
            spinSpeed: 16,
            life: 0.24
          });
        } else if (this.currentMove === 'jab') {
          this.vfx.spawnSlashArc({
            pos: new THREE.Vector3(this.pos.x + this.facing * 0.85, this.pos.y + 1.15, 0.2),
            facing: this.facing,
            color: c,
            radius: 1.05,
            tube: 0.22,
            tiltX: 0.35,
            spinSpeed: 20,
            life: 0.15
          });
        } else if (this.currentMove === 'uppercut') {
          this.vfx.spawnSlashArc({
            pos: new THREE.Vector3(this.pos.x + this.facing * 0.5, this.pos.y + 1.4, 0.2),
            facing: this.facing,
            color: 0xffd166,
            radius: 1.45,
            tube: 0.28,
            tiltX: Math.PI / 2,
            tiltZ: 0.3,
            spinSpeed: 18,
            life: 0.24
          });
        }
      }

      // Flying punch speed streaks
      if (this.currentMove === 'flying' && this.vfx && this.stateTime < move.startup + move.active) {
        this.streakTimer -= dt;
        if (this.streakTimer <= 0) {
          this.streakTimer = 0.045;
          this.vfx.spawnSpeedStreak(this.pos, this.facing, this.charDef.colors.spark);
        }
      }

      // Super slam landing shockwave
      if (this.currentMove === 'super' && this.stateTime > move.startup && this.grounded && !this.moveHitDone) {
        this.stage.spawnShockwave(this.pos, this.charDef.colors.spark, 5.6);
      }

      // Check hit window
      if (
        !this.moveHitDone &&
        this.stateTime >= move.startup &&
        this.stateTime <= move.startup + move.active &&
        opponent &&
        opponent.state !== 'ko'
      ) {
        const dx = (opponent.pos.x - this.pos.x) * this.facing;
        const dy = Math.abs(opponent.pos.y - this.pos.y);
        const reachOk = this.currentMove === 'super'
          ? Math.abs(opponent.pos.x - this.pos.x) <= move.range
          : (dx >= -0.45 && dx <= move.range);
        if (reachOk && dy <= move.height) {
          this.moveHitDone = true;
          attackResult = opponent.receiveHit(move, this);
          if (attackResult.hit && !attackResult.blocked) {
            this.comboCount += 1;
            this.comboTimer = 1.65;
          }
        }
      }

      if (this.stateTime >= total) {
        this.state = this.grounded ? 'idle' : 'jump';
        this.currentMove = null;
        this.stateTime = 0;
      }
    } else if (this.state !== 'ko' && this.state !== 'win') {
      if (input.attack) {
        this.startAttack(input.attack);
      } else if (input.dash !== 0) {
        this.startDash(input.dash);
      } else if (input.jump && this.grounded) {
        this.jump();
      } else if (input.guard && this.grounded) {
        this.state = 'guard';
        this.vel.x *= 0.72;
        this.rig.shield.visible = true;
      } else {
        this.rig.shield.visible = false;
        const spd = this.charDef.stats.speed;
        if (Math.abs(input.moveX) > 0.1) {
          this.vel.x = input.moveX * spd;
          if (this.grounded) this.state = 'move';
        } else {
          this.vel.x *= 0.76;
          if (this.grounded) this.state = 'idle';
        }
      }
    }

    if (!this.grounded) {
      this.vel.y -= 28 * dt;
    } else if (this.state !== 'dash' && this.state !== 'attack') {
      this.vel.x *= Math.pow(0.06, dt);
    }

    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;

    if (this.pos.y <= 0) {
      if (!this.grounded && this.vel.y < -4) {
        this.stage.spawnDust(this.pos, 5);
        this.squash = 0.76;
      }
      this.pos.y = 0;
      this.vel.y = 0;
      this.grounded = true;
      if (this.state === 'jump') {
        this.state = 'idle';
        this.stateTime = 0;
      }
    }

    const bound = 9.2;
    if (this.pos.x < -bound) {
      this.pos.x = -bound;
      if (this.vel.x < 0) this.vel.x = 0;
    } else if (this.pos.x > bound) {
      this.pos.x = bound;
      if (this.vel.x > 0) this.vel.x = 0;
    }

    if (opponent && this.state !== 'ko' && opponent.state !== 'ko') {
      const dist = this.pos.x - opponent.pos.x;
      const minSep = 1.05;
      if (Math.abs(dist) < minSep && Math.abs(this.pos.y - opponent.pos.y) < 1.2) {
        const push = (minSep - Math.abs(dist)) * 0.5;
        const dir = dist >= 0 ? 1 : -1;
        this.pos.x += dir * push;
      }
    }

    this._syncMesh(dt);
    return attackResult;
  }

  _syncMesh(dt) {
    this.mesh.position.set(this.pos.x, this.pos.y, this.pos.z);

    // Squash & stretch
    const invSq = 1 / Math.sqrt(this.squash);
    this.rig.torsoPivot.scale.set(invSq, this.squash, invSq);

    // Hit flash
    const flashVal = this.hitFlash > 0 ? 0.65 : 0;
    for (const m of this.rig.flashMats) {
      m.emissive.setHex(0xffffff);
      m.emissiveIntensity = flashVal;
    }

    // Shadow stays on floor
    this.rig.shadowBlob.position.y = -this.pos.y + 0.02;
    this.rig.shadowBlob.scale.setScalar(Math.max(0.4, 1 - this.pos.y * 0.14));

    const targetRotY = this.facing === 1 ? Math.PI / 2 : -Math.PI / 2;
    this.mesh.rotation.y += (targetRotY - this.mesh.rotation.y) * Math.min(1, dt * 18);

    const r = this.rig;
    const lerp = Math.min(1, dt * 20);
    const t = this.animClock;

    let torsoRotX = 0, torsoRotY = 0, torsoY = 0.96;
    let lArmX = -0.35, rArmX = -0.65, lArmZ = -0.22, rArmZ = 0.22;
    let lElbX = -0.7, rElbX = -0.85;
    let lLegX = 0, rLegX = 0, lKneeX = 0.1, rKneeX = 0.1;

    if (this.state === 'idle') {
      const bob = Math.sin(t * 5.2) * 0.045;
      torsoY = 0.96 + bob;
      torsoRotY = 0.28;
      lArmX = -0.45 + Math.sin(t * 5.2) * 0.08;
      rArmX = -0.78 - Math.sin(t * 5.2) * 0.08;
      lElbX = -0.9;
      rElbX = -1.05;
    } else if (this.state === 'move') {
      const walk = Math.sin(t * 14);
      torsoY = 0.96 + Math.abs(walk) * 0.06;
      torsoRotX = 0.16;
      lLegX = walk * 0.7;
      rLegX = -walk * 0.7;
      lKneeX = Math.max(0, -walk * 0.75);
      rKneeX = Math.max(0, walk * 0.75);
      lArmX = -walk * 0.6;
      rArmX = walk * 0.6;
      lElbX = -0.65;
      rElbX = -0.65;
    } else if (this.state === 'jump') {
      torsoRotX = -0.15;
      lArmX = -1.75;
      rArmX = -1.75;
      lElbX = -0.35;
      rElbX = -0.35;
      lLegX = -0.55;
      lKneeX = 0.95;
      rLegX = 0.25;
      rKneeX = 0.4;
    } else if (this.state === 'guard') {
      torsoY = 0.86;
      torsoRotX = 0.2;
      lArmX = -1.25;
      rArmX = -1.25;
      lArmZ = 0.45;
      rArmZ = -0.45;
      lElbX = -1.2;
      rElbX = -1.2;
    } else if (this.state === 'hitstun') {
      torsoRotX = -0.48;
      lArmX = -0.9;
      rArmX = -0.9;
      lArmZ = -0.75;
      rArmZ = 0.75;
    } else if (this.state === 'ko') {
      torsoRotX = -1.48;
      torsoY = 0.42;
      lArmZ = -1.1;
      rArmZ = 1.1;
    } else if (this.state === 'win') {
      const cheer = Math.abs(Math.sin(t * 6.5));
      torsoY = 0.96 + cheer * 0.24;
      lArmX = -2.7;
      rArmX = -2.7;
      lElbX = -0.2;
      rElbX = -0.2;
    } else if (this.state === 'attack') {
      const m = MOVES[this.currentMove];
      const total = m.startup + m.active + m.recovery;
      const p = Math.min(1, this.stateTime / total);

      if (this.currentMove === 'jab') {
        torsoRotY = -0.65;
        torsoRotX = 0.25;
        rArmX = -1.65;
        rElbX = -0.1; // snapped straight!
        lArmX = -0.4;
        lElbX = -1.1;
      } else if (this.currentMove === 'kick') {
        // Dynamic 360 spinning high kick with extended knee
        torsoRotY = p * Math.PI * 2;
        torsoRotX = -0.22;
        rLegX = -1.55;
        rKneeX = 0.05; // straight snapping kick!
        lLegX = 0.25;
        lKneeX = 0.55;
        lArmZ = -0.95;
        rArmZ = 0.95;
      } else if (this.currentMove === 'flying') {
        // Horizontal superman flying bear punch
        torsoRotX = 1.25;
        torsoY = 1.08;
        rArmX = -2.9;
        rElbX = -0.05;
        lArmX = 0.65;
        lElbX = -0.5;
        lLegX = 0.6;
        rLegX = 0.45;
      } else if (this.currentMove === 'uppercut') {
        torsoRotY = p * Math.PI * 1.5;
        torsoRotX = -0.25;
        rArmX = -2.95;
        rElbX = -0.15;
        lArmX = 0.4;
        lKneeX = 0.8;
      } else if (this.currentMove === 'super') {
        torsoRotY = this.stateTime * 18;
        torsoRotX = 0.45;
        lArmX = -2.4;
        rArmX = -2.4;
        lElbX = -0.2;
        rElbX = -0.2;
      }
    }

    r.torsoPivot.position.y += (torsoY - r.torsoPivot.position.y) * lerp;
    r.torsoPivot.rotation.x += (torsoRotX - r.torsoPivot.rotation.x) * lerp;
    r.torsoPivot.rotation.y += (torsoRotY - r.torsoPivot.rotation.y) * lerp;

    r.leftArm.rotation.x += (lArmX - r.leftArm.rotation.x) * lerp;
    r.rightArm.rotation.x += (rArmX - r.rightArm.rotation.x) * lerp;
    r.leftArm.rotation.z += (lArmZ - r.leftArm.rotation.z) * lerp;
    r.rightArm.rotation.z += (rArmZ - r.rightArm.rotation.z) * lerp;
    r.leftElbow.rotation.x += (lElbX - r.leftElbow.rotation.x) * lerp;
    r.rightElbow.rotation.x += (rElbX - r.rightElbow.rotation.x) * lerp;

    r.leftLeg.rotation.x += (lLegX - r.leftLeg.rotation.x) * lerp;
    r.rightLeg.rotation.x += (rLegX - r.rightLeg.rotation.x) * lerp;
    r.leftKnee.rotation.x += (lKneeX - r.leftKnee.rotation.x) * lerp;
    r.rightKnee.rotation.x += (rKneeX - r.rightKnee.rotation.x) * lerp;

    r.tailPivot.rotation.y = Math.sin(t * 8) * 0.32;
    if (r.ribbonTail) {
      r.ribbonTail.rotation.x = 0.2 + Math.sin(t * 10) * 0.14;
    }

    // Ultimate Ready Aura Ring
    if (r.auraRing) {
      r.auraRing.visible = this.superMeter >= 100 && this.state !== 'ko';
      if (r.auraRing.visible) {
        r.auraRing.rotation.z += dt * 3.5;
        r.auraRing.scale.setScalar(1 + Math.sin(t * 7) * 0.08);
      }
    }

    // Expressive eyebrows
    const angry = this.state === 'attack' ? 0.38 : this.state === 'hitstun' ? -0.3 : 0.15;
    r.brows[0].rotation.z = angry;
    r.brows[1].rotation.z = -angry;
  }
}
