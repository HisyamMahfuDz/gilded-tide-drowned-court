// Gilded Tide revision v3 — honest combat feedback + art variation.
// Written from the Claude round-2 critique brief:
//  * floating damage numbers come from the real combat events of the
//    turn that just resolved (no staged marks), and stay readable
//    for ~1.8s so a player actually sees what hit what;
//  * every card's motif gets a small seeded rotation / hue shift /
//    zoom so repeated motifs stop reading as copy-paste;
//  * spell hits during the play phase float too, not only combat.
(function () {
  "use strict";

  function seedOf(text) {
    let h = 2166136261;
    const s = String(text || "tide");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // ---------- per-card art variation over the v2 painter ----------
  const priorArt = GT.cardArt;
  GT.cardArt = function (card) {
    const html = priorArt(card);
    if (!card) return html;
    const seed = seedOf(card.id || card.name);
    const tilt = ((seed % 13) - 6) * 0.55;          // -3.3deg .. +3.3deg
    const zoom = 1.12 + (seed % 5) * 0.045;          // 1.12 .. 1.30
    const hue = ((seed >> 4) % 25) - 12;             // -12deg .. +12deg
    const flip = seed % 3 === 0 ? " scaleX(-1)" : "";
    return html.replace("<svg ",
      '<svg style="transform:rotate(' + tilt.toFixed(2) + "deg) scale(" +
      zoom.toFixed(3) + ")" + flip + ";filter:hue-rotate(" + hue + 'deg)" ');
  };

  // ---------- floating numbers from real events ----------
  // GT.combat.resolveSide and GT.resolveSpell push {type,lane,side,
  // target,amount} into state.lastEvents. Aggregate repeats (Surge
  // double-strikes, wave spells) so each lane shows a few big chips
  // instead of a confetti of small ones.
  function aggregate(events) {
    const byKey = new Map();
    (events || []).forEach(function (ev) {
      if (ev.type !== "hit" && ev.type !== "heroHit") return;
      const key = ev.lane + "|" + ev.side + "|" + ev.type + "|" + (ev.targetUid || ev.target || "hero");
      const prev = byKey.get(key);
      if (prev) prev.amount += ev.amount;
      else byKey.set(key, { lane: ev.lane, side: ev.side, type: ev.type,
        target: ev.target || null, amount: ev.amount });
    });
    return [...byKey.values()];
  }

  function chip(laneEl, text, cls, xPct, yPct, delayMs) {
    const el = document.createElement("div");
    el.className = "float-num float-chip " + cls;
    el.textContent = text;
    el.style.left = xPct + "%";
    el.style.top = yPct + "%";
    el.style.animationDelay = delayMs + "ms";
    laneEl.appendChild(el);
    setTimeout(function () { el.remove(); }, 2100 + delayMs);
  }

  function showEvents(events) {
    const lanes = document.querySelectorAll(".lane");
    if (!lanes.length) return;
    const agg = aggregate(events);
    const perLane = [0, 0, 0];
    agg.forEach(function (ev, idx) {
      const host = lanes[ev.lane];
      if (!host) return;
      host.classList.add("lane-flash");
      setTimeout(function () { host.classList.remove("lane-flash"); }, 1900);
      const slot = perLane[ev.lane]++;
      let x = 30 + (slot % 3) * 20;
      // side = attacker. Player hits land on the enemy row (top),
      // enemy hits land on the player row (bottom).
      let y, cls;
      if (ev.type === "heroHit") {
        y = ev.side === "player" ? 10 : 92; x = 50;
        cls = ev.side === "player" ? "crit" : "hurt";
      } else {
        y = ev.side === "player" ? 34 : 68;
        cls = ev.side === "player" ? "crit" : "hurt";
      }
      const label = ev.type === "heroHit"
        ? "−" + ev.amount + (ev.side === "player" ? " foe hero" : " your hero")
        : "−" + ev.amount;
      chip(host, label, cls, x, y, idx * 90);
    });
    // deaths get a small sinking marker so kills read at a glance
    (events || []).filter(e => e.type === "death").forEach(function (ev, idx) {
      const host = lanes[ev.lane];
      if (!host) return;
      // ev.side is the attacker: player kills sink on the enemy row (top)
      chip(host, "☠ " + ev.name, "death", 50, ev.side === "player" ? 20 : 84, 260 + idx * 110);
    });
  }
  GT.showCombatEvents = showEvents;

  // Hook the real action router: after END TURN the state already
  // holds the resolved events; after playing a spell, only the new
  // events since the click should float.
  const priorAct = GT.act;
  GT.act = function (action, arg) {
    const before = (GT.state && GT.state.lastEvents) ? GT.state.lastEvents.length : 0;
    const out = priorAct(action, arg);
    if (!GT.state) return out;
    if (action === "end") {
      // floaters must survive the render that priorAct just did
      requestAnimationFrame(function () { showEvents(GT.state.lastEvents); });
    } else if (action === "lane") {
      const fresh = (GT.state.lastEvents || []).slice(before);
      if (fresh.length) requestAnimationFrame(function () { showEvents(fresh); });
    }
    return out;
  };
})();
