// Relics (passive run upgrades), quests (visible objectives), reward draft pool.
window.GT = window.GT || {};
GT.RELICS = [
 { id:"brine-crown", icon:"♛", name:"Brine Crown", text:"+1 mana crystal every turn", apply:s=>{s.bonusMana+=1;} },
 { id:"pearl-aegis", icon:"◉", name:"Pearl Aegis", text:"Hero starts with +6 armor", apply:s=>{s.player.armor+=6;} },
 { id:"kelp-heart", icon:"♥", name:"Kelp Heart", text:"Heal hero 2 each turn", apply:s=>{s.regen+=2;} },
 { id:"ember-lens", icon:"◆", name:"Ember Lens", text:"Your spells deal +1 damage", apply:s=>{s.spellBonus+=1;} },
 { id:"moon-compass", icon:"☾", name:"Moon Compass", text:"Draw +1 card each turn", apply:s=>{s.bonusDraw+=1;} },
 { id:"tide-bell", icon:"♪", name:"Tide Bell", text:"Units you play gain +1 HP", apply:s=>{s.unitHpBonus+=1;} },
];
GT.QUESTS = [
 { id:"q-lanes", icon:"⚑", name:"Hold All Three Lanes", text:"Have a unit in every lane", goal:3, reward:"+4 armor" },
 { id:"q-slay", icon:"⚔", name:"Break the Choir", text:"Destroy 6 enemy units", goal:6, reward:"Draw 2" },
 { id:"q-face", icon:"♛", name:"Strike the Usurper", text:"Deal 12 hero damage", goal:12, reward:"+1 mana crystal" },
];
GT.DIFFICULTY = {
  calm:  { label:"Calm Tide",  enemyHp:28, enemyBonus:0, desc:"A gentle court duel" },
  storm: { label:"Storm Court", enemyHp:36, enemyBonus:2, desc:"The usurper fights back" },
  abyss: { label:"Abyssal Throne", enemyHp:46, enemyBonus:4, desc:"For drowned legends" },
};
