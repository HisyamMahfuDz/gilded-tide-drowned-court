// Opponent AI: the Usurper of the Drowned Court. Scores every legal play,
// prefers the weakest player lane, holds board-clear spells for wide boards.
window.GT = window.GT || {};
GT.ai = {
  weakestLane(state){
    let best = 0, bestScore = Infinity;
    state.lanes.forEach((lane, i) => {
      const strength = lane.player.reduce((a,u)=>a+u.atk+u.hp,0) - lane.enemy.reduce((a,u)=>a+u.atk,0);
      if (strength < bestScore) { bestScore = strength; best = i; }
    });
    return best;
  },
  scorePlay(state, card, laneIdx){
    const lane = state.lanes[laneIdx];
    if (card.kind === "spell") {
      if (card.effect.startsWith("wave")) return lane.player.length + state.lanes.reduce((a,l)=>a+l.player.length,0);
      if (card.effect.startsWith("blast")) return lane.player.length ? 4 : -9;
      return 2;
    }
    if (lane.enemy.length >= 2) return -9;
    let score = card.atk * 1.4 + card.hp + card.kw.length * 1.5;
    if (lane.player.length === 0) score += 3;               // open lane = hero damage
    if (laneIdx === this.weakestLane(state)) score += 2;     // press the weak lane
    if (card.faction === GT.LANES[laneIdx].faction) score += 1.5; // terrain synergy
    return score;
  },
  takeTurn(state, playCard, log){
    let guard = 0;
    while (guard++ < 8) {
      let best = null;
      state.enemyHand.forEach((id, handIdx) => {
        const card = GT.cardById(id);
        if (card.cost > state.enemyMana) return;
        for (let laneIdx = 0; laneIdx < 3; laneIdx++) {
          const score = this.scorePlay(state, card, laneIdx);
          if (!best || score > best.score) best = { handIdx, laneIdx, score, card };
        }
      });
      if (!best || best.score < 0) break;
      playCard("enemy", best.handIdx, best.laneIdx);
    }
    log("The Usurper ends its turn.");
  }
};
