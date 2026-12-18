// Gilded Tide — card catalog: four drowned-court factions, cards as pure data.
// Keywords: Guard, Pierce, Surge, Anchor, Mend, Tidecall, Draw, Blast, Rally.
window.GT = window.GT || {};
GT.FACTIONS = {
  pearl: { name: "Pearl Court", icon: "◉", hue: "#ffd98a", suit: "Pearls" },
  kelp:  { name: "Kelp Pact",   icon: "♣", hue: "#7fe0a8", suit: "Kelp" },
  abyss: { name: "Abyss Choir", icon: "☾", hue: "#b79cff", suit: "Moons" },
  ember: { name: "Ember Reef",  icon: "◆", hue: "#ff9d6b", suit: "Embers" },
};
// id, name, faction, cost, atk, hp, keywords, text, kind(unit|spell), effect
const C = (id,name,f,cost,atk,hp,kw,text,kind="unit",effect=null)=>({id,name,faction:f,cost,atk,hp,kw,text,kind,effect});
GT.CARDS = [
 C("pearl-squire","Pearl Squire","pearl",1,2,2,["Guard"],"Guard. A shield of shell and oath."),
 C("tide-herald","Tide Herald","pearl",2,2,3,["Draw"],"On play: draw a card.","unit","draw1"),
 C("gilded-knight","Gilded Knight","pearl",3,3,5,["Guard"],"Guard. Gold does not rust."),
 C("court-oracle","Court Oracle","pearl",3,2,4,["Mend"],"Mend 3: heal your hero 3.","unit","mend3"),
 C("drowned-queen","The Drowned Queen","pearl",7,6,8,["Guard","Mend"],"Guard. Mend 5 on play.","unit","mend5"),
 C("sunken-banner","Sunken Banner","pearl",2,0,0,["Rally"],"Spell: your units +1 ATK.","spell","rally"),
 C("pearl-lancer","Pearl Lancer","pearl",4,5,3,["Pierce"],"Pierce: excess hits the hero."),
 C("kelp-sprite","Kelp Sprite","kelp",1,1,2,["Tidecall"],"Tidecall: summon a 1/1 Mote.","unit","tidecall"),
 C("reef-hound","Reef Hound","kelp",2,3,2,["Surge"],"Surge: strikes twice first combat."),
 C("kelp-warden","Kelp Warden","kelp",3,2,6,["Anchor"],"Anchor: +2 hero armor on play.","unit","armor2"),
 C("mire-stalker","Mire Stalker","kelp",4,4,4,["Pierce"],"Pierce. It hunts through silt."),
 C("ancient-tortoise","Ancient Tortoise","kelp",6,3,10,["Guard","Anchor"],"Guard. Anchor: +3 armor.","unit","armor3"),
 C("kelp-bloom","Kelp Bloom","kelp",2,0,0,["Mend"],"Spell: heal hero 4, draw 1.","spell","bloom"),
 C("thorn-eel","Thorn Eel","kelp",3,4,2,["Surge"],"Surge. All teeth, no patience."),
 C("abyss-acolyte","Abyss Acolyte","abyss",1,2,1,["Draw"],"On play: draw a card.","unit","draw1"),
 C("choir-wraith","Choir Wraith","abyss",3,4,3,["Pierce"],"Pierce. Its song cuts stone."),
 C("void-leviathan","Void Leviathan","abyss",8,8,8,["Pierce","Guard"],"Guard + Pierce. The deep stands up."),
 C("dusk-siren","Dusk Siren","abyss",4,3,5,["Tidecall"],"Tidecall: summon a 2/2 Shade.","unit","tidecall2"),
 C("abyssal-grasp","Abyssal Grasp","abyss",3,0,0,["Blast"],"Spell: 4 damage to a lane's front enemy.","spell","blast4"),
 C("moon-tide","Moon Tide","abyss",4,0,0,["Blast"],"Spell: 2 damage to every enemy unit.","spell","wave2"),
 C("grave-bell","Grave Bell","abyss",2,1,4,["Anchor"],"Anchor: +2 hero armor.","unit","armor2"),
 C("ember-crab","Ember Crab","ember",1,2,2,["Surge"],"Surge. Hot claws, quick temper."),
 C("reef-duelist","Reef Duelist","ember",2,3,3,[],"No keyword. Pure, honest steel."),
 C("magma-golem","Magma Golem","ember",5,6,6,["Guard"],"Guard. A reef that learned to walk."),
 C("cinder-phoenix","Cinder Phoenix","ember",5,5,4,["Surge","Pierce"],"Surge + Pierce. Born of vent-fire."),
 C("vent-blast","Vent Blast","ember",2,0,0,["Blast"],"Spell: 3 damage to a lane's front enemy.","spell","blast3"),
 C("ember-storm","Ember Storm","ember",5,0,0,["Blast"],"Spell: 3 damage to every enemy unit.","spell","wave3"),
 C("forge-priest","Forge Priest","ember",3,2,4,["Rally"],"On play: your other units +1 ATK.","unit","rally"),
 C("tide-mote","Tide Mote","kelp",0,1,1,[],"A spark of living current."),
 C("dusk-shade","Dusk Shade","abyss",0,2,2,[],"A shadow that kept its shape."),
];
GT.cardById = id => GT.CARDS.find(c => c.id === id);
// 30-card decks: two copies of a 15-card court list, faction-mixed for synergy.
GT.buildDeckList = function (side) {
  const court = side === "player"
    ? ["pearl-squire","kelp-sprite","ember-crab","tide-herald","reef-hound","gilded-knight","court-oracle","kelp-warden","thorn-eel","pearl-lancer","magma-golem","sunken-banner","vent-blast","kelp-bloom","drowned-queen"]
    : ["abyss-acolyte","ember-crab","kelp-sprite","choir-wraith","reef-duelist","grave-bell","dusk-siren","mire-stalker","forge-priest","cinder-phoenix","ancient-tortoise","abyssal-grasp","moon-tide","ember-storm","void-leviathan"];
  return court.concat(court);
};
GT.LANES = [
 { name:"Pearl Steps", icon:"◉", terrain:"Pearl Court units +1 HP here", faction:"pearl", bonus:"hp" },
 { name:"Kelp Shallows", icon:"♣", terrain:"Kelp Pact units +1 ATK here", faction:"kelp", bonus:"atk" },
 { name:"Ember Vent", icon:"◆", terrain:"Ember Reef units gain Pierce here", faction:"ember", bonus:"pierce" },
];
