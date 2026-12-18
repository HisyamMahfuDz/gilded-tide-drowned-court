// Gilded Tide — Duel of the Drowned Court. Core state, turn flow, staging.
// Seeded RNG (?seed=) makes every match and screenshot reproducible.
window.GT = window.GT || {};
const params = new URLSearchParams(location.search);
let rngState = (parseInt(params.get("seed") || "7", 10) >>> 0) || 7;
GT.rand = () => { rngState |= 0; rngState = rngState + 0x6D2B79F5 | 0;
  let t = Math.imul(rngState ^ rngState >>> 15, 1 | rngState);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
GT.shuffle = a => { for (let i=a.length-1;i>0;i--){ const j=Math.floor(GT.rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

let uid = 1;
GT.newUnit = (card, side, laneIdx, state) => {
  let hp = card.hp + (side === "player" ? state.unitHpBonus : 0);
  const lane = GT.LANES[laneIdx];
  if (lane.bonus === "hp" && card.faction === lane.faction) hp += 1;
  return { uid: uid++, id: card.id, name: card.name, faction: card.faction, cost: card.cost,
    atk: card.atk, hp, maxHp: hp, kw: [...card.kw], text: card.text, side, fresh: true };
};

GT.newMatch = function (difficultyKey, carriedRelics) {
  const diff = GT.DIFFICULTY[difficultyKey] || GT.DIFFICULTY.storm;
  const s = {
    screen: "play", difficulty: difficultyKey, turn: 1, phase: "Your move",
    player: { name:"You — Heir of Pearls", hp:30, maxHp:30, armor:2 },
    enemy: { name:"The Usurper", hp:diff.enemyHp, maxHp:diff.enemyHp, armor:diff.enemyBonus },
    mana: 3, maxMana: 3, enemyMana: 3, enemyMaxMana: 3,
    bonusMana:0, bonusDraw:0, regen:0, spellBonus:0, unitHpBonus:0,
    playerDeck: GT.shuffle(GT.buildDeckList("player")), enemyDeck: GT.shuffle(GT.buildDeckList("enemy")),
    playerHand: [], enemyHand: [], playerDiscard: [], enemyDiscard: [],
    lanes: GT.LANES.map(() => ({ player: [], enemy: [] })),
    relics: [], quests: GT.QUESTS.map(q => ({...q, progress:0, done:false})),
    combo: 0, selected: -1, log: [], stats: { playerKills:0, enemyKills:0, heroDamage:0, cardsPlayed:0 },
    lastEvents: [], rewardChoices: [], score: 0,
  };
  (carriedRelics || []).forEach(id => { const r = GT.RELICS.find(x=>x.id===id); if (r){ s.relics.push(r); r.apply(s);} });
  GT.draw(s, "player", 5); GT.draw(s, "enemy", 5);
  GT.log(s, "The tide rises. Three lanes, one throne.");
  return s;
};
GT.log = (s, msg) => { s.log.unshift(msg); s.log = s.log.slice(0, 7); };
GT.draw = function (s, side, n) {
  for (let i=0;i<n;i++){
    const deck = s[side+"Deck"], hand = s[side+"Hand"];
    if (!deck.length) { s[side+"Deck"] = GT.shuffle(s[side+"Discard"]); s[side+"Discard"] = []; }
    if (!s[side+"Deck"].length) break;
    if (hand.length >= 7) { s[side+"Discard"].push(s[side+"Deck"].pop()); GT.log(s,"Hand full — a card sinks."); }
    else hand.push(s[side+"Deck"].pop());
  }
};

GT.playCard = function (s, side, handIdx, laneIdx) {
  const hand = s[side+"Hand"], card = GT.cardById(hand[handIdx]);
  if (!card) return false;
  const manaKey = side === "player" ? "mana" : "enemyMana";
  if (card.cost > s[manaKey]) { if (side==="player") GT.log(s,"Not enough mana for "+card.name+"."); return false; }
  if (card.kind === "unit" && s.lanes[laneIdx][side].length >= 2) {
    if (side==="player") GT.log(s, GT.LANES[laneIdx].name+" is full (2 units)."); return false; }
  s[manaKey] -= card.cost; hand.splice(handIdx,1);
  if (side === "player") { s.combo++; s.stats.cardsPlayed++;
    if (s.combo === 3) { s.player.armor += 3; GT.log(s,"Combo x3! +3 armor from the court's favour."); } }
  GT.log(s, `${side==="player"?"You play":"Usurper plays"} ${card.name} → ${GT.LANES[laneIdx].name}.`);
  GT.audio.play(card.kind === "spell" ? "spell" : "play");
  if (card.kind === "unit") {
    s.lanes[laneIdx][side].push(GT.newUnit(card, side, laneIdx, s));
  } else {
    s[side+"Discard"].push(card.id);
    GT.resolveSpell(s, side, card, laneIdx);
  }
  GT.applyEffect(s, side, card, laneIdx);
  GT.updateQuests(s);
  return true;
};
GT.applyEffect = function (s, side, card, laneIdx) {
  const hero = s[side], foe = side === "player" ? "enemy" : "player";
  switch (card.effect) {
    case "draw1": GT.draw(s, side, 1); break;
    case "mend3": hero.hp = Math.min(hero.maxHp, hero.hp + 3); break;
    case "mend5": hero.hp = Math.min(hero.maxHp, hero.hp + 5); break;
    case "armor2": hero.armor += 2; break;
    case "armor3": hero.armor += 3; break;
    case "tidecall": case "tidecall2": {
      const token = GT.cardById(card.effect === "tidecall" ? "tide-mote" : "dusk-shade");
      if (s.lanes[laneIdx][side].length < 2) s.lanes[laneIdx][side].push(GT.newUnit(token, side, laneIdx, s));
      break; }
    case "rally": s.lanes.forEach(l => l[side].forEach(u => { if (u.name !== card.name) u.atk += 1; })); break;
    case "bloom": hero.hp = Math.min(hero.maxHp, hero.hp + 4); GT.draw(s, side, 1); break;
  }
};
GT.resolveSpell = function (s, side, card, laneIdx) {
  const foe = side === "player" ? "enemy" : "player";
  const bonus = side === "player" ? s.spellBonus : 0;
  const damageLane = (li, amount) => {
    const units = s.lanes[li][foe]; if (!units.length) return;
    const ti = GT.combat.frontIndex(units), target = units[ti];
    target.hp -= amount; GT.log(s, `${card.name} blasts ${target.name} for ${amount}.`);
    if (target.hp <= 0) { units.splice(ti,1); s[foe+"Discard"].push(target.id); s.stats[side+"Kills"]++; }
  };
  if (card.effect === "blast3") damageLane(laneIdx, 3 + bonus);
  if (card.effect === "blast4") damageLane(laneIdx, 4 + bonus);
  if (card.effect === "wave2" || card.effect === "wave3") {
    const amt = (card.effect === "wave2" ? 2 : 3) + bonus;
    [0,1,2].forEach(li => { [...s.lanes[li][foe]].forEach(u => { u.hp -= amt;
      if (u.hp <= 0) { s.lanes[li][foe] = s.lanes[li][foe].filter(x=>x!==u);
        s[foe+"Discard"].push(u.id); s.stats[side+"Kills"]++; } }); });
    GT.log(s, `${card.name} sweeps every lane for ${amt}.`);
  }
};
GT.updateQuests = function (s) {
  const held = s.lanes.filter(l => l.player.length).length;
  const vals = { "q-lanes": held, "q-slay": s.stats.playerKills, "q-face": s.stats.heroDamage };
  s.quests.forEach(q => { q.progress = Math.min(q.goal, vals[q.id] || 0);
    if (!q.done && q.progress >= q.goal) { q.done = true; s.score += 150;
      GT.log(s, `Quest complete: ${q.name} (${q.reward})`);
      if (q.id === "q-lanes") s.player.armor += 4;
      if (q.id === "q-slay") GT.draw(s, "player", 2);
      if (q.id === "q-face") { s.maxMana += 1; s.mana += 1; }
    } });
};
GT.checkEnd = function (s) {
  if (s.enemy.hp <= 0) { s.screen = "win"; s.score += 500 + s.player.hp * 10; GT.audio.play("win"); return true; }
  if (s.player.hp <= 0) { s.screen = "loss"; GT.audio.play("lose"); return true; }
  return false;
};
GT.endTurn = function (s) {
  if (s.screen !== "play") return;
  s.phase = "Combat — your lanes strike"; s.selected = -1;
  s.lastEvents = GT.combat.resolveSide(s, "player", m => GT.log(s,m));
  GT.audio.play("hit"); GT.updateQuests(s);
  if (GT.checkEnd(s)) return;
  s.enemyMaxMana = Math.min(10, s.enemyMaxMana + 1); s.enemyMana = s.enemyMaxMana;
  GT.draw(s, "enemy", 1);
  s.phase = "The Usurper moves";
  GT.ai.takeTurn(s, (side,h,l) => GT.playCard(s,side,h,l), m => GT.log(s,m));
  s.lastEvents = s.lastEvents.concat(GT.combat.resolveSide(s, "enemy", m => GT.log(s,m)));
  if (GT.checkEnd(s)) return;
  s.turn++; s.maxMana = Math.min(10, s.maxMana + 1 + s.bonusMana); s.mana = s.maxMana;
  if (s.regen) s.player.hp = Math.min(s.player.maxHp, s.player.hp + s.regen);
  s.combo = 0; GT.draw(s, "player", 1 + s.bonusDraw);
  s.phase = "Your move";
  GT.log(s, `Turn ${s.turn}. The court holds its breath.`);
  GT.updateQuests(s);
};
// Reward draft between matches: pick 1 of 3 relics, carry it into the rematch.
GT.offerReward = function (s) {
  const pool = GT.RELICS.filter(r => !s.relics.some(x => x.id === r.id));
  s.rewardChoices = GT.shuffle([...pool]).slice(0, 3);
  s.screen = "reward";
};
// ---- Screenshot staging: real state built through the game's own functions ----
GT.stageShot = function (kind) {
  const s = GT.newMatch("storm", ["brine-crown","pearl-aegis","ember-lens"]);
  if (kind === "title") { s.screen = "title"; return s; }
  const place = (side, id, lane) => { s.lanes[lane][side].push(GT.newUnit(GT.cardById(id), side, lane, s)); };
  place("player","gilded-knight",0); place("player","pearl-lancer",0);
  place("player","kelp-warden",1);  place("player","thorn-eel",1);
  place("player","ember-crab",2);   place("player","cinder-phoenix",2);
  place("enemy","choir-wraith",0);  place("enemy","grave-bell",0);
  place("enemy","mire-stalker",1);  place("enemy","dusk-siren",1);
  place("enemy","magma-golem",2);   place("enemy","reef-duelist",2);
  s.lanes[0].player[0].hp = 4; s.lanes[1].enemy[0].hp = 2; s.lanes[2].player[1].hp = 3;
  s.playerHand = ["drowned-queen","sunken-banner","kelp-bloom","court-oracle","vent-blast","kelp-sprite"];
  s.enemyHand = ["void-leviathan","moon-tide","abyssal-grasp","ember-storm","ancient-tortoise"];
  s.turn = 6; s.mana = 5; s.maxMana = 7; s.enemyMana = 4; s.enemyMaxMana = 7;
  s.player.hp = 22; s.player.armor = 5; s.enemy.hp = 18; s.enemy.armor = 2;
  s.combo = 2; s.stats = { playerKills:4, enemyKills:3, heroDamage:9, cardsPlayed:11 };
  s.score = 640; s.phase = "Your move — combo x2 live";
  GT.log(s, "Cinder Phoenix strikes the Usurper for 5!");
  GT.log(s, "Quest near: Strike the Usurper 9/12.");
  GT.log(s, "You play Thorn Eel → Kelp Shallows.");
  GT.updateQuests(s);
  if (kind === "win") { s.enemy.hp = 0; s.screen = "win"; s.score = 1240; }
  if (kind === "loss") { s.player.hp = 0; s.screen = "loss"; s.score = 410; }
  return s;
};
window.render_game_to_text = () => JSON.stringify({
  screen: GT.state.screen, turn: GT.state.turn, playerHp: GT.state.player.hp,
  enemyHp: GT.state.enemy.hp, mana: GT.state.mana, hand: GT.state.playerHand.length,
  lanes: GT.state.lanes.map(l => ({ player: l.player.map(u=>u.name), enemy: l.enemy.map(u=>u.name) })),
  quests: GT.state.quests.map(q => q.progress + "/" + q.goal), score: GT.state.score });
window.advanceTime = () => GT.render();
