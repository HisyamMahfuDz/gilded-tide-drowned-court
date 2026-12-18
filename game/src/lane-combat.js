// Lane combat: front unit absorbs first, Guard jumps the queue, Pierce spills
// excess damage onto the hero, Surge strikes twice in its first combat.
window.GT = window.GT || {};
GT.combat = {
  effectiveAtk(state, unit, laneIdx){
    let atk = unit.atk;
    const lane = GT.LANES[laneIdx];
    if (lane.bonus === "atk" && unit.faction === lane.faction) atk += 1;
    if (state.combo >= 3 && unit.side === "player") atk += 0; // combo pays out as armor, see main
    return atk;
  },
  hasPierce(unit, laneIdx){
    const lane = GT.LANES[laneIdx];
    return unit.kw.includes("Pierce") || (lane.bonus === "pierce" && unit.faction === lane.faction);
  },
  frontIndex(units){
    const guard = units.findIndex(u => u.kw.includes("Guard"));
    return guard >= 0 ? guard : 0;
  },
  // Forecast shown in the HUD: hero damage each side would deal right now.
  forecast(state){
    const per = state.lanes.map((lane, i) => {
      const sim = (attackers, defenders) => {
        let pool = defenders.map(u => u.hp), hero = 0;
        for (const a of attackers) {
          let dmg = this.effectiveAtk(state, a, i) * (a.kw.includes("Surge") && a.fresh ? 2 : 1);
          while (dmg > 0 && pool.length) {
            const gi = defenders.findIndex((u, j) => pool[j] > 0 && u.kw.includes("Guard"));
            const ti = gi >= 0 ? gi : pool.findIndex(h => h > 0);
            if (ti < 0) break;
            const dealt = Math.min(dmg, pool[ti]);
            pool[ti] -= dealt; dmg -= dealt;
            if (dmg > 0 && !this.hasPierce(a, i)) dmg = 0;
          }
          hero += dmg;
        }
        return hero;
      };
      return { player: sim(lane.player, lane.enemy), enemy: sim(lane.enemy, lane.player) };
    });
    return { per, playerTotal: per.reduce((a,p)=>a+p.player,0), enemyTotal: per.reduce((a,p)=>a+p.enemy,0) };
  },
  // Resolve one side's attacks lane by lane; returns animation events.
  resolveSide(state, side, log){
    const events = [], foe = side === "player" ? "enemy" : "player";
    state.lanes.forEach((lane, i) => {
      for (const unit of [...lane[side]]) {
        const strikes = unit.kw.includes("Surge") && unit.fresh ? 2 : 1;
        for (let s = 0; s < strikes; s++) {
          let dmg = this.effectiveAtk(state, unit, i);
          if (dmg <= 0) continue;
          while (dmg > 0 && lane[foe].length) {
            const ti = this.frontIndex(lane[foe]), target = lane[foe][ti];
            const dealt = Math.min(dmg, target.hp);
            target.hp -= dealt; dmg -= dealt;
            events.push({type:"hit", lane:i, side, target:target.name, targetUid:target.uid, amount:dealt});
            log(`${unit.name} hits ${target.name} for ${dealt} in ${GT.LANES[i].name}.`);
            if (target.hp <= 0) {
              lane[foe].splice(ti,1); if (!["tide-mote","dusk-shade"].includes(target.id)) state[foe+"Discard"].push(target.id);
              state.stats[side+"Kills"]++;
              events.push({type:"death", lane:i, side, name:target.name});
              log(`${target.name} is dragged under.`);
            }
            if (dmg > 0 && !this.hasPierce(unit, i)) dmg = 0;
          }
          if (dmg > 0) {
            const hero = state[foe], absorbed = Math.min(hero.armor, dmg);
            // heroDamage counts damage actually dealt, not overkill,
            // so end-screen stats reconcile with HP + armor removed.
            const dealtToHero = absorbed + Math.min(dmg - absorbed, Math.max(0, hero.hp));
            hero.armor -= absorbed; hero.hp -= (dmg - absorbed);
            if (side === "player") state.stats.heroDamage += dealtToHero;
            events.push({type:"heroHit", lane:i, side, amount:dmg});
            log(`${unit.name} strikes the ${foe} hero for ${dmg}!`);
          }
        }
        unit.fresh = false;
      }
    });
    return events;
  }
};
