export class FighterAI {
  constructor(difficulty = 'normal') {
    this.difficulty = difficulty;
    this.thinkTimer = 0;
    this.currentAction = { moveX: 0, jump: false, guard: false, dash: 0, attack: null };
  }

  setDifficulty(diff) {
    this.difficulty = diff;
  }

  decide(dt, self, opponent) {
    this.thinkTimer -= dt;
    const out = { moveX: 0, jump: false, guard: false, dash: 0, attack: null };

    const reaction = this.difficulty === 'easy' ? 0.36 : this.difficulty === 'normal' ? 0.2 : 0.1;
    const aggression = this.difficulty === 'easy' ? 0.35 : this.difficulty === 'normal' ? 0.65 : 0.88;

    const dx = opponent.pos.x - self.pos.x;
    const dist = Math.abs(dx);
    const dir = dx >= 0 ? 1 : -1;

    if (this.thinkTimer > 0) {
      return { ...this.currentAction, attack: null, jump: false, dash: 0 };
    }

    this.thinkTimer = reaction + Math.random() * 0.14;

    // Defend if opponent is attacking nearby
    if (opponent.state === 'attack' && dist < 2.8 && Math.random() < aggression * 0.72) {
      this.currentAction = { moveX: 0, jump: false, guard: true, dash: 0, attack: null };
      return this.currentAction;
    }

    // Super slam when meter is full and within range
    if (self.superMeter >= 100 && dist < 3.4 && Math.random() < aggression) {
      out.attack = 'super';
      this.currentAction = { moveX: 0, jump: false, guard: false, dash: 0, attack: null };
      return out;
    }

    // Close range combat
    if (dist < 2.15) {
      if (Math.random() < aggression) {
        const r = Math.random();
        if (r < 0.38) out.attack = 'jab';
        else if (r < 0.68) out.attack = 'kick';
        else if (r < 0.9) out.attack = 'uppercut';
        else out.attack = 'flying';
      } else {
        out.moveX = -dir * 0.7;
      }
      this.currentAction = { moveX: out.moveX, jump: false, guard: false, dash: 0, attack: null };
      return out;
    }

    // Mid-range: flying bear punch or approach
    if (dist >= 2.15 && dist < 4.8) {
      if (Math.random() < aggression * 0.55) {
        out.attack = 'flying';
        this.currentAction = { moveX: dir, jump: false, guard: false, dash: 0, attack: null };
        return out;
      }
    }

    // Approach opponent
    out.moveX = dir;
    if (dist > 5.5 && Math.random() < 0.3) {
      out.dash = dir;
    } else if (Math.random() < 0.12) {
      out.jump = true;
    }

    this.currentAction = { moveX: out.moveX, jump: false, guard: false, dash: 0, attack: null };
    return out;
  }
}
