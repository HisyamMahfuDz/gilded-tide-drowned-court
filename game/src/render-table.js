// Rendering: the whole court table as DOM — heroes, lanes, relics, quests,
// forecast, log and hand. Dense on purpose: every system is visible at once.
window.GT = window.GT || {};
const esc = t => String(t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
GT.cardArt = card => {
  const f = GT.FACTIONS[card.faction];
  return `<div class="art" style="--hue:${f.hue}"><span class="glyph">${f.icon}</span>
    <span class="art-name">${esc(f.suit)}</span></div>`;
};
GT.unitHtml = (u, laneIdx) => {
  const f = GT.FACTIONS[u.faction];
  const atk = GT.combat.effectiveAtk(GT.state, u, laneIdx);
  return `<div class="unit ${u.side}" data-unit="${esc(u.name)}" style="--hue:${f.hue}">
    <div class="u-top"><span class="cost">${u.cost}</span><span class="u-name">${esc(u.name)}</span></div>
    ${GT.cardArt(u)}
    <div class="kw">${u.kw.map(k=>`<b>${k}</b>`).join("") || "<b>—</b>"}</div>
    <div class="card-text">${esc(u.text)}</div>
    <div class="stats"><span class="atk">⚔ ${atk}</span><span class="hp">♥ ${u.hp}/${u.maxHp}</span></div></div>`;
};
GT.handCardHtml = (id, i) => {
  const c = GT.cardById(id), f = GT.FACTIONS[c.faction], s = GT.state;
  const afford = c.cost <= s.mana;
  return `<button class="hand-card ${s.selected===i?"selected":""} ${afford?"":"dim"}" data-action="card" data-i="${i}"
    style="--hue:${f.hue}" title="${esc(c.text)}">
    <div class="u-top"><span class="cost">${c.cost}</span><span class="u-name">${esc(c.name)}</span></div>
    ${GT.cardArt(c)}
    <div class="card-text">${esc(c.text)}</div>
    <div class="stats">${c.kind==="unit"?`<span class="atk">⚔ ${c.atk}</span><span class="hp">♥ ${c.hp}</span>`
      :`<span class="spell-tag">✦ SPELL</span>`}<span class="key">${i+1}</span></div></button>`;
};
GT.heroHtml = (hero, side) => `<div class="hero ${side}">
  <div class="hero-face">${side==="player"?"♛":"☠"}</div>
  <div><div class="hero-name">${esc(hero.name)}</div>
  <div class="hpbar"><i style="width:${Math.max(0,hero.hp/hero.maxHp*100)}%"></i></div>
  <div class="hero-nums">♥ ${Math.max(0,hero.hp)}/${hero.maxHp} &nbsp;🛡 ${hero.armor} armor</div></div></div>`;
GT.render = function () {
  const s = GT.state, el = document.getElementById("stage");
  const fc = GT.combat.forecast(s);
  const lanes = s.lanes.map((lane, i) => `<section class="lane ${s.selected>=0?"targetable":""}"
      data-action="lane" data-i="${i}">
    <div class="lane-head"><b>${GT.LANES[i].icon} ${GT.LANES[i].name}</b><span>${GT.LANES[i].terrain}</span>
      <span class="lane-key">${"QWE"[i]}</span></div>
    <div class="slots enemy-slots">${lane.enemy.map(u=>GT.unitHtml(u,i)).join("") || '<div class="empty">open water</div>'}</div>
    <div class="forecast-strip">forecast ⚔ you ${fc.per[i].player} → hero · foe ${fc.per[i].enemy} → you</div>
    <div class="slots">${lane.player.map(u=>GT.unitHtml(u,i)).join("") || '<div class="empty">play a card here</div>'}</div>
  </section>`).join("");
  const overlay = GT.overlayHtml(s);
  el.innerHTML = `
  <header>
    <div class="brand">♛ GILDED TIDE <small>Duel of the Drowned Court</small></div>
    <div class="banner">Turn ${s.turn} · ${esc(s.phase)} · Score ${s.score}</div>
    <div class="head-btns">
      <button data-action="help">? Help (H)</button>
      <button data-action="pause">❚❚ Pause</button>
      <button data-action="mute">${GT.audio.muted?"🔇 Muted":"🔊 Sound"} (M)</button>
      <button data-action="restart">↻ Restart (R)</button>
    </div>
  </header>
  <main>
    <aside class="rail left">
      ${GT.heroHtml(s.enemy,"enemy")}
      <div class="enemy-hand" title="Opponent hand">${s.enemyHand.map(()=>'<span class="card-back">☾</span>').join("")}
        <b>${s.enemyHand.length} cards</b></div>
      <div class="panel"><h3>✦ Relics (${s.relics.length})</h3>
        ${s.relics.map(r=>`<div class="relic"><span>${r.icon}</span><div><b>${r.name}</b><small>${r.text}</small></div></div>`).join("") || "<p>Win a match to draft a relic.</p>"}</div>
      <div class="panel"><h3>⚑ Quests</h3>
        ${s.quests.map(q=>`<div class="quest ${q.done?"done":""}"><span>${q.icon}</span><div><b>${q.name}</b>
          <small>${q.text} — ${q.progress}/${q.goal} · ${q.reward}</small>
          <div class="qbar"><i style="width:${q.progress/q.goal*100}%"></i></div></div></div>`).join("")}</div>
      <div class="panel combo"><h3>♪ Combo meter</h3>
        <div class="combo-pips">${[1,2,3].map(n=>`<i class="${s.combo>=n?"lit":""}"></i>`).join("")}</div>
        <small>${s.combo>=3?"Combo cashed: +3 armor":"Play 3 cards in a turn: +3 armor"}</small></div>
    </aside>
    <div class="lanes">${lanes}</div>
    <aside class="rail right">
      ${GT.heroHtml(s.player,"player")}
      <div class="panel"><h3>⚔ Combat forecast</h3>
        ${fc.per.map((p,i)=>`<div class="fc-row"><span>${GT.LANES[i].icon} ${GT.LANES[i].name}</span><b>${p.player} → foe</b><b class="bad">${p.enemy} → you</b></div>`).join("")}
        <div class="fc-total">If you end turn: foe hero −${fc.playerTotal}, then you −${fc.enemyTotal}</div></div>
      <div class="panel"><h3>▦ Decks</h3>
        <div class="deck-row"><span>Your deck</span><b>${s.playerDeck.length}</b><span>discard</span><b>${s.playerDiscard.length}</b></div>
        <div class="deck-row"><span>Foe deck</span><b>${s.enemyDeck.length}</b><span>discard</span><b>${s.enemyDiscard.length}</b></div>
        <div class="deck-row"><span>Kills</span><b>${s.stats.playerKills}–${s.stats.enemyKills}</b><span>hero dmg</span><b>${s.stats.heroDamage}</b></div></div>
      <div class="panel log"><h3>≋ Court log</h3>${s.log.slice(0,4).map(m=>`<p title="${esc(m)}">${esc(m)}</p>`).join("")}</div>
      <button class="end-turn" data-action="end">END TURN ⏎<small>combat resolves lane by lane</small></button>
    </aside>
  </main>
  <footer>
    <div class="mana"><b>Mana ${s.mana}/${s.maxMana}</b>
      <div class="crystals">${Array.from({length:s.maxMana},(_,i)=>`<i class="${i<s.mana?"lit":""}">◆</i>`).join("")}</div>
      <small>Click a card, then a lane (or 1–6 then Q/W/E). Space = end turn.</small></div>
    <div class="hand">${s.playerHand.map((id,i)=>GT.handCardHtml(id,i)).join("")}</div>
  </footer>
  ${overlay}`;
};
GT.overlayHtml = function (s) {
  if (s.screen === "title") {
    const save = GT.save.load();
    return `<div class="overlay"><div class="title-card">
      <div class="title-glyphs">◉ ♣ ☾ ◆</div>
      <h1>GILDED TIDE</h1><h2>Duel of the Drowned Court</h2>
      <p class="tagline">A three-lane card duel beneath a sunken throne. Command four
      factions, bend lane terrain, complete quests, draft relics — and dethrone the Usurper.</p>
      <div class="title-systems">
        <span>⚔ 3 terrain lanes</span><span>♣ 30 unique cards · 4 factions</span><span>✦ spells &amp; keywords</span>
        <span>⚑ quests</span><span>♛ relic draft</span><span>☾ cunning AI</span></div>
      <div class="diff-row">${Object.entries(GT.DIFFICULTY).map(([k,d])=>
        `<button data-action="difficulty" data-i="${k}" class="${GT.difficulty===k?"chosen":""}">
          <b>${d.label}</b><small>${d.desc} · foe ♥${d.enemyHp}</small></button>`).join("")}</div>
      <button class="big-play" data-action="play">▶ &nbsp;PLAY THE DUEL</button>
      <button class="ghost" data-action="help">How to Play (H)</button>
      <p class="save-line">Court record: ${save.wins||0} wins · ${save.losses||0} losses · best score ${save.best||0}</p>
    </div></div>`;
  }
  if (s.screen === "help") return `<div class="overlay"><div class="panel-card">
    <h2>How to Play</h2>
    <p><b>Goal:</b> reduce the Usurper's ♥ to 0 before yours falls. Each turn your mana grows by 1 (max 10) and you draw a card.</p>
    <p><b>Play:</b> click a hand card (or keys 1–6), then click a lane (or Q/W/E). Max 2 units per lane side. Spells aim at the lane you pick.</p>
    <p><b>Combat:</b> END TURN (Space) — your units strike lane by lane, front unit first, <b>Guard</b> units absorb first, <b>Pierce</b> spills excess onto the hero, <b>Surge</b> strikes twice when fresh. Then the Usurper plays and strikes back.</p>
    <p><b>Terrain:</b> Pearl Steps +1 HP for Pearl Court · Kelp Shallows +1 ATK for Kelp Pact · Ember Vent grants Pierce to Ember Reef.</p>
    <p><b>Keywords:</b> Mend heals your hero · Anchor adds armor · Tidecall summons a token · Draw draws · Rally buffs ATK. Play 3 cards in a turn for combo armor. Finish quests for rewards; win to draft 1 of 3 relics for the next duel.</p>
    <button class="big-play" data-action="close-help">Back to the Court</button></div></div>`;
  if (s.screen === "pause") return `<div class="overlay"><div class="panel-card">
    <h2>❚❚ Paused</h2><p>The tide waits for no one — except you, briefly.</p>
    <button class="big-play" data-action="resume">Resume</button>
    <button class="ghost" data-action="restart">Restart match</button>
    <button class="ghost" data-action="title">Back to title</button></div></div>`;
  if (s.screen === "reward") return `<div class="overlay"><div class="panel-card wide">
    <h2>✦ Choose a Relic</h2><p>The court offers one treasure for your next duel. Choose wisely.</p>
    <div class="reward-row">${s.rewardChoices.map((r,i)=>`<button class="reward" data-action="reward" data-i="${i}">
      <span class="reward-icon">${r.icon}</span><b>${r.name}</b><small>${r.text}</small></button>`).join("")}</div>
    </div></div>`;
  if (s.screen === "win" || s.screen === "loss") {
    const win = s.screen === "win";
    return `<div class="overlay ${win?"win":"loss"}"><div class="panel-card wide">
      <div class="end-glyph">${win?"♛":"☠"}</div>
      <h2>${win?"VICTORY — THE THRONE IS YOURS":"DEFEAT — THE TIDE TAKES YOU"}</h2>
      <p>${win?"The Usurper sinks beneath the pearl steps. The Drowned Court bows to its heir."
              :"The Usurper keeps the gilded throne… this time. The tide always returns."}</p>
      <div class="end-stats">
        <span>Score <b>${s.score}</b></span><span>Turns <b>${s.turn}</b></span>
        <span>Kills <b>${s.stats.playerKills}–${s.stats.enemyKills}</b></span>
        <span>Hero damage <b>${s.stats.heroDamage}</b></span>
        <span>Cards played <b>${s.stats.cardsPlayed}</b></span>
        <span>Quests <b>${s.quests.filter(q=>q.done).length}/3</b></span>
        <span>Your ♥ <b>${Math.max(0,s.player.hp)}</b></span><span>Foe ♥ <b>${Math.max(0,s.enemy.hp)}</b></span>
      </div>
      ${win?'<button class="big-play" data-action="draft">✦ Draft a Relic &amp; Duel Again</button>'
           :'<button class="big-play" data-action="rematch">↻ Rematch</button>'}
      <button class="ghost" data-action="title">Back to title</button>
    </div></div>`;
  }
  return "";
};
