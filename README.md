# Gilded Tide — Duel of the Drowned Court

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/HisyamMahfuDz/gilded-tide-drowned-court/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/HisyamMahfuDz/gilded-tide-drowned-court/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete, original three-lane card battler that plays offline in a desktop
browser. You are the heir of a sunken court; the Usurper holds the gilded
throne. Command four factions across three terrain lanes, bend the tide with
spells and keywords, complete quests, and draft relics between duels.

**Systems at a glance:** three terrain lanes (Pearl Steps / Kelp Shallows /
Ember Vent) each buffing its faction · four factions (Pearl Court, Kelp Pact,
Abyss Choir, Ember Reef) with procedurally painted SVG card art · keywords
Guard, Pierce, Anchor, Surge, Tidecall, Mend, Draw · live combat forecast per
lane before you commit · combo meter (play 3 cards → +3 armor) · three quests
per duel · relic draft 1-of-3 between duels that carries into the next match ·
opponent AI with difficulty tiers · synthesized audio, pause/help/restart,
keyboard (1–6, Q/W/E, Space) + mouse, persistent progress.

![Cover — mid-duel, card selected, forecast live](screenshots/1-cover.jpg)
![Title screen](screenshots/2-title.jpg)
![Combat resolving lane by lane, damage floating](screenshots/3-combat.jpg)
![Relic draft — choose 1 of 3](screenshots/4-draft.jpg)

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No network, no build step, no dependencies.

- **Mouse:** click a hand card, then click a lane. END TURN resolves combat.
- **Keyboard:** `1`–`6` select a card, `Q`/`W`/`E` play it to a lane,
  `Space` end turn, `H` help, `M` mute, `R` restart, `Esc` pause.
- `?seed=N` makes the shuffle deterministic. The screenshots above are
  consecutive moments of one real played match (seed 2, Calm Tide):
  title → turn 4 with Gilded Knight selected and lanes lit → turn 6
  combat with floating damage from the resolved events → the relic
  draft after the turn-7 victory (score 1080, all three quests done).

## Systems

- **30 unique cards in the pool, 4 factions** (Pearl Court ◉, Kelp Pact ♣,
  Abyss Choir ☾, Ember Reef ◆). Each 30-card deck is drafted from that pool,
  so a deck can hold duplicates of a card. Mana grows each turn; 7-card hand cap.
- **3 terrain lanes:** Pearl Steps (+1 HP for Pearl), Kelp Shallows (+1 ATK
  for Kelp), Ember Vent (Pierce for Ember). Two units per lane side.
- **Keywords:** Guard, Pierce, Surge, Anchor, Mend, Tidecall, Draw, Rally,
  plus targeted and board-wide spells.
- **Combat forecast** per lane before you commit, a **combo meter**
  (3 cards in a turn = +3 armor), **3 quests** with live rewards, and a
  **relic draft** (pick 1 of 3) carried into the next duel.
- **Opponent AI** that scores every legal play, presses your weakest lane,
  and holds board-clears for wide boards. Three difficulties.
- Title / help / pause / reward / win / loss screens, synthesized WebAudio
  sound (mutable), and localStorage court record (wins, losses, best score).

## Layout

- `main.ts` — program/v1 dossier generator (Node 22), uses the kit vendor file
- `vendor/makefun-game.ts` — copied from the competition kit, unchanged
- `game/` — the static game (`index.html` + `src/` modules: cards-catalog,
  lane-combat, opponent-ai, relics-and-quests, render-table,
  input-keyboard-mouse, audio-synth, save-progress, main-game,
  revision-v2/v3/v4 art + combat-feedback layers)
- `screenshots/` — four real renders of the game

Built for the make.fun bounty
[best-card-game-20261218-0000](https://make.fun/bounty/best-card-game-20261218-0000).
Referral code: 0a6j83jv

## License

MIT — see [LICENSE](LICENSE).
