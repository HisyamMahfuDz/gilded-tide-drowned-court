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

  // v4 polish (Claude round 3): at most six chips on screen, parked
  // in lane corners so card names and rules text stay readable.
  // Hero hits always show; then the biggest unit hits; deaths only
  // fill leftover slots, as a bare skull at the row edge.
  const CORNERS = [
    { x: 13, top: 9, bottom: 91 }, { x: 87, top: 9, bottom: 91 },
    { x: 13, top: 24, bottom: 76 }, { x: 87, top: 24, bottom: 76 },
    { x: 50, top: 6, bottom: 94 }, { x: 50, top: 27, bottom: 73 }
  ];
  function showEvents(events) {
    const lanes = document.querySelectorAll(".lane");
    if (!lanes.length) return;
    const agg = aggregate(events);
    const heroes = agg.filter(e => e.type === "heroHit");
    const units = agg.filter(e => e.type !== "heroHit")
      .sort((a, b) => b.amount - a.amount);
    const deaths = (events || []).filter(e => e.type === "death");
    const picked = heroes.concat(units).slice(0, 6);
    const deathSlots = Math.min(deaths.length, 6 - picked.length);
    const used = [[], [], []];
    function place(laneIdx, topRow, centerFirst) {
      const taken = used[laneIdx];
      const order = centerFirst ? [4, 5, 0, 1, 2, 3] : [0, 1, 2, 3, 4, 5];
      for (const i of order) {
        const key = i + (topRow ? "t" : "b");
        if (taken.indexOf(key) < 0) {
          taken.push(key);
          const c = CORNERS[i];
          return { x: c.x, y: topRow ? c.top : c.bottom };
        }
      }
      return { x: 50, y: topRow ? 12 : 88 };
    }
    picked.forEach(function (ev, idx) {
      const host = lanes[ev.lane];
      if (!host) return;
      host.classList.add("lane-flash");
      setTimeout(function () { host.classList.remove("lane-flash"); }, 1900);
      // side = attacker; player hits land on the enemy row (top)
      const pos = place(ev.lane, ev.side === "player", ev.type === "heroHit");
      const cls = ev.side === "player" ? "crit" : "hurt";
      const label = ev.type === "heroHit"
        ? "−" + ev.amount + (ev.side === "player" ? " foe hero" : " your hero")
        : "−" + ev.amount;
      chip(host, label, cls, pos.x, pos.y, idx * 90);
    });
    deaths.slice(0, deathSlots).forEach(function (ev, idx) {
      const host = lanes[ev.lane];
      if (!host) return;
      const pos = place(ev.lane, ev.side === "player");
      chip(host, "☠", "death", pos.x, pos.y, 260 + idx * 110);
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
