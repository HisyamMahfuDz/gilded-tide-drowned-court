// Input: mouse clicks (delegated), keyboard shortcuts, stage scaling,
// portrait guard. Every button routes through GT.act so playtests can drive it.
window.GT = window.GT || {};
GT.difficulty = GT.save.load().difficulty || "storm";
GT.carriedRelics = [];
GT.startMatch = function () {
  GT.state = GT.newMatch(GT.difficulty, GT.carriedRelics);
  GT.render();
};
GT.act = function (action, arg) {
  const s = GT.state;
  GT.audio.ensure();
  switch (action) {
    case "play": GT.audio.play("click"); GT.startMatch(); break;
    case "difficulty": GT.difficulty = arg; GT.save.store({difficulty:arg}); GT.audio.play("click"); GT.render(); break;
    case "help": s.prevScreen = s.screen; s.screen = "help"; GT.render(); break;
    case "close-help": s.screen = s.prevScreen === "help" ? "title" : (s.prevScreen || "play"); GT.render(); break;
    case "pause": if (s.screen === "play") { s.screen = "pause"; GT.render(); } break;
    case "resume": s.screen = "play"; GT.render(); break;
    case "mute": GT.audio.muted = !GT.audio.muted; GT.render(); break;
    case "restart": case "rematch": GT.startMatch(); break;
    case "title": GT.carriedRelics = []; s.screen = "title"; GT.render(); break;
    case "card": {
      const i = Number(arg);
      s.selected = s.selected === i ? -1 : i; GT.audio.play("draw"); GT.render(); break; }
    case "lane": {
      if (s.screen !== "play" || s.selected < 0) break;
      if (GT.playCard(s, "player", s.selected, Number(arg))) s.selected = -1;
      GT.checkEnd(s); GT.render(); break; }
    case "end": if (s.screen === "play") { GT.endTurn(s); GT.recordResult(s); GT.render(); } break;
    case "draft": GT.offerReward(s); GT.render(); break;
    case "reward": {
      const r = s.rewardChoices[Number(arg)];
      if (r) { GT.carriedRelics = s.relics.map(x=>x.id).concat(r.id); GT.audio.play("reward"); }
      GT.startMatch(); break; }
  }
};
GT.recordResult = function (s) {
  if (s.screen !== "win" && s.screen !== "loss") return;
  if (s.recorded) return; s.recorded = true;
  const save = GT.save.load();
  GT.save.store({ wins:(save.wins||0)+(s.screen==="win"?1:0),
    losses:(save.losses||0)+(s.screen==="loss"?1:0),
    best: Math.max(save.best||0, s.score) });
};
document.addEventListener("click", e => {
  const t = e.target.closest("[data-action]");
  if (t) GT.act(t.dataset.action, t.dataset.i);
});
document.addEventListener("keydown", e => {
  const s = GT.state, k = e.key.toLowerCase();
  if (k >= "1" && k <= "6") GT.act("card", Number(k) - 1);
  else if (k === "q") GT.act("lane", 0);
  else if (k === "w") GT.act("lane", 1);
  else if (k === "e") GT.act("lane", 2);
  else if (k === " " || k === "enter") { e.preventDefault();
    if (s.screen === "title") GT.act("play"); else GT.act("end"); }
  else if (k === "h") GT.act(s.screen === "help" ? "close-help" : "help");
  else if (k === "m") GT.act("mute");
  else if (k === "r") GT.act("restart");
  else if (k === "escape") GT.act(s.screen === "pause" ? "resume" : "pause");
});
// Scale the fixed 1280x800 stage to any desktop window; portrait gets a guard.
GT.fitStage = function () {
  const wrap = document.getElementById("wrap"), stage = document.getElementById("stage");
  const scale = Math.min(wrap.clientWidth / 1280, wrap.clientHeight / 800);
  stage.style.transform = `translate(-50%,-50%) scale(${scale})`;
  document.getElementById("portrait").style.display =
    (wrap.clientHeight > wrap.clientWidth && !GT.portraitOk) ? "flex" : "none";
};
new ResizeObserver(() => GT.fitStage()).observe(document.body);
// Boot: ?shot=cover|title|win|loss stages a real state for screenshots.
(function boot() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (shot === "cover" || shot === "play") GT.state = GT.stageShot("cover");
  else if (shot === "title" || shot === "start") GT.state = GT.stageShot("title");
  else if (shot === "win" || shot === "end") GT.state = GT.stageShot("win");
  else if (shot === "loss") GT.state = GT.stageShot("loss");
  else { GT.state = GT.newMatch(GT.difficulty, []); GT.state.screen = "title"; }
  GT.render(); GT.fitStage();
})();
