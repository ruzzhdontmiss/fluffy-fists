import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ROSTER, buildBearMesh } from './characters.js';
import { StageManager } from './stage.js';
import { VFXManager } from './vfx.js';
import { Fighter } from './fighter.js';
import { FighterAI } from './ai.js';
import { sound } from './audio.js';

// Renderer & Scene Setup
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 3.6, 11.5);

// Studio + Arena Lighting
const hemiLight = new THREE.HemisphereLight(0xfff1e6, 0x2b1e4a, 1.05);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfff5e4, 1.55);
dirLight.position.set(6, 12, 8);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 35;
dirLight.shadow.camera.left = -12;
dirLight.shadow.camera.right = 12;
dirLight.shadow.camera.top = 10;
dirLight.shadow.camera.bottom = -4;
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0xff8fab, 0.65);
rimLight.position.set(-7, 5, -6);
scene.add(rimLight);

const stageMgr = new StageManager(scene);
stageMgr.loadStage('sakura');
const vfxMgr = new VFXManager(scene);

// Post-Processing Bloom for arcade glow
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.42, // strength
  0.55, // radius
  0.82  // threshold
);
composer.addPass(bloomPass);

// Game State
const state = {
  screen: 'menu', // menu | select | fight | victory
  mode: '1p', // 1p | 2p | coop
  difficulty: 'normal',
  stageId: 'sakura',
  p1CharIdx: 0,
  p2CharIdx: 1,
  pickTurn: 1,
  round: 1,
  timer: 60,
  phase: 'intro', // intro | active | roundEnd | matchEnd
  phaseTimer: 0,
  hitstop: 0,
  shake: 0,
  paused: false,
  arcadeIndex: 0
};

let fighter1 = null;
let fighter2 = null;
const ai = new FighterAI('normal');

// 3D Preview Meshes on Character Select
const previewGroup = new THREE.Group();
scene.add(previewGroup);
let p1Preview = null;
let p2Preview = null;

function rebuildPreviews() {
  while (previewGroup.children.length) previewGroup.remove(previewGroup.children[0]);
  p1Preview = buildBearMesh(ROSTER[state.p1CharIdx]);
  p1Preview.root.position.set(-2.4, 0, 1.5);
  p1Preview.root.rotation.y = 0.45;
  p1Preview.root.scale.setScalar(1.22);
  previewGroup.add(p1Preview.root);

  p2Preview = buildBearMesh(ROSTER[state.p2CharIdx]);
  p2Preview.root.position.set(2.4, 0, 1.5);
  p2Preview.root.rotation.y = -0.45;
  p2Preview.root.scale.setScalar(1.22);
  previewGroup.add(p2Preview.root);
}
rebuildPreviews();

// Input Handling
const keysDown = new Set();
const attackQueueP1 = [];
const attackQueueP2 = [];
let jumpP1 = false;
let jumpP2 = false;
let dashP1 = 0;
let dashP2 = 0;
let lastTapP1 = { dir: 0, time: 0 };
let lastTapP2 = { dir: 0, time: 0 };

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const code = e.code;
  keysDown.add(code);

  if (code === 'Escape' && state.screen === 'fight') {
    togglePause();
    return;
  }

  if (state.screen !== 'fight' || state.paused || state.phase !== 'active') return;

  // P1 Attacks (5 Tekken Moves)
  if (code === 'KeyJ') attackQueueP1.push('jab');
  if (code === 'KeyK') attackQueueP1.push('kick');
  if (code === 'KeyU') attackQueueP1.push('flying');
  if (code === 'KeyI') attackQueueP1.push('uppercut');
  if (code === 'KeyO') attackQueueP1.push('super');
  if (code === 'KeyW') jumpP1 = true;
  if (code === 'KeyL') dashP1 = fighter1 ? fighter1.facing : 1;

  // Double-tap dash P1
  if (code === 'KeyA' || code === 'KeyD') {
    const dir = code === 'KeyD' ? 1 : -1;
    const now = performance.now();
    if (lastTapP1.dir === dir && now - lastTapP1.time < 230) dashP1 = dir;
    lastTapP1 = { dir, time: now };
  }

  // P2 Attacks (when 2P Local)
  if (state.mode === '2p') {
    if (code === 'Numpad1' || code === 'Digit1') attackQueueP2.push('jab');
    if (code === 'Numpad2' || code === 'Digit2') attackQueueP2.push('kick');
    if (code === 'Numpad4' || code === 'Digit4') attackQueueP2.push('flying');
    if (code === 'Numpad5' || code === 'Digit5') attackQueueP2.push('uppercut');
    if (code === 'Numpad6' || code === 'Digit6') attackQueueP2.push('super');
    if (code === 'ArrowUp') jumpP2 = true;
    if (code === 'Numpad3' || code === 'Digit3') dashP2 = fighter2 ? fighter2.facing : -1;

    if (code === 'ArrowLeft' || code === 'ArrowRight') {
      const dir = code === 'ArrowRight' ? 1 : -1;
      const now = performance.now();
      if (lastTapP2.dir === dir && now - lastTapP2.time < 230) dashP2 = dir;
      lastTapP2 = { dir, time: now };
    }
  }
});

window.addEventListener('keyup', (e) => {
  keysDown.delete(e.code);
});

function readP1Input() {
  let moveX = 0;
  if (keysDown.has('KeyA')) moveX -= 1;
  if (keysDown.has('KeyD')) moveX += 1;
  const input = {
    moveX,
    jump: jumpP1,
    guard: keysDown.has('KeyS'),
    dash: dashP1,
    attack: attackQueueP1.shift() || null
  };
  jumpP1 = false;
  dashP1 = 0;
  return input;
}

function readP2Input() {
  let moveX = 0;
  if (keysDown.has('ArrowLeft')) moveX -= 1;
  if (keysDown.has('ArrowRight')) moveX += 1;
  const input = {
    moveX,
    jump: jumpP2,
    guard: keysDown.has('ArrowDown'),
    dash: dashP2,
    attack: attackQueueP2.shift() || null
  };
  jumpP2 = false;
  dashP2 = 0;
  return input;
}

// UI Elements
const screenMenu = document.getElementById('screen-menu');
const screenSelect = document.getElementById('screen-select');
const screenVictory = document.getElementById('screen-victory');
const modalMoves = document.getElementById('modal-moves');
const hudEl = document.getElementById('hud');
const announcerEl = document.getElementById('announcer');

function showScreen(name) {
  state.screen = name;
  screenMenu.classList.toggle('active', name === 'menu');
  screenSelect.classList.toggle('active', name === 'select');
  screenVictory.classList.toggle('active', name === 'victory');
  hudEl.classList.toggle('hidden', name !== 'fight');
  previewGroup.visible = name === 'select' || name === 'menu';
}

function announce(text, duration = 1.2) {
  announcerEl.textContent = text;
  announcerEl.classList.remove('hidden');
  announcerEl.style.animation = 'none';
  void announcerEl.offsetWidth;
  announcerEl.style.animation = '';
  if (duration > 0) {
    setTimeout(() => {
      if (announcerEl.textContent === text) announcerEl.classList.add('hidden');
    }, duration * 1000);
  }
}

// Build Roster Grid
const rosterGrid = document.getElementById('roster-grid');
function renderRoster() {
  rosterGrid.innerHTML = '';
  ROSTER.forEach((char, idx) => {
    const card = document.createElement('div');
    card.className = 'roster-card';
    if (idx === state.p1CharIdx) card.classList.add('sel-p1');
    if (idx === state.p2CharIdx) card.classList.add('sel-p2');

    let badges = '';
    if (idx === state.p1CharIdx) badges += '<span class="r-badge p1">P1</span>';
    if (idx === state.p2CharIdx) badges += `<span class="r-badge p2">${state.mode === '2p' ? 'P2' : 'CPU'}</span>`;

    card.innerHTML = `
      <div class="roster-badges">${badges}</div>
      <span class="roster-emoji">${char.emoji}</span>
      <span class="roster-name">${char.name}</span>
      <span class="roster-role">${char.title}</span>
    `;
    card.addEventListener('click', () => {
      sound.click();
      if (state.mode === '2p') {
        if (state.pickTurn === 1) {
          state.p1CharIdx = idx;
          state.pickTurn = 2;
        } else {
          state.p2CharIdx = idx;
          state.pickTurn = 1;
        }
      } else {
        state.p1CharIdx = idx;
        if (state.p2CharIdx === idx) state.p2CharIdx = (idx + 1) % ROSTER.length;
      }
      updateSelectPanels();
      renderRoster();
      rebuildPreviews();
    });
    rosterGrid.appendChild(card);
  });
}

function updateSelectPanels() {
  const p1 = ROSTER[state.p1CharIdx];
  const p2 = ROSTER[state.p2CharIdx];

  document.getElementById('p1-sel-name').textContent = `${p1.emoji} ${p1.name}`;
  document.getElementById('p1-sel-title').textContent = p1.title;
  document.getElementById('p1-stat-pwr').style.width = `${p1.power}%`;
  document.getElementById('p1-stat-spd').style.width = `${p1.speed}%`;
  document.getElementById('p1-stat-flf').style.width = `${p1.fluff}%`;
  document.getElementById('p1-sel-special').textContent = p1.specialNote;

  document.getElementById('p2-tag').textContent = state.mode === '2p' ? 'PLAYER 2' : 'CPU';
  document.getElementById('p2-sel-name').textContent = `${p2.emoji} ${p2.name}`;
  document.getElementById('p2-sel-title').textContent = p2.title;
  document.getElementById('p2-stat-pwr').style.width = `${p2.power}%`;
  document.getElementById('p2-stat-spd').style.width = `${p2.speed}%`;
  document.getElementById('p2-stat-flf').style.width = `${p2.fluff}%`;
  document.getElementById('p2-sel-special').textContent = p2.specialNote;

  document.getElementById('select-hint').textContent =
    state.mode === '2p'
      ? `Click to pick Player ${state.pickTurn} fighter!`
      : 'Pick your fluffy fighter (or click Fight)!';
}

// Menu Events
document.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    sound.click();
    state.mode = btn.dataset.mode;
    state.pickTurn = 1;
    state.arcadeIndex = 0;
    updateSelectPanels();
    renderRoster();
    showScreen('select');
  });
});

document.querySelectorAll('.diff-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    sound.click();
    document.querySelectorAll('.diff-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.difficulty = btn.dataset.diff;
    ai.setDifficulty(state.difficulty);
  });
});

document.querySelectorAll('.stage-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    sound.click();
    document.querySelectorAll('.stage-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.stageId = btn.dataset.stage;
    stageMgr.loadStage(state.stageId);
  });
});

document.getElementById('btn-back-menu').addEventListener('click', () => {
  sound.click();
  showScreen('menu');
});

document.getElementById('btn-mute-menu').addEventListener('click', (e) => {
  const muted = sound.toggleMute();
  e.target.textContent = muted ? '🔇 Sound: OFF' : '🔊 Sound: ON';
});

document.getElementById('btn-controls-menu').addEventListener('click', () => {
  sound.click();
  document.getElementById('pause-extra-btns').classList.add('hidden');
  modalMoves.classList.add('active');
});

document.getElementById('btn-hud-moves').addEventListener('click', () => openPauseModal());
document.getElementById('btn-hud-pause').addEventListener('click', () => togglePause());
document.getElementById('btn-close-moves').addEventListener('click', () => closePauseModal());
document.getElementById('btn-resume-game').addEventListener('click', () => closePauseModal());
document.getElementById('btn-quit-match').addEventListener('click', () => {
  closePauseModal();
  cleanupFighters();
  showScreen('menu');
});

function openPauseModal() {
  if (state.screen === 'fight') state.paused = true;
  document.getElementById('pause-extra-btns').classList.remove('hidden');
  modalMoves.classList.add('active');
}

function closePauseModal() {
  modalMoves.classList.remove('active');
  state.paused = false;
}

function togglePause() {
  if (modalMoves.classList.contains('active')) closePauseModal();
  else openPauseModal();
}

// Start Match
document.getElementById('btn-fight-start').addEventListener('click', () => {
  sound.click();
  if (state.mode === 'coop') {
    state.arcadeIndex = 0;
    state.p2CharIdx = (state.p1CharIdx + 1) % ROSTER.length;
  }
  startMatch();
});

function cleanupFighters() {
  if (fighter1) { fighter1.destroy(); fighter1 = null; }
  if (fighter2) { fighter2.destroy(); fighter2 = null; }
}

function startMatch() {
  cleanupFighters();
  stageMgr.loadStage(state.stageId);

  const c1 = ROSTER[state.p1CharIdx];
  const c2 = ROSTER[state.p2CharIdx];

  fighter1 = new Fighter(c1, 1, scene, stageMgr, vfxMgr);
  fighter2 = new Fighter(c2, 2, scene, stageMgr, vfxMgr);

  document.getElementById('hud-p1-name').textContent = `${c1.emoji} ${c1.name.toUpperCase()}`;
  document.getElementById('hud-p2-name').textContent = `${c2.name.toUpperCase()} ${c2.emoji}`;
  document.getElementById('p2-controls-hint').classList.toggle('hidden', state.mode !== '2p');

  state.round = 1;
  state.paused = false;
  showScreen('fight');
  startRound();
}

function startRound() {
  fighter1.resetForRound();
  fighter2.resetForRound();
  state.timer = 60;
  state.phase = 'intro';
  state.phaseTimer = 1.6;
  document.getElementById('hud-round').textContent = `ROUND ${state.round}`;
  updateHUD();
  sound.roundStart();
  announce(`ROUND ${state.round}`, 0.9);
  setTimeout(() => {
    if (state.screen === 'fight' && state.phase === 'intro') {
      announce('FIGHT!', 0.7);
    }
  }, 900);
}

function endRound(winnerSlot) {
  state.phase = 'roundEnd';
  state.phaseTimer = 2.4;

  if (winnerSlot === 1) {
    fighter1.roundsWon += 1;
    fighter1.state = 'win';
    announce(fighter1.hp === 100 ? 'PERFECT!' : 'K.O.!', 1.8);
  } else if (winnerSlot === 2) {
    fighter2.roundsWon += 1;
    fighter2.state = 'win';
    announce(fighter2.hp === 100 ? 'PERFECT!' : 'K.O.!', 1.8);
  } else {
    announce('TIME OVER!', 1.8);
  }
  updateHUD();
}

function finishMatch(winnerSlot) {
  state.phase = 'matchEnd';
  sound.victory();
  const winner = winnerSlot === 1 ? fighter1 : fighter2;
  document.getElementById('victory-winner').textContent = `${winner.charDef.emoji} ${winner.charDef.name.toUpperCase()} WINS!`;

  const nextBtn = document.getElementById('btn-next-arcade');
  if (state.mode === 'coop' && winnerSlot === 1 && state.arcadeIndex < ROSTER.length - 2) {
    document.getElementById('victory-sub').textContent = `Arcade Stage ${state.arcadeIndex + 1} Cleared!`;
    nextBtn.classList.remove('hidden');
  } else if (state.mode === 'coop' && winnerSlot === 1) {
    document.getElementById('victory-sub').textContent = 'GRAND CHAMPION! You beat every bear!';
    nextBtn.classList.add('hidden');
  } else {
    document.getElementById('victory-sub').textContent = 'Fluffy Champion of the Arena';
    nextBtn.classList.add('hidden');
  }

  showScreen('victory');
}

document.getElementById('btn-rematch').addEventListener('click', () => {
  sound.click();
  startMatch();
});

document.getElementById('btn-next-arcade').addEventListener('click', () => {
  sound.click();
  state.arcadeIndex += 1;
  state.p2CharIdx = (state.p1CharIdx + 1 + state.arcadeIndex) % ROSTER.length;
  startMatch();
});

document.getElementById('btn-change-fighters').addEventListener('click', () => {
  sound.click();
  cleanupFighters();
  showScreen('select');
});

document.getElementById('btn-victory-menu').addEventListener('click', () => {
  sound.click();
  cleanupFighters();
  showScreen('menu');
});

function updateHUD() {
  if (!fighter1 || !fighter2) return;
  const p1Pct = Math.max(0, (fighter1.hp / fighter1.maxHp) * 100);
  const p2Pct = Math.max(0, (fighter2.hp / fighter2.maxHp) * 100);

  document.getElementById('hud-p1-hp').style.width = `${p1Pct}%`;
  document.getElementById('hud-p1-trail').style.width = `${p1Pct}%`;
  document.getElementById('hud-p2-hp').style.width = `${p2Pct}%`;
  document.getElementById('hud-p2-trail').style.width = `${p2Pct}%`;

  const s1 = Math.round(fighter1.superMeter);
  const s2 = Math.round(fighter2.superMeter);
  const s1Bar = document.getElementById('hud-p1-super');
  const s2Bar = document.getElementById('hud-p2-super');
  s1Bar.style.width = `${s1}%`;
  s2Bar.style.width = `${s2}%`;
  s1Bar.classList.toggle('ready', s1 >= 100);
  s2Bar.classList.toggle('ready', s2 >= 100);
  document.getElementById('hud-p1-super-txt').textContent = s1 >= 100 ? 'ULTIMATE READY! (O)' : `ULTIMATE ${s1}%`;
  document.getElementById('hud-p2-super-txt').textContent = s2 >= 100 ? 'ULTIMATE READY!' : `ULTIMATE ${s2}%`;

  document.getElementById('hud-timer').textContent = Math.ceil(state.timer);

  // Round gems
  const g1 = document.getElementById('hud-p1-gems').children;
  const g2 = document.getElementById('hud-p2-gems').children;
  for (let i = 0; i < 2; i++) {
    g1[i].classList.toggle('won', i < fighter1.roundsWon);
    g2[i].classList.toggle('won', i < fighter2.roundsWon);
  }

  // Combos
  const c1Box = document.getElementById('combo-p1');
  const c2Box = document.getElementById('combo-p2');
  c1Box.classList.toggle('active', fighter1.comboCount >= 2);
  c1Box.querySelector('.combo-num').textContent = fighter1.comboCount;
  c2Box.classList.toggle('active', fighter2.comboCount >= 2);
  c2Box.querySelector('.combo-num').textContent = fighter2.comboCount;
}

// Resize handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// Main 60FPS Loop
let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  stageMgr.update(rawDt);
  vfxMgr.update(rawDt);

  if (state.screen === 'menu' || state.screen === 'select') {
    const t = now * 0.001;
    if (p1Preview) {
      p1Preview.root.position.y = Math.sin(t * 2.4) * 0.08;
      p1Preview.root.rotation.y = 0.45 + Math.sin(t * 0.9) * 0.25;
    }
    if (p2Preview) {
      p2Preview.root.position.y = Math.sin(t * 2.4 + 1.2) * 0.08;
      p2Preview.root.rotation.y = -0.45 - Math.sin(t * 0.9) * 0.25;
    }
    camera.position.lerp(new THREE.Vector3(0, 2.5, 8.8), rawDt * 4);
    camera.lookAt(0, 1.15, 1.2);
    composer.render();
    return;
  }

  if (state.screen === 'fight' && fighter1 && fighter2) {
    if (!state.paused) {
      if (state.hitstop > 0) {
        state.hitstop -= rawDt;
      }

      const frozen = state.hitstop > 0;
      const dt = frozen ? rawDt * 0.15 : rawDt;

      if (state.phase === 'intro') {
        state.phaseTimer -= rawDt;
        fighter1.update(dt, { moveX: 0, jump: false, guard: false, dash: 0, attack: null }, fighter2, true);
        fighter2.update(dt, { moveX: 0, jump: false, guard: false, dash: 0, attack: null }, fighter1, true);
        if (state.phaseTimer <= 0) state.phase = 'active';
      } else if (state.phase === 'active') {
        state.timer = Math.max(0, state.timer - dt);
        const in1 = readP1Input();
        const in2 = state.mode === '2p' ? readP2Input() : ai.decide(dt, fighter2, fighter1);

        const res1 = fighter1.update(dt, in1, fighter2, frozen);
        const res2 = fighter2.update(dt, in2, fighter1, frozen);

        if ((res1 && res1.hit && !res1.blocked) || (res2 && res2.hit && !res2.blocked)) {
          const heavy = (res1 && res1.heavy) || (res2 && res2.heavy);
          state.hitstop = heavy ? 0.075 : 0.035;
          state.shake = heavy ? 0.28 : 0.12;
        }

        if (fighter2.hp <= 0) endRound(1);
        else if (fighter1.hp <= 0) endRound(2);
        else if (state.timer <= 0) {
          endRound(fighter1.hp >= fighter2.hp ? 1 : 2);
        }
      } else if (state.phase === 'roundEnd') {
        state.phaseTimer -= rawDt;
        fighter1.update(dt, { moveX: 0, jump: false, guard: false, dash: 0, attack: null }, fighter2, false);
        fighter2.update(dt, { moveX: 0, jump: false, guard: false, dash: 0, attack: null }, fighter1, false);
        if (state.phaseTimer <= 0) {
          if (fighter1.roundsWon >= 2) finishMatch(1);
          else if (fighter2.roundsWon >= 2) finishMatch(2);
          else {
            state.round += 1;
            startRound();
          }
        }
      }

      updateHUD();
    }

    // Dynamic Tekken-style camera tracking both fighters
    const midX = (fighter1.pos.x + fighter2.pos.x) * 0.5;
    const midY = Math.max(fighter1.pos.y, fighter2.pos.y) * 0.4 + 1.45;
    const span = Math.abs(fighter1.pos.x - fighter2.pos.x);
    const targetZ = THREE.MathUtils.clamp(6.8 + span * 0.72, 7.6, 13.8);

    let shakeX = 0, shakeY = 0;
    if (state.shake > 0) {
      shakeX = (Math.random() - 0.5) * state.shake;
      shakeY = (Math.random() - 0.5) * state.shake;
      state.shake = Math.max(0, state.shake - rawDt * 1.4);
    }

    camera.position.lerp(new THREE.Vector3(midX + shakeX, midY + 1.45 + shakeY, targetZ), rawDt * 7);
    camera.lookAt(midX, midY, 0);
  }

  composer.render();
}

showScreen('menu');
requestAnimationFrame(animate);
