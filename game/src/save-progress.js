// localStorage progress: wins, losses, best streak, chosen difficulty, mute.
window.GT = window.GT || {};
GT.save = {
  load(){ try{ return JSON.parse(localStorage.getItem("gilded-tide-save")||"{}"); }catch(e){ return {}; } },
  store(patch){ const s=Object.assign(this.load(),patch);
    try{ localStorage.setItem("gilded-tide-save",JSON.stringify(s)); }catch(e){} return s; }
};
