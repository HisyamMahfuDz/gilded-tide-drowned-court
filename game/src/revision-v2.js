// Gilded Tide revision v2 — procedural card art per card.
// Written from the Claude critique brief: every card gets its own
// seeded motif instead of one glyph per faction.
(function () {
  "use strict";

  // ---------- deterministic seed from a card id ----------
  function seedOf(text) {
    let h = 2166136261;
    const s = String(text || "tide");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed || 1;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const FACTION_PAINT = {
    pearl: { deep: "#3a2c10", mid: "#8a6a24", glow: "#ffd98a", soft: "#fff3d6" },
    kelp: { deep: "#06281a", mid: "#14663f", glow: "#7fe0a8", soft: "#d8ffe9" },
    abyss: { deep: "#1b1038", mid: "#4b3486", glow: "#b79cff", soft: "#ece4ff" },
    ember: { deep: "#38160a", mid: "#8a3d16", glow: "#ff9d6b", soft: "#ffe6d6" }
  };

  // ---------- motif painters (each returns inner SVG, viewBox 0 0 120 72) ----------
  function waves(r, p) {
    let out = "";
    for (let row = 0; row < 4; row++) {
      const y = 18 + row * 13, amp = 4 + r() * 4, ph = r() * 40;
      let d = "M-4 " + y;
      for (let x = 0; x <= 124; x += 8) {
        d += " L" + x + " " + (y + Math.sin((x + ph) / 14) * amp).toFixed(1);
      }
      out += '<path d="' + d + '" fill="none" stroke="' + (row % 2 ? p.glow : p.soft) +
        '" stroke-width="' + (2.6 - row * 0.4) + '" opacity="' + (0.95 - row * 0.16) + '"/>';
    }
    out += '<circle cx="' + (24 + r() * 72) + '" cy="12" r="5" fill="' + p.soft + '" opacity="0.9"/>';
    return out;
  }
  function kelpFronds(r, p) {
    let out = "";
    for (let i = 0; i < 5; i++) {
      const x = 16 + i * 22 + r() * 8, bend = 10 + r() * 16, top = 6 + r() * 14;
      out += '<path d="M' + x + ' 74 C ' + (x - bend) + ' 50, ' + (x + bend) + ' 30, ' +
        (x + (r() * 10 - 5)) + ' ' + top + '" fill="none" stroke="' + p.glow +
        '" stroke-width="4.5" stroke-linecap="round" opacity="' + (0.65 + r() * 0.35) + '"/>';
      out += '<circle cx="' + (x + bend * 0.4) + '" cy="' + (30 + r() * 22) +
        '" r="3.2" fill="' + p.soft + '" opacity="0.85"/>';
    }
    return out;
  }
  function crescent(r, p) {
    const cx = 44 + r() * 30, cy = 30 + r() * 10, rad = 19 + r() * 6;
    let out = '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="' + p.soft + '"/>' +
      '<circle cx="' + (cx + rad * 0.55) + '" cy="' + (cy - rad * 0.28) + '" r="' + (rad * 0.86) +
      '" fill="' + p.deep + '"/>';
    for (let i = 0; i < 9; i++) {
      out += '<circle cx="' + (r() * 120) + '" cy="' + (r() * 66) + '" r="' + (0.9 + r() * 1.5) +
        '" fill="' + p.glow + '" opacity="' + (0.4 + r() * 0.6) + '"/>';
    }
    return out;
  }
  function flames(r, p) {
    let out = "";
    for (let i = 0; i < 4; i++) {
      const x = 24 + i * 24 + r() * 8, h = 34 + r() * 26, w = 9 + r() * 5;
      out += '<path d="M' + x + ' 72 C ' + (x - w) + ' ' + (72 - h * 0.4) + ', ' + (x - w * 0.3) +
        ' ' + (72 - h * 0.75) + ', ' + x + ' ' + (72 - h) + ' C ' + (x + w * 0.5) + ' ' +
        (72 - h * 0.7) + ', ' + (x + w) + ' ' + (72 - h * 0.35) + ', ' + x + ' 72 Z" fill="' +
        (i % 2 ? p.glow : "#ffb347") + '" opacity="' + (0.75 + r() * 0.25) + '"/>';
    }
    out += '<ellipse cx="60" cy="70" rx="46" ry="5" fill="' + p.soft + '" opacity="0.35"/>';
    return out;
  }
  function pearlOrb(r, p) {
    const cx = 60 + (r() * 16 - 8), cy = 36;
    let out = "";
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + r() * 0.4;
      out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(a) * 52) +
        '" y2="' + (cy + Math.sin(a) * 30) + '" stroke="' + p.glow + '" stroke-width="1.6" opacity="0.45"/>';
    }
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="' + p.soft + '"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="none" stroke="' + p.glow + '" stroke-width="2.5"/>' +
      '<ellipse cx="' + (cx - 6) + '" cy="' + (cy - 7) + '" rx="6" ry="4" fill="#ffffff" opacity="0.95"/>';
    for (let i = 0; i < 6; i++) {
      out += '<circle cx="' + (14 + r() * 92) + '" cy="' + (10 + r() * 52) + '" r="' + (1.6 + r() * 2.4) +
        '" fill="' + p.soft + '" opacity="0.8"/>';
    }
    return out;
  }
  function bell(r, p) {
    const cx = 60 + (r() * 12 - 6);
    let out = '<path d="M' + (cx - 20) + ' 58 C ' + (cx - 18) + ' 34, ' + (cx - 10) + ' 22, ' + cx +
      ' 18 C ' + (cx + 10) + ' 22, ' + (cx + 18) + ' 34, ' + (cx + 20) + ' 58 L ' + (cx + 25) +
      ' 64 L ' + (cx - 25) + ' 64 Z" fill="' + p.glow + '" opacity="0.92"/>' +
      '<circle cx="' + cx + '" cy="68" r="4.5" fill="' + p.soft + '"/>' +
      '<circle cx="' + cx + '" cy="13" r="4" fill="' + p.soft + '"/>';
    for (let i = 0; i < 3; i++) {
      out += '<path d="M' + (cx - 34 - i * 8) + ' 30 Q ' + (cx - 40 - i * 8) + ' 44 ' + (cx - 34 - i * 8) +
        ' 58" fill="none" stroke="' + p.soft + '" stroke-width="2" opacity="' + (0.7 - i * 0.2) + '"/>' +
        '<path d="M' + (cx + 34 + i * 8) + ' 30 Q ' + (cx + 40 + i * 8) + ' 44 ' + (cx + 34 + i * 8) +
        ' 58" fill="none" stroke="' + p.soft + '" stroke-width="2" opacity="' + (0.7 - i * 0.2) + '"/>';
    }
    return out;
  }
  function eel(r, p) {
    const y = 30 + r() * 12;
    let out = '<path d="M6 ' + (y + 16) + ' C 34 ' + (y - 18) + ', 58 ' + (y + 22) + ', 84 ' + y +
      ' C 96 ' + (y - 8) + ', 106 ' + (y - 4) + ', 114 ' + (y - 12) + '" fill="none" stroke="' +
      p.glow + '" stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="110" cy="' + (y - 13) + '" r="2.6" fill="' + p.deep + '"/>';
    for (let i = 0; i < 7; i++) {
      out += '<circle cx="' + (16 + i * 14) + '" cy="' + (y + Math.sin(i * 1.4) * 12 - 12) +
        '" r="1.8" fill="' + p.soft + '" opacity="0.85"/>';
    }
    return out;
  }
  function crown(r, p) {
    const tilt = (r() * 8 - 4).toFixed(1);
    return '<g transform="rotate(' + tilt + ' 60 40)">' +
      '<path d="M28 56 L22 26 L44 42 L60 18 L76 42 L98 26 L92 56 Z" fill="' + p.glow + '"/>' +
      '<rect x="28" y="56" width="64" height="8" rx="3" fill="' + p.soft + '"/>' +
      '<circle cx="22" cy="22" r="4.5" fill="' + p.soft + '"/>' +
      '<circle cx="60" cy="14" r="5" fill="' + p.soft + '"/>' +
      '<circle cx="98" cy="22" r="4.5" fill="' + p.soft + '"/>' +
      '<circle cx="60" cy="48" r="5" fill="' + p.deep + '"/></g>';
  }
  function eye(r, p) {
    const cx = 60, cy = 36;
    return '<path d="M14 ' + cy + ' Q ' + cx + ' ' + (cy - 30) + ' 106 ' + cy + ' Q ' + cx + ' ' +
      (cy + 30) + ' 14 ' + cy + ' Z" fill="' + p.soft + '" opacity="0.92"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="14" fill="' + p.mid + '"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="' + p.deep + '"/>' +
      '<circle cx="' + (cx + 4) + '" cy="' + (cy - 5) + '" r="2.6" fill="#ffffff"/>';
  }
  function banner(r, p) {
    const sway = 6 + r() * 8;
    return '<line x1="38" y1="8" x2="38" y2="68" stroke="' + p.soft + '" stroke-width="3.5"/>' +
      '<path d="M38 12 C 58 ' + (8 + sway) + ', 78 ' + (20 - sway) + ', 100 14 L 92 30 C 74 ' +
      (36 - sway) + ', 56 ' + (26 + sway) + ', 38 32 Z" fill="' + p.glow + '" opacity="0.95"/>' +
      '<circle cx="66" cy="22" r="5.5" fill="' + p.deep + '"/>';
  }

  const MOTIFS = [waves, kelpFronds, crescent, flames, pearlOrb, bell, eel, crown, eye, banner];
  function motifFor(card) {
    const name = String((card && (card.name || card.id)) || "").toLowerCase();
    if (/bell/.test(name)) return bell;
    if (/eel|crab|sprite|bloom|warden/.test(name)) return eel;
    if (/queen|king|crown|usurper/.test(name)) return crown;
    if (/oracle|siren|wraith|choir/.test(name)) return eye;
    if (/banner|herald|knight|lancer|squire/.test(name)) return banner;
    if (/phoenix|ember|vent|golem|cinder|magma/.test(name)) return flames;
    if (/moon|dusk|grave|abyss/.test(name)) return crescent;
    if (/kelp|thorn|tide|wave|reef|duelist/.test(name)) return kelpFronds;
    if (/pearl|gilded|court/.test(name)) return pearlOrb;
    return MOTIFS[seedOf(name) % MOTIFS.length];
  }

  // ---------- override card art: unique SVG per card ----------
  const priorArt = GT.cardArt;
  GT.cardArt = function (card) {
    if (!card) return priorArt ? priorArt(card) : "";
    const paint = FACTION_PAINT[card.faction] || FACTION_PAINT.pearl;
    const r = rng(seedOf(card.id || card.name));
    const gradId = "gtg" + (seedOf(card.id || card.name) % 100000);
    const suit = (GT.FACTIONS && GT.FACTIONS[card.faction] && GT.FACTIONS[card.faction].suit) || "";
    return '<div class="art art-v2" style="box-shadow:inset 0 0 0 2px ' + paint.glow +
      '55, inset 0 -14px 22px #0009">' +
      '<svg viewBox="0 0 120 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + paint.mid + '"/><stop offset="1" stop-color="' + paint.deep +
      '"/></linearGradient></defs>' +
      '<rect width="120" height="72" fill="url(#' + gradId + ')"/>' +
      motifFor(card)(r, paint) +
      '</svg><span class="art-name">' + suit + "</span></div>";
  };

})();
