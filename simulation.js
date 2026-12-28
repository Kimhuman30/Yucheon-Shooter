  // [3] SIMULATION
  function getActiveWeapon(p = getMe()) {
    if (!p) return WEAPONS[0];
    if (p.char.noWeapon) return null;
    if (p.weapon.id === 'base') return BASE_WEAPON_DEF[p.char.id] || BASE_WEAPON_DEF.yucheon;
    return p.weapon;
  }
  function isWeaponEvolved(w, p = getMe()) {
    if (!p || !w) return false;
    if (w.id === 'base') return !!p.transcended;
    return !!(w.art && hasArt(w.art, p));
  }
  function getWeaponDisplayName(p = getMe()) {
    if (!p) return '';
    if (p.char.noWeapon) return `🏎️ F1 파츠 ${p.kimiParts.length}/${MAX_KIMI_PARTS}`;
    const w = getActiveWeapon(p);
    if (!w) return '';
    if (w.id === 'base') return p.transcended ? `${w.evoEmoji} ${w.evoName}` : `${w.emoji} ${w.name}`;
    return isWeaponEvolved(w, p) ? `👑 ${w.evoName}` : `${w.emoji} ${w.name}`;
  }
  function getEffectiveSpeed(p = getMe()) {
    if (!p) return 220;
    let spd = p.speed * (1 + p.upgrades.speed * 0.045 + (hasArt('gale_yc', p) ? 0.14 : 0) + (p.transcended ? 0.15 : 0));
    if (hasKimiPart('slick_tires', p)) spd *= 1.18;
    if (hasKimiPart('v12_engine', p)) spd *= 1.15;
    if (p.overdriveTimer > 0) spd *= 1.45;
    if (p.dashTimer > 0) spd *= 1.8;
    return spd;
  }
  function getEffectiveDefense(p = getMe()) {
    if (!p) return 0;
    let def = p.upgrades.def * 0.04;
    if (hasKimiPart('carbon_chassis', p)) def += 0.12;
    return clamp(def, 0, 0.72);
  }
  function getEffectiveHpRegen(p = getMe()) {
    if (!p) return 0;
    return p.upgrades.regen * 1.4 + (hasKimiPart('halo_guard', p) ? 4.0 : 0);
  }
  function getEffectiveBaseRegen() {
    let total = 0;
    for (const id of playerOrder) {
      const p = players[id];
      if (!p) continue;
      total += p.upgrades.baseRegen * 2.0 + (hasArt('steam_nozzle', p) ? 5.0 : 0);
    }
    return total;
  }
  function getEffectiveAttackRate(p = getMe()) {
    if (!p) return 3;
    const w = getActiveWeapon(p);
    let wRate = w ? (w.rate || 1) : 1;
    if (w && w.id === 'coffee_smg' && isWeaponEvolved(w, p)) wRate *= 0.65;
    if (w && w.id === 'yame_dual' && isWeaponEvolved(w, p)) wRate *= 0.72;
    if (w && w.id === 'yc_gatling' && isWeaponEvolved(w, p)) wRate *= 0.62;
    if (hasArt('big_bean_pack', p)) wRate *= 1.08;
    const baseCd = Math.max(0.05, p.char.fireRate * wRate);
    const rateBonus = 1 + p.upgrades.rate * 0.065 + p.overclock.rate * 0.1 + (p.feverTimer > 0 ? 0.35 : 0);
    const rapidBonus = (p.rapidTimer > 0 || p.rapidInfinite) ? (1.75 + (p.s1Lv - 1) * 0.25) : 1;
    return 1 / Math.max(0.04, baseCd / (rateBonus * rapidBonus));
  }
  function getEffectiveDamageBase(p = getMe()) {
    if (!p) return 20;
    let d = p.damage * (1 + p.upgrades.dmg * 0.075 + p.overclock.dmg * 0.12 + (p.transcended ? 0.45 : 0));
    if (p.char.id === 'yucheon' && p.traitOwned) d *= (1 + getEffectiveAttackRate(p) * 0.045);
    return d;
  }
  function getEffectiveCritChance(p = getMe()) {
    if (!p) return 0.1;
    return clamp(p.crit + p.upgrades.crit * 0.028 + (hasArt('sharp_eye', p) ? 0.1 : 0) + (hasKimiPart('nitro_injector', p) ? 0.12 : 0) + (p.transcended ? 0.15 : 0), 0, 1);
  }
  function getEffectiveCritDmg(p = getMe()) {
    if (!p) return 1.8;
    return p.critDmg + p.upgrades.critDmg * 0.10 + p.overclock.crit * 0.15 + (hasArt('sharp_eye', p) ? 0.45 : 0) + (hasKimiPart('v12_engine', p) ? 0.4 : 0);
  }
  function getEffectiveLifesteal(p = getMe()) {
    if (!p) return 0;
    return p.lifesteal + p.upgrades.lifesteal * 0.012 + (hasArt('harvest_yc', p) ? 0.04 : 0);
  }
  function getSkillCooldownMult(p = getMe()) {
    if (!p) return 1;
    let m = (p.transcended ? 0.85 : 1) * (1 - p.upgrades.cdr * 0.035);
    if (p.char.id === 'kimi') {
      if (hasKimiPart('drs_wing', p)) m *= 0.88;
      if (hasKimiPart('intercooler', p)) m *= 0.88;
      if (p.traitOwned) m *= clamp(1 - Math.max(0, (getEffectiveSpeed(p) - 220) / 1000), 0.55, 1);
    }
    return clamp(m, 0.3, 1);
  }
  function getSkillPowerMult(p = getMe()) {
    if (!p) return 1;
    let m = 1;
    if (p.char.id === 'an' && p.traitOwned) m *= 1 + (p.maxHp / 420);
    if (p.char.id === 'kimi') {
      if (p.traitOwned) m *= 1 + (getEffectiveSpeed(p) / 520);
      if (hasKimiPart('v12_engine', p)) m *= 1.35;
    }
    return m;
  }
  function getSkillRangeMult(p = getMe()) {
    if (!p) return 1;
    let m = 1;
    if (p.char.id === 'an' && p.traitOwned) m *= 1 + Math.min(0.9, p.maxHp / 600);
    if (p.char.id === 'duo' && p.traitOwned) {
      if (p.duoForm === 0) m *= 1 + Math.min(1.1, getEffectiveDamageBase(p) / 130);
      else m *= 1 + Math.min(1.0, p.maxHp / 450);
    }
    return m;
  }
  function calcDamage(p, mul = 1, forceCrit = false, extraCritDmg = 0) {
    let d = getEffectiveDamageBase(p) * mul;
    const isCrit = forceCrit || (Math.random() < getEffectiveCritChance(p));
    if (isCrit) d *= (getEffectiveCritDmg(p) + extraCritDmg);
    return { dmg: Math.max(1, Math.round(d)), crit: isCrit };
  }
  function getBeanMul(p = getMe()) {
    if (!p) return 1;
    return selectedDiff.beanMul * waveRewardMul * (1 + p.upgrades.bean * 0.08) * (hasKimiPart('ers_unit', p) ? 1.18 : 1.0) * (p.feverTimer > 0 ? 1.5 : 1.0);
  }
  function getArtBoxCost(p = getMe()) {
    return 280 + ((p ? p.artBoxBoughtCount : 0) * 160);
  }
  function getTranscendStatus(p = getMe()) {
    if (!p) return { ok: false, statSum: 0, statMax: 130, skillSum: 0, skillMax: 12, awSum: 0, awMax: 3, traitOk: false };
    const statSum = STAT_UPGRADES.reduce((a, u) => a + Math.min(MAX_STAT_LV, p.upgrades[u.k] || 0), 0);
    const statMax = STAT_UPGRADES.length * MAX_STAT_LV;
    const skillSum = (p.s1Lv - 1) + (p.s2Lv - 1) + (p.ultLv - 1);
    const skillMax = (MAX_SKILL_LV - 1) * 3;
    const awSum = (p.aw1 ? 1 : 0) + (p.aw2 ? 1 : 0) + (p.awUlt ? 1 : 0);
    const traitOk = !!p.traitOwned;
    return { ok: statSum >= statMax && skillSum >= skillMax && awSum >= 3 && traitOk, statSum, statMax, skillSum, skillMax, awSum, awMax: 3, traitOk };
  }

  /* 필수 보존 함수: 아티팩트 지급 & 유천무기 진화 확인 */
  function checkEvolutions(p) {
    if (!p || p.char.noWeapon) return;
    p.evolvedIds = p.evolvedIds || [];
    WEAPONS.forEach(w => {
      if (w.id === 'base') {
        if (p.transcended && !p.evolvedIds.includes('base')) {
          p.evolvedIds.push('base');
          const bw = BASE_WEAPON_DEF[p.char.id] || BASE_WEAPON_DEF.yucheon;
          addText(p.x, p.y - 46, `👑 초월 무기 진화: ${bw.evoName}!`, '#e879f9', 18, p.id);
          addShockwave(p.x, p.y, 130, '#e879f9', 0.45, 10, p.id);
        }
      } else if (w.art && p.ownedWeapons.includes(w.id) && hasArt(w.art, p) && !p.evolvedIds.includes(w.id)) {
        p.evolvedIds.push(w.id);
        addText(p.x, p.y - 46, `👑 유천무기 진화: ${w.evoName}!`, '#e879f9', 18, p.id);
        addShockwave(p.x, p.y, 120, '#e879f9', 0.42, 9, p.id);
      }
    });
  }
  function grantArtifact(p, artId) {
    if (!p || !artId || p.artifacts.includes(artId)) return false;
    p.artifacts.push(artId);
    if (artId === 'stomp_yc') { p.maxHp += 45; p.hp += 45; }
    checkEvolutions(p);
    if (p.id === myId) renderArtifactsBar();
    return true;
  }

  function resetFieldEffects() {
    enemies = []; bullets = []; eBullets = []; particles = []; floatTexts = [];
    slashes = []; beams = []; traps = []; puddles = []; poles = [];
    flames = []; trucks = []; blackholes = []; grenades = []; lightTrees = [];
    shockwaves = []; qrLines = []; chainLines = []; pendingActions = [];
    afterimages = []; tireMarks = []; scorchMarks = []; casings = []; muzzleFlashes = [];
    pickups = []; capsules = []; cocktailAirstrikes = []; hazardZones = [];
    electricFenceTick = 0; baseHitCd = 0;
    screenFlash = 0; screenShake = 0; screenShakeTimer = 0;
  }

  function startGame(char) {
    AudioSys.init();
    isHost = true;
    if (!isMulti) {
      myId = LOCAL_DEFAULT_ID;
      players = {}; playerOrder = [];
      const p = createPlayerState(LOCAL_DEFAULT_ID, myNick, char, WORLD_W / 2, WORLD_H / 2 + 120);
      players[LOCAL_DEFAULT_ID] = p; playerOrder.push(LOCAL_DEFAULT_ID);
    } else {
      players = {}; playerOrder = [];
      net.lobbyMembers.forEach((m, idx) => {
        const ch = getCharById(m.charId);
        const ang = (Math.PI * 2 * idx) / Math.max(1, net.lobbyMembers.length) + Math.PI / 2;
        const p = createPlayerState(m.id, m.name, ch, WORLD_W / 2 + Math.cos(ang) * 110, WORLD_H / 2 + Math.sin(ang) * 110);
        players[m.id] = p; playerOrder.push(m.id);
      });
      netBroadcast({ t: 'start', diffId: selectedDiff.id, wave: 1, members: net.lobbyMembers });
    }
    base = { x: WORLD_W / 2, y: WORLD_H / 2, r: 44, hp: 500, maxHp: 500, turrets: 0, turretTimer: 0, steamTimer: 0 };
    wave = 1; endlessPassed = false;
    overpressTriggeredInWave = false;
    activeMutations = { deathBullets: false, haste: false, blind: false, deathBlast: false };
    resetFieldEffects();
    ['multi-overlay', 'lobby-overlay', 'start-overlay', 'gameover-overlay', 'victory-overlay', 'pause-overlay'].forEach(id => document.getElementById(id).classList.add('hidden'));
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('action-bar').classList.remove('hidden');
    document.getElementById('hud-mp-room').style.display = isMulti ? 'flex' : 'none';
    updateSkillLabels(); renderArtifactsBar(); updateHUD();
    // 모든 플레이어에게 개인 시작 아티팩트 3택 오픈
    playerOrder.forEach(pid => {
      const p = players[pid];
      p.artPending = true; p.artRerollUsed = false; p.artChoicePool = [...ARTIFACTS]; p.artLastShownIds = []; p.artChoiceFromShop = false;
      if (pid === myId) openArtChoice(p, ARTIFACTS, true, false);
      else {
        const conn = Object.values(net.conns).find(c => net.connToPid[c.peer] === pid);
        if (conn && conn.open) conn.send({ t: 'ui_art', isStart: true, fromShop: false, poolIds: ARTIFACTS.map(a => a.id) });
      }
    });
    if (isMulti) sendHostSnapshot(true);
  }

  function startWave(doubleWave = false) {
    if (!isHost) return;
    playerOrder.forEach(pid => {
      const p = players[pid];
      if (!p) return;
      if (p.tempMaxHp > 0) {
        p.maxHp = Math.max(p.char.hp, p.maxHp - p.tempMaxHp);
        p.hp = Math.min(p.hp, p.maxHp);
        p.tempMaxHp = 0;
      }
      if (p.dead) { p.dead = false; p.hp = Math.round(p.maxHp * 0.65); p.x = WORLD_W / 2; p.y = WORLD_H / 2 + 110; }
      p.ready = false; p.wantDoubleWave = false; p.artPending = false;
      p.blindTimer = 0;
    });
    state = 'play';
    document.getElementById('shop-overlay').classList.add('hidden');
    document.getElementById('art-choice-overlay').classList.add('hidden');
    waveRewardMul = doubleWave ? 1.3 : 1.0;
    goldenSpawnedInWave = false;
    overpressTriggeredInWave = false;
    activeMutations = {
      deathBullets: wave >= 4,
      haste: wave >= 5,
      blind: wave >= 7,
      deathBlast: wave >= 8
    };
const teamScale = isMulti ? (1 + (playerOrder.length - 1) * 0.55) : 1;
    const baseCount = wave <= 5 ? (5 + wave * 3) : (12 + wave * 6);
    spawnQueue = Math.round(baseCount * (selectedDiff.spawnMul || 1) * (doubleWave ? 1.75 : 1) * teamScale);
    spawnTimer = wave <= 5 ? 0.35 : 0.25;
    if (wave % 3 === 0 || wave % 10 === 0) spawnBoss();
    const mutTags = [];
    if (activeMutations.deathBullets) mutTags.push('탄막유언');
    if (activeMutations.haste) mutTags.push('광속질주');
    if (activeMutations.blind) mutTags.push('시야교란');
    if (activeMutations.deathBlast) mutTags.push('잔류폭발');
    addText(WORLD_W / 2, WORLD_H / 2 - 90, `WAVE ${wave} 시작!${mutTags.length ? ' [' + mutTags.join('·') + ']' : ''}`, '#fde047', 24);
    if (isMulti) { netBroadcast({ t: 'ui_wave', wave }); sendHostSnapshot(true); }
    updateHUD();
  }

function spawnEnemy(customPos = null, forceType = null) {
    // 논리 월드 중심(거점) 기준 반경 스폰으로 기기 화면 비율 공정성 유지
    let x = 0, y = 0;
    if (customPos) {
      x = customPos.x; y = customPos.y;
    } else {
      const sa = Math.random() * Math.PI * 2;
      const rx = WORLD_W / 2 + 38, ry = WORLD_H / 2 + 38;
      const cos = Math.cos(sa), sin = Math.sin(sa);
      const t = Math.min(Math.abs(cos) > 1e-4 ? Math.abs(rx / cos) : 1e9, Math.abs(sin) > 1e-4 ? Math.abs(ry / sin) : 1e9);
      x = WORLD_W / 2 + cos * t;
      y = WORLD_H / 2 + sin * t;
    }
    const roll = Math.random();
    let isGolden = false;
    if (!forceType && !goldenSpawnedInWave) {
      goldenSpawnedInWave = true;
      isGolden = wave >= 2 && Math.random() < 0.15;
    }
    const isBaseRusher = forceType === 'rusher' || (!forceType && !isGolden && wave >= 3 && roll >= 0.74 && roll < 0.85);
    const isRanged = !forceType && !isGolden && !isBaseRusher && roll < 0.26 && wave >= 2;
    const isElite = forceType === 'elite' || (!forceType && !isGolden && !isBaseRusher && !isRanged && roll < 0.38 && wave >= 3);
    const isFast = !forceType && !isGolden && !isBaseRusher && !isRanged && !isElite && roll < 0.58;
    const isTank = !forceType && !isGolden && !isBaseRusher && !isRanged && !isElite && !isFast && roll < 0.74 && wave >= 2;
    const hpMul = isGolden ? 5.0 : isElite ? 2.8 : isTank ? 2.3 : isBaseRusher ? 1.35 : isRanged ? 0.9 : isFast ? 0.72 : 1.0;
    // 초반 5웨이브까지 난이도 완화 보정 (6웨이브부터 1.0x 정상 적용)
    const earlyHpScale = wave <= 5 ? (0.52 + wave * 0.08) : 1.0;
    const earlyDmgScale = wave <= 5 ? (0.52 + wave * 0.08) : 1.0;
    const earlySpdScale = wave <= 5 ? (0.82 + wave * 0.03) : 1.0;
    const waveScale = Math.pow(1.07, Math.max(0, wave - 1));
    const extraPlayers = isMulti ? Math.max(0, playerOrder.length - 1) : 0;
    const teamHpMul = 1 + extraPlayers * 0.50;
    const teamDmgMul = 1 + extraPlayers * 0.15;
    const teamSpdMul = 1 + extraPlayers * 0.05;
    const hp = Math.round((30 + wave * 22) * waveScale * hpMul * selectedDiff.hpMul * earlyHpScale * teamHpMul);
    const baseSpd = isGolden ? 240 : isBaseRusher ? 136 : isFast ? 154 : isTank ? 72 : isElite ? 96 : 104;
    enemies.push({
      id: enemyIdSeq++, x, y, entered: !!customPos,
      r: isGolden ? 20 : isElite ? 23 : isTank ? 22 : isBaseRusher ? 17 : isRanged ? 16 : isFast ? 13 : 16,
      hp, maxHp: hp,
      speed: (baseSpd + Math.min(110, wave * 3.8)) * earlySpdScale * teamSpdMul * (activeMutations.haste ? 1.2 : 1.0),
      dmg: Math.round((9 + wave * 2.1) * (isGolden ? 0.5 : isElite ? 1.5 : isBaseRusher ? 1.35 : 1) * selectedDiff.dmgMul * earlyDmgScale * teamDmgMul),
      color: isGolden ? '#facc15' : isElite ? '#7e22ce' : isBaseRusher ? '#dc2626' : isRanged ? '#0284c7' : isTank ? '#92400e' : isFast ? '#f59e0b' : '#b45309',
      emoji: isGolden ? '✨' : isElite ? '😈' : isBaseRusher ? '🏠' : isRanged ? '🍵' : isTank ? '👵' : isFast ? '💨' : '☕',
      slow: 0, slowAmt: 0.45, atkSpdSlow: 0, atkDown: 0, atkDownAmt: 0.3, vuln: 0, vulnAmt: 0.25,
      stun: 0, burn: 0, burnTick: 0, burnDmg: 0, bleed: 0, bleedTick: 0, bleedDmg: 0,
      poison: 0, poisonTick: 0, poisonDmg: 0, shock: 0, shockTick: 0, shockDmg: 0,
      coldStacks: 0, roasterStacks: 0, markedBae: 0, qrScanned: false,
      exposureJegal: 0, exposureHwang: 0, orbitalHits: 0,
      ranged: isRanged, shootCd: isRanged ? rand(1.8, 2.5) : 0, telegraph: 0, aimAng: 0,
      elite: isElite, boss: false, golden: isGolden, baseRusher: isBaseRusher,
      fleeTimer: isGolden ? 10.0 : 0, fleeing: false,
      bean: isGolden ? (280 + wave * 55) : isElite ? 14 : isBaseRusher ? 9 : isTank ? 8 : isRanged ? 6 : 4,
      hitFlash: 0, dead: false
    });
    if (isGolden) addText(x, y - 24, '✨ 황금 루왁할매 출현! (10초 후 도주)', '#fde047', 16);
  }

  /* 보스 3종(왕루왁할매 · 다크로스트 거대할매 · 아포가토 빙결할매) */
  function spawnBoss() {
    const idx = wave % 10 === 0 ? 0 : ((Math.floor(wave / 3) - 1) % BOSS_TYPES.length);
    const bt = BOSS_TYPES[clamp(idx, 0, BOSS_TYPES.length - 1)];
    const earlyBossScale = wave <= 3 ? 0.8 : 1.0;
    const teamHpMul = isMulti ? (1 + (playerOrder.length - 1) * 0.40) : 1.0;
    const hp = Math.round((700 + wave * 340) * bt.hpMul * selectedDiff.hpMul * earlyBossScale * teamHpMul);
    enemies.push({
      id: enemyIdSeq++, x: WORLD_W / 2, y: -50, entered: false, r: 42, hp, maxHp: hp,
      speed: bt.speed + Math.min(30, wave), dmg: Math.round((24 + wave * 2.5) * selectedDiff.dmgMul * earlyBossScale),
      color: bt.color, emoji: bt.emoji,
      slow: 0, slowAmt: 0.4, atkSpdSlow: 0, atkDown: 0, atkDownAmt: 0.25, vuln: 0, vulnAmt: 0.25,
      stun: 0, burn: 0, burnTick: 0, burnDmg: 0, bleed: 0, bleedTick: 0, bleedDmg: 0,
      poison: 0, poisonTick: 0, poisonDmg: 0, shock: 0, shockTick: 0, shockDmg: 0,
      coldStacks: 0, roasterStacks: 0, markedBae: 0, qrScanned: false,
      exposureJegal: 0, exposureHwang: 0, orbitalHits: 0,
      ranged: true, shootCd: 2.0, patternTimer: 4.5, patternIdx: 0, telegraph: 0, aimAng: 0,
      elite: false, boss: true, bossType: bt.id,
      name: `WAVE ${wave} ${bt.name}`, bean: 45 + wave * 8, hitFlash: 0, dead: false
    });
    addText(WORLD_W / 2, 120, `${bt.emoji} ${bt.name} 강림!`, bt.ring, 24);
  }

  function nearestEnemy(x, y, excludeSet = null) {
    let best = null, bd = Infinity;
    for (const e of enemies) {
      if (e.dead || e.hp <= 0) continue;
      if (excludeSet && excludeSet.has(e.id)) continue;
      const d = dist(x, y, e.x, e.y);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  function weakestEnemy() {
    let best = null, minHp = Infinity;
    for (const e of enemies) {
      if (e.dead || e.hp <= 0) continue;
      if (e.hp < minHp) { minHp = e.hp; best = e; }
    }
    return best;
  }
  function strongestEnemy() {
    let best = null, score = -1;
    for (const e of enemies) {
      if (e.dead || e.hp <= 0) continue;
      const s = e.hp + (e.boss ? 1e7 : 0) + (e.elite ? 1e5 : 0);
      if (s > score) { score = s; best = e; }
    }
    return best;
  }
  function nearestAlivePlayer(x, y) {
    let best = null, bd = Infinity;
    for (const id of playerOrder) {
      const p = players[id];
      if (!p || p.dead) continue;
      const d = dist(x, y, p.x, p.y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  function getAimAngle(p = getMe()) {
    if (!p) return 0;
    if (isMulti && p.id !== myId) {
      if (p.input.autoAim) {
        const t = nearestEnemy(p.x, p.y);
        if (t) return Math.atan2(t.y - p.y, t.x - p.x);
      }
      return p.input.aimAng;
    }
    if (autoAim) {
      const t = nearestEnemy(p.x, p.y);
      if (t) return Math.atan2(t.y - p.y, t.x - p.x);
    }
    return Math.atan2(mouse.y - p.y, mouse.x - p.x);
  }

  function healPlayer(p, amount, triggerTrait = true) {
    if (!p || p.dead || amount <= 0) return;
    const prev = p.hp;
    p.hp = Math.min(p.maxHp, p.hp + amount);
    const healed = Math.max(amount, p.hp - prev);
    if (triggerTrait && p.char.id === 'jegal' && p.traitOwned && enemies.length > 0) {
      const alive = enemies.filter(e => !e.dead && e.hp > 0);
      if (alive.length > 0) {
        const target = alive[Math.floor(Math.random() * alive.length)];
        damageEnemy(target, Math.max(1, Math.round(healed)), false, { noLifesteal: true, color: '#fde047', ownerId: p.id });
        if (p.jegalTraitVisualTick <= 0) {
          p.jegalTraitVisualTick = 0.2;
          chainLines.push({ x1: p.x, y1: p.y, x2: target.x, y2: target.y, color: '#fde047', life: 0.2, maxLife: 0.2, type: 'bolt', ownerId: p.id });
          if (isMulti && isHost) netQueueFx({ k: 'chain', x1: Math.round(p.x), y1: Math.round(p.y), x2: Math.round(target.x), y2: Math.round(target.y), c: '#fde047', ty: 'bolt', o: p.id });
        }
      }
    }
  }

  function killEnemy(e, killerP = null, opts = {}) {
    if (e.dead) return;
    e.dead = true; e.hp = 0;
    const kp = killerP || getMe();
    let beanDrop = e.bean;
    if (kp && kp.weapon && kp.weapon.id === 'bean_scythe') beanDrop += 1;
    if (e.qrScanned && kp && kp.char.id === 'moon' && kp.traitOwned) beanDrop *= 1.7;
    if (opts.doubleBean) beanDrop *= 2;
    if (kp && kp.char.id === 'jegal' && kp.transcended && kp.luwakStormTimer > 0) beanDrop += 3;
    if (kp && kp.weapon && kp.weapon.id === 'yc_whip' && isWeaponEvolved(kp.weapon, kp) && kp.feverTimer > 0) beanDrop += 4;

    if (kp) {
      const finalBean = Math.max(1, Math.round(beanDrop * getBeanMul(kp)));
      kp.beans += finalBean;
      if (isMulti) {
        // 협동 시 아군에게도 소량 분배(40%)해 파밍 편차 방지
        playerOrder.forEach(pid => {
          if (pid === kp.id) return;
          const ally = players[pid];
          if (ally) ally.beans += Math.max(1, Math.round(beanDrop * 0.4 * getBeanMul(ally)));
        });
      }
      kp.combo++; kp.comboTimer = 3.2;
      if (kp.feverTimer <= 0) {
        kp.feverCombo++;
        if (kp.feverCombo >= FEVER_COMBO_REQ) {
          kp.feverCombo = 0;
          kp.feverTimer = FEVER_DURATION;
          if (kp.id === myId) triggerScreenFlash('#fde047', 0.26);
          addShockwave(kp.x, kp.y, 180, '#facc15', 0.45, 14, kp.id);
          addText(kp.x, kp.y - 42, '⚡ FEVER TIME 발동! (공속+35% · 원두+50%)', '#fef08a', 20, kp.id);
          emitSfx('buy', kp.id);
        }
      }
      if (hasArt('harvest_yc', kp)) healPlayer(kp, Math.max(2, Math.round(kp.maxHp * 0.025)), true);
      if (hasKimiPart('ers_unit', kp) && kp.ultCd > 0) kp.ultCd = Math.max(0, kp.ultCd - 0.25);
      if (kp.char.id === 'robo' && kp.traitOwned) {
        const cds = [];
        if (kp.s1Cd > 0) cds.push('s1Cd');
        if (kp.s2Cd > 0) cds.push('s2Cd');
        if (kp.ultCd > 0) cds.push('ultCd');
        if (cds.length > 0) { const pick = cds[Math.floor(Math.random() * cds.length)]; kp[pick] = Math.max(0, kp[pick] - 0.35); }
      }
    }

    // 웨이브 돌연변이 4+: 탄막 유언 (보스/황금 제외, 거점 안전거리 밖에서만)
    if (activeMutations.deathBullets && !e.boss && !e.golden && dist(e.x, e.y, base.x, base.y) > 95) {
      const dDmg = Math.round(e.dmg * 0.45);
      for (let k = 0; k < 4; k++) {
        const a = (Math.PI / 2) * k + Math.PI / 4;
        eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 145, vy: Math.sin(a) * 145, r: 5.5, dmg: dDmg, baseDmg: Math.round(dDmg * 0.6), traveled: 0, maxDist: 1800, color: '#fb923c', blind: activeMutations.blind });
      }
    }
    // 웨이브 돌연변이 8+: 잔류 폭발 예고 장판
    if (activeMutations.deathBlast && !e.boss && !e.golden && (e.elite || Math.random() < 0.32)) {
      hazardZones.push({ x: e.x, y: e.y, r: 64, delay: 0.9, maxDelay: 0.9, dmg: Math.round(e.dmg * 0.72), color: '#ef4444', kind: 'death', blind: activeMutations.blind });
    }

    addBurst(e.x, e.y, e.boss ? '#fde047' : '#fb923c', e.boss ? 30 : 8, e.boss ? 260 : 140, kp ? kp.id : null);
    emitSfx('coin', kp ? kp.id : null);
  }

  function damageEnemy(e, rawDmg, crit = false, opts = {}) {
    if (!e || e.dead || e.hp <= 0) return;
    const owner = opts.ownerId ? getPlayer(opts.ownerId) : getMe();
    let dmg = rawDmg;
    if (e.markedBae > 0 && owner && owner.char.id === 'bae' && owner.traitOwned) dmg *= 2.0;
    if (e.vuln > 0) dmg *= (1 + e.vulnAmt);
    if (e.exposureJegal > 0) dmg *= (1 + Math.min(1.5, e.exposureJegal * 0.25));
    if (e.exposureHwang > 0) dmg *= (1 + Math.min(1.6, e.exposureHwang * 0.22));
    if ((e.boss || e.elite) && opts.bossMul) dmg *= opts.bossMul;
    if (e.stun > 0 && opts.bonusStun) dmg *= 1.5;
    dmg = Math.max(1, Math.round(dmg));
    e.hp -= dmg; e.hitFlash = 0.085;
    if (opts.slow) { e.slow = Math.max(e.slow, opts.slow); if (opts.slowAmt) e.slowAmt = Math.max(e.slowAmt, opts.slowAmt); }
    if (opts.fromSkill && owner && hasKimiPart('brake_duct', owner)) { e.slow = Math.max(e.slow, 2.0); e.slowAmt = Math.max(e.slowAmt, 0.35); }
    if (opts.atkSpdSlow) e.atkSpdSlow = Math.max(e.atkSpdSlow, opts.atkSpdSlow);
    if (opts.atkDown) { e.atkDown = Math.max(e.atkDown, opts.atkDown); if (opts.atkDownAmt) e.atkDownAmt = Math.max(e.atkDownAmt, opts.atkDownAmt); }
    if (opts.vuln) { e.vuln = Math.max(e.vuln, opts.vuln); if (opts.vulnAmt) e.vulnAmt = Math.max(e.vulnAmt, opts.vulnAmt); }
    if (opts.stun) e.stun = Math.max(e.stun, opts.stun);
    if (opts.burn) { e.burn = Math.max(e.burn, opts.burn); e.burnDmg = Math.max(e.burnDmg, Math.max(4, Math.round(dmg * 0.22))); e.burnOwner = owner ? owner.id : null; }
    if (opts.bleed) { e.bleed = Math.max(e.bleed, opts.bleed); e.bleedDmg = Math.max(e.bleedDmg, Math.max(4, Math.round(dmg * 0.2))); e.bleedOwner = owner ? owner.id : null; }
    if (opts.poison) { e.poison = Math.max(e.poison, opts.poison); e.poisonDmg = Math.max(e.poisonDmg, opts.poisonDmg || Math.max(5, Math.round(dmg * 0.25))); e.poisonOwner = owner ? owner.id : null; }
    if (opts.shock) { e.shock = Math.max(e.shock, opts.shock); e.shockDmg = Math.max(e.shockDmg, opts.shockDmg || Math.round(dmg * 0.35)); e.shockOwner = owner ? owner.id : null; }
    if (opts.markedBae) e.markedBae = Math.max(e.markedBae, 3.0);
    if (opts.qrScan) e.qrScanned = true;
    if (opts.fromSkill && owner && owner.char.id === 'suhee' && owner.traitOwned) {
      e.poison = Math.max(e.poison, 3.5);
      e.poisonDmg = Math.max(e.poisonDmg, Math.round(getEffectiveCritDmg(owner) * 6 + e.maxHp * (e.boss ? 0.012 : 0.045)));
      e.poisonOwner = owner.id;
    }
    if (!opts.noLifesteal && owner) {
      const ls = getEffectiveLifesteal(owner);
      if (ls > 0) healPlayer(owner, Math.max(1, Math.round(dmg * ls)), false);
    }
    addText(e.x + rand(-14, 14), e.y - e.r - rand(4, 18), crit ? `${dmg}!` : `${dmg}`, opts.color || (crit ? '#fde047' : '#f8fafc'), crit ? 16 : 12, owner ? owner.id : null, true);
    if (e.hp <= 0) killEnemy(e, owner, opts);
  }

  function hurtPlayer(p, rawDmg, opts = {}) {
    if (!p || p.dead || p.invul > 0 || state !== 'play') return;
    if (p.dashMove && (p.dashMove.type === 'bae_truck' || p.dashMove.type === 'kimi_drs' || p.dashMove.type === 'an_jump')) return;
    if (p.overdriveTimer > 0 && p.transcended) return;
    const dmg = Math.max(1, Math.round(rawDmg * (1 - getEffectiveDefense(p))));
    p.hp -= dmg;
    p.invul = 0.45 + (hasKimiPart('halo_guard', p) ? 0.35 : 0);

    // 시야 교란 디버프는 피격된 해당 플레이어 개인 화면에만 적용!
    if (opts.blind) p.blindTimer = Math.max(p.blindTimer, 2.6);

    // 피격 시 개인 콤보 초기화 & 피버 해제
    if (p.combo > 0 || p.feverTimer > 0) {
      const hadFever = p.feverTimer > 0;
      p.combo = 0; p.comboTimer = 0; p.feverTimer = 0; p.feverCombo = 0;
      if (hadFever) addText(p.x, p.y - 46, '💔 피격! 피버 종료 & 콤보 초기화', '#f87171', 16, p.id);
    }
    if (p.id === myId) { triggerScreenShake(5, 0.14); triggerScreenFlash('#ef4444', 0.18); }
    addText(p.x, p.y - 26, `-${dmg}`, '#f87171', 16, p.id);
    emitSfx('hit', p.id);
    if (hasArt('stomp_yc', p)) {
      addShockwave(p.x, p.y, 165, '#fbbf24', 0.35, 10, p.id);
      const { dmg: sd } = calcDamage(p, 1.8);
      enemies.forEach(e => {
        if (!e.dead && dist(p.x, p.y, e.x, e.y) <= 165 + e.r) {
          pushEnemy(e, Math.atan2(e.y - p.y, e.x - p.x), 85);
          damageEnemy(e, sd, false, { stun: 0.4, ownerId: p.id });
        }
      });
    }
    if (p.hp <= 0) {
      p.hp = 0;
      if (!isMulti) {
        gameOver('체력 소진!');
      } else {
        p.dead = true; p.reviveTimer = 5.0;
        addText(p.x, p.y - 38, `💀 ${p.name} 쓰러짐! (5초 후 부활)`, '#f87171', 17, p.id);
        if (playerOrder.every(id => !players[id] || players[id].dead)) gameOver('전원 쓰러짐!');
      }
    }
  }

  function hurtBase(rawDmg) {
    if (!base || state !== 'play') return;
    const anyStone = playerOrder.some(id => hasArt('kidney_stone', players[id]));
    const dmg = Math.max(1, Math.round(rawDmg * (anyStone ? 0.65 : 1.0)));
    base.hp -= dmg;
    addText(base.x + rand(-18, 18), base.y - 44, `-${dmg}`, '#60a5fa', 15);
    const anyOverpress = playerOrder.some(id => hasArt('overpress_luwak', players[id]));
    if (anyOverpress && !overpressTriggeredInWave && base.hp > 0 && base.hp / base.maxHp < 0.2) {
      overpressTriggeredInWave = true;
      const er = Math.max(WORLD_W, WORLD_H) * 0.85;
      emitSfx('boom'); triggerScreenShake(12, 0.35); triggerScreenFlash('#f97316', 0.28);
      addShockwave(base.x, base.y, er, '#f97316', 0.55, 18);
      addBurst(base.x, base.y, '#fbbf24', 36, 300);
      addText(base.x, base.y - 68, '💥 과압 루왁 대폭발!', '#fde047', 22);
      const refP = getMe();
      const { dmg: bd } = calcDamage(refP, 5.0);
      enemies.forEach(e => {
        if (!e.dead) {
          pushEnemy(e, Math.atan2(e.y - base.y, e.x - base.x), e.boss ? 160 : 280);
          damageEnemy(e, bd, true, { stun: 0.8, color: '#fb923c', ownerId: refP ? refP.id : null });
        }
      });
    }
    if (base.hp <= 0) { base.hp = 0; gameOver('거점 함락!'); }
  }

  /* 탄환 발사 & 무기 공격 로직 (ownerId 분리) */
  function pickChaosAttrs(count) {
    const pool = [...CHAOS_ATTRS]; const res = [];
    for (let i = 0; i < count && pool.length > 0; i++) res.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return res;
  }

  function spawnPlayerBullet(p, ang, spd, dmg, crit, w, extra = {}) {
    if (!p) return;
    const evo = w ? isWeaponEvolved(w, p) : false;
    let color = (extra.color || (w && w.color) || '#fbbf24');
    let chaosAttrs = extra.chaosAttrs || null;
    if (!chaosAttrs && p.chaosTimer > 0 && p.char.id === 'yucheon') {
      chaosAttrs = pickChaosAttrs(p.transcended ? 7 : (p.awUlt ? 3 : 1));
      color = CHAOS_META[chaosAttrs[0]].color;
    }
    const homing = extra.homing || (w && w.homing ? (evo ? 0.14 : w.homing) : 0) || (hasArt('cheon_gpt', p) ? 0.055 : 0) || (chaosAttrs && chaosAttrs.includes('homing') ? 0.08 : 0);
    const splash = extra.splash || (w && w.splash ? (evo ? w.splash * 1.6 : w.splash) : 0);
    const pierce = (extra.pierce !== undefined ? extra.pierce : (w && w.pierce ? w.pierce : 0));
    const slow = extra.slow || (w && w.slow ? w.slow : 0) || (hasArt('ice_maker', p) ? 1.2 : 0) || (chaosAttrs && chaosAttrs.includes('freeze') ? 1.6 : 0);
    const burn = extra.burn || (w && w.burn ? w.burn : 0) || (hasArt('napalm', p) ? 2.8 : 0) || (chaosAttrs && chaosAttrs.includes('burn') ? 2.8 : 0);
    const sizeMul = hasArt('temu_handmill', p) ? 1.35 : 1.0;
    const baseR = extra.r || (splash > 0 ? 7.5 : 5.2);
    const bx = extra.x !== undefined ? extra.x : p.x + Math.cos(ang) * 18;
    const by = extra.y !== undefined ? extra.y : p.y + Math.sin(ang) * 18;
    const life = extra.life !== undefined ? extra.life : null;
    bullets.push({
      ownerId: p.id,
      x: bx, y: by,
      vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      r: baseR * sizeMul, sizeMul,
      dmg, crit, pierce, homing, splash, slow, burn,
      stun: extra.stun || 0, knockback: extra.knockback || 0, bounces: extra.bounces || 0,
      roasterEvo: !!(w && w.id === 'yc_roaster' && evo),
      iceEvo: !!(w && w.id === 'coldbrew_cooler' && evo),
      flame: !!extra.flame, flameStartR: extra.flameStartR || baseR * sizeMul,
      boomerang: !!extra.boomerang, returnPhase: false, boomTime: 0, boomEvo: !!extra.boomEvo,
      baby: !!extra.baby, babyTick: 0.25, babyEvo: !!extra.babyEvo,
      kidneyEvo: !!extra.kidneyEvo,
      poop: !!extra.poop, poopAw2: !!extra.poopAw2, poopTr: !!extra.poopTr,
      spawnPuddle: !!extra.spawnPuddle, puddleR: extra.puddleR || 75, puddleDmg: extra.puddleDmg || 12,
      puddleDur: extra.puddleDur || 4.5, puddleExposure: extra.puddleExposure,
      bossMul: extra.bossMul || 1, fromSkill: !!extra.fromSkill, doubleBean: !!extra.doubleBean,
      chaosAttrs, color, emoji: extra.emoji || null,
      life, maxLife: life, hitIds: new Set()
    });
    // 경량 발사 이벤트 전송 (프레임별 좌표 브로드캐스트 방지)
    if (isHost && isMulti) {
      netQueueFx({
        k: 'bullet', o: p.id, x: Math.round(bx), y: Math.round(by), a: +ang.toFixed(2),
        sp: Math.round(spd), r: +(baseR * sizeMul).toFixed(1), sm: sizeMul, c: color,
        em: extra.emoji || '', fl: extra.flame ? 1 : 0, re: (w && w.id === 'yc_roaster' && evo) ? 1 : 0,
        bm: extra.boomerang ? 1 : 0, hm: +homing.toFixed(2), l: life !== null ? +life.toFixed(2) : 1.5
      });
    }
  }

  function fireChainLightning(p, sx, sy, ang, baseDmg, crit, jumps = 3, color = '#7dd3fc') {
    const startT = nearestEnemy(sx + Math.cos(ang) * 60, sy + Math.sin(ang) * 60) || nearestEnemy(sx, sy);
    if (!startT) return;
    let curX = sx, curY = sy, cur = startT;
    const hitSet = new Set();
    for (let j = 0; j < jumps && cur; j++) {
      hitSet.add(cur.id);
      chainLines.push({ x1: curX, y1: curY, x2: cur.x, y2: cur.y, color, life: 0.2, maxLife: 0.2, type: 'bolt', ownerId: p.id });
      if (isHost && isMulti) netQueueFx({ k: 'chain', x1: Math.round(curX), y1: Math.round(curY), x2: Math.round(cur.x), y2: Math.round(cur.y), c: color, ty: 'bolt', o: p.id });
      damageEnemy(cur, Math.round(baseDmg * Math.pow(0.86, j)), crit, { shock: 1.0, ownerId: p.id });
      curX = cur.x; curY = cur.y;
      cur = nearestEnemy(curX, curY, hitSet);
      if (cur && dist(curX, curY, cur.x, cur.y) > 220) cur = null;
    }
  }

  function explodeLuwakCapsule(c) {
    emitSfx('boom', c.ownerId);
    addShockwave(c.x, c.y, c.r, c.evo ? '#e879f9' : '#f97316', 0.34, 9, c.ownerId);
    addBurst(c.x, c.y, c.evo ? '#f472b6' : '#fb923c', 16, 180, c.ownerId);
    enemies.forEach(e => {
      if (!e.dead && dist(c.x, c.y, e.x, e.y) <= c.r + e.r) {
        damageEnemy(e, c.dmg, false, { stun: 0.25, color: '#fb923c', ownerId: c.ownerId });
      }
    });
    if (c.evo && !c.mini) {
      for (let k = 0; k < 4; k++) {
        const a = (Math.PI * 2 * k) / 4 + rand(-0.25, 0.25);
        const mx = clamp(c.x + Math.cos(a) * 72, 24, WORLD_W - 24);
        const my = clamp(c.y + Math.sin(a) * 72, 24, WORLD_H - 24);
        capsules.push({ x: mx, y: my, r: c.r * 0.72, dmg: Math.round(c.dmg * 0.68), life: 0.48, arm: 0.36, evo: false, mini: true, ownerId: c.ownerId });
      }
    }
  }

  function emitSlash(p, ang, arc, range, color) {
    slashes.push({ x: p.x, y: p.y, ang, arc, r: range, life: 0.17, maxLife: 0.17, color, ownerId: p.id });
    if (isHost && isMulti) netQueueFx({ k: 'slash', x: Math.round(p.x), y: Math.round(p.y), a: +ang.toFixed(2), arc: +arc.toFixed(2), r: Math.round(range), c: color, o: p.id });
  }
  function emitPole(p, ang, len, w, life, color) {
    poles.push({ x: p.x, y: p.y, ang, len, w, life, maxLife: life, color, ownerId: p.id });
    if (isHost && isMulti) netQueueFx({ k: 'pole', x: Math.round(p.x), y: Math.round(p.y), a: +ang.toFixed(2), len: Math.round(len), w: Math.round(w), l: life, c: color, o: p.id });
  }
  function emitBeam(p, segs, w, life, color, type = 'laser') {
    beams.push({ segs, w, life, maxLife: life, color, type, ownerId: p.id });
    if (isHost && isMulti) netQueueFx({ k: 'beam', segs: segs.map(s => ({ x1: Math.round(s.x1), y1: Math.round(s.y1), x2: Math.round(s.x2), y2: Math.round(s.y2) })), w: Math.round(w), l: life, c: color, ty: type, o: p.id });
  }

  function fireWeapon(p = getMe()) {
    if (!p || p.dead || p.char.noWeapon) return;
    const w = getActiveWeapon(p);
    if (!w || w.satellite) return;
    const evo = isWeaponEvolved(w, p);
    const ang = getAimAngle(p);
    p.facingAng = ang;

    const isYucheonRapid = p.char.id === 'yucheon' && (p.rapidTimer > 0 || p.rapidInfinite);
    const spreadBonus = isYucheonRapid ? 0.28 : 0;
    const isYucheonAw1 = isYucheonRapid && p.aw1;
    p.weaponSwingCount++;
    const { dmg, crit } = calcDamage(p, w.dmgMul || 1);

    if (isYucheonAw1) {
      const { dmg: spDmg, crit: spCrit } = calcDamage(p, 1.35);
      spawnPlayerBullet(p, ang + rand(-0.14, 0.14), 760, spDmg, spCrit, null, {
        emoji: '✨', color: '#f472b6', pierce: 2, homing: 0.09, splash: 42, r: 8, fromSkill: true
      });
    }
    if (hasArt('big_bean_pack', p) && p.weaponSwingCount % 9 === 0) {
      const { dmg: bd, crit: bc } = calcDamage(p, 1.8);
      spawnPlayerBullet(p, ang, 660, bd, bc, null, { emoji: '🫘', color: '#b45309', pierce: 2, r: 9 });
    }
    if (w.boomerang) {
      const cnt = evo ? 3 : 1;
      emitSfx('melee', p.id);
      for (let i = 0; i < cnt; i++) {
        const a = ang + (i - (cnt - 1) / 2) * 0.28;
        spawnPlayerBullet(p, a, w.speed || 560, dmg, crit, w, {
          emoji: evo ? '🫖' : '🪃', pierce: 99, r: 12, boomerang: true, boomEvo: evo,
          color: evo ? '#e879f9' : '#f59e0b'
        });
      }
      if (hasArt('twin_bar', p)) {
        spawnPlayerBullet(p, ang + Math.PI, w.speed || 560, Math.round(dmg * 0.85), crit, w, {
          emoji: evo ? '🫖' : '🪃', pierce: 99, r: 12, boomerang: true, boomEvo: evo, color: '#38bdf8'
        });
      }
      return;
    }
    if (w.capsule) {
      const t = nearestEnemy(p.x, p.y);
      const d = t ? Math.min(200, dist(p.x, p.y, t.x, t.y)) : 140;
      const tx = clamp(p.x + Math.cos(ang) * d, 30, WORLD_W - 30);
      const ty = clamp(p.y + Math.sin(ang) * d, 30, WORLD_H - 30);
      const capR = hasArt('temu_handmill', p) ? 112 : 88;
      capsules.push({ x: tx, y: ty, r: capR, dmg, life: 12, arm: 0.16, evo, mini: false, ownerId: p.id });
      if (hasArt('twin_bar', p)) {
        const bx = clamp(p.x + Math.cos(ang + Math.PI) * d, 30, WORLD_W - 30);
        const by = clamp(p.y + Math.sin(ang + Math.PI) * d, 30, WORLD_H - 30);
        capsules.push({ x: bx, y: by, r: capR, dmg: Math.round(dmg * 0.85), life: 12, arm: 0.16, evo, mini: false, ownerId: p.id });
      }
      if (capsules.length > 16) capsules.splice(0, capsules.length - 16);
      emitSfx('shoot', p.id);
      return;
    }
    if (p.char.id === 'duo' && w.id === 'base') {
      if (evo) {
        const range = 175 * getSkillRangeMult(p);
        emitPole(p, ang, range, 22, 0.2, '#fde047');
        enemies.forEach(e => {
          if (!e.dead && distToSeg(e.x, e.y, p.x, p.y, p.x + Math.cos(ang) * range, p.y + Math.sin(ang) * range) < e.r + 18) damageEnemy(e, Math.round(dmg * 1.4), crit, { stun: 0.35, ownerId: p.id });
        });
        spawnPlayerBullet(p, ang, 560, Math.round(dmg * 0.9), crit, null, { emoji: '🍸', color: '#34d399', slow: 1.5, burn: 1.5, r: 8 });
        emitSfx('melee', p.id);
      } else if (p.duoForm === 0) {
        const range = 135 * getSkillRangeMult(p);
        emitPole(p, ang, range, 16, 0.16, '#fbbf24');
        enemies.forEach(e => {
          if (!e.dead && distToSeg(e.x, e.y, p.x, p.y, p.x + Math.cos(ang) * range, p.y + Math.sin(ang) * range) < e.r + 16) damageEnemy(e, dmg, crit, { ownerId: p.id });
        });
        emitSfx('melee', p.id);
      } else {
        spawnPlayerBullet(p, ang, 560, dmg, crit, null, { emoji: '🍸', color: '#34d399', slow: 1.5, burn: 1.5, r: 8 });
        emitSfx('shoot', p.id);
      }
      return;
    }
    if (w.id === 'base' && evo) {
      if (p.char.id === 'yucheon') {
        emitSfx('shoot', p.id);
        for (let i = 0; i < 11; i++) spawnPlayerBullet(p, ang + (i - 5) * 0.08 + rand(-0.04, 0.04), 740, Math.round(dmg * 0.48), crit, w, { homing: 0.11, color: '#f472b6', emoji: i % 3 === 0 ? '💌' : null });
        return;
      }
      if (p.char.id === 'jegal') {
        emitSfx('shoot', p.id);
        spawnPlayerBullet(p, ang, 660, Math.round(dmg * 1.45), crit, w, { stun: 0.5, knockback: 95, r: 9, color: '#78350f', emoji: '☕' });
        return;
      }
      if (p.char.id === 'moon') {
        emitSfx('qr', p.id);
        for (let k = 0; k < 4; k++) spawnPlayerBullet(p, k * (Math.PI / 2) + ang, 640, Math.round(dmg * 1.1), crit, w, { homing: 0.1, pierce: 2, color: '#38bdf8', emoji: '📱' });
        return;
      }
      if (p.char.id === 'an') {
        emitSfx('shoot', p.id);
        const glyphs = ['✝', '💡', '★', '♪', '말씀'];
        spawnPlayerBullet(p, ang, 720, Math.round(dmg * 1.3), crit, w, { homing: 0.09, splash: 78, color: '#fef08a', emoji: glyphs[p.weaponSwingCount % glyphs.length], r: 10 });
        return;
      }
      if (p.char.id === 'suhee') {
        emitSfx('shotgun', p.id);
        addMuzzleFlash(p.x + Math.cos(ang) * 20, p.y + Math.sin(ang) * 20, ang, 38, '#f472b6', 0.7, p.id);
        if (p.id === myId) addCasing(p.x, p.y, ang);
        for (let i = 0; i < 20; i++) spawnPlayerBullet(p, ang + (i - 4) * 0.05 + rand(-0.02, 0.02), 780, Math.round(dmg * 0.60), crit, w, { homing: 0.08, pierce: 3, color: '#f472b6' });
        return;
      }
      if (p.char.id === 'robo') {
        emitSfx('shoot', p.id);
        spawnPlayerBullet(p, ang + rand(-0.08, 0.08), 820, dmg, crit, w, { color: '#38bdf8' });
        return;
      }
    }
    if (w.melee) {
      let range = w.range * (hasArt('long_arm', p) ? 1.35 : 1);
      let arc = w.arc, kb = w.knockback || 0, pullToPlayer = false, stunDur = w.stun || 0, bleed = !!w.bleed, boomOnHit = false, bonusStun = false;
      if (p.char.id === 'bae' && w.id === 'base' && evo) { arc = Math.PI * 2; range *= 1.25; pullToPlayer = true; }
      if (w.id === 'yc_bat' && evo) { arc = Math.PI * (135 / 180); stunDur = 0.75; }
      if (w.id === 'yc_spear' && evo) range *= 1.6;
      if (w.id === 'bean_scythe' && evo) arc = Math.PI;
      if (w.id === 'yc_tamper' && evo) { range *= 1.45; stunDur = 1.25; bonusStun = true; }
      if (w.id === 'yc_katana' && evo) { arc = Math.PI * (240 / 180); stunDur = 0.5; boomOnHit = true; }
      if (w.id === 'yc_whip' && evo) { arc = Math.PI * 0.5; boomOnHit = true; }
      const col = evo ? '#e879f9' : w.color;
      if (w.spear) emitPole(p, ang, range, 18, 0.16, col);
      else emitSlash(p, ang, arc, range, col);
      emitSfx('melee', p.id);
      enemies.forEach(e => {
        if (e.dead) return;
        const d = dist(p.x, p.y, e.x, e.y);
        if (d > range + e.r) return;
        const ea = Math.atan2(e.y - p.y, e.x - p.x);
        if (arc < Math.PI * 1.99 && Math.abs(angleDiff(ea, ang)) > arc / 2) return;
        if (kb > 0) pushEnemy(e, ea, kb);
        if (pullToPlayer) { const pa = Math.atan2(p.y - e.y, p.x - e.x); e.x += Math.cos(pa) * Math.min(35, d * 0.35); e.y += Math.sin(pa) * Math.min(35, d * 0.35); }
        damageEnemy(e, dmg, crit, { stun: stunDur, bleed: bleed ? 3.0 : 0, bossMul: w.bossMul || 1, bonusStun, ownerId: p.id });
        if (w.id === 'yc_whip' && evo) healPlayer(p, Math.max(2, Math.round(p.maxHp * 0.015)), true);
        if (boomOnHit) {
          addShockwave(e.x, e.y, 58, '#f472b6', 0.25, 5, p.id);
          addBurst(e.x, e.y, '#fb923c', 6, 120, p.id);
          enemies.forEach(o => { if (!o.dead && o !== e && dist(e.x, e.y, o.x, o.y) <= 58 + o.r) damageEnemy(o, Math.round(dmg * 0.55), false, { color: '#f472b6', ownerId: p.id }); });
        }
      });
      if (w.id === 'bean_scythe' && evo && p.weaponSwingCount % 10 === 0) {
        addShockwave(p.x, p.y, 200, '#fbbf24', 0.4, 14, p.id);
        addText(p.x, p.y - 36, '🚜 트랙터!', '#fde047', 18, p.id);
        enemies.forEach(e => {
          if (!e.dead && dist(p.x, p.y, e.x, e.y) <= 200 + e.r) {
            pushEnemy(e, Math.atan2(e.y - p.y, e.x - p.x), 140);
            damageEnemy(e, Math.round(dmg * 2.2), true, { stun: 1.2, ownerId: p.id });
          }
        });
      }
      if (hasArt('yc_ball', p) || (w.id === 'yc_bat' && evo)) {
        const is4 = w.id === 'yc_bat' && evo;
        spawnPlayerBullet(p, ang, 660, Math.round(dmg * 0.9), crit, null, { emoji: '⚾', color: '#f8fafc', pierce: is4 ? 5 : 0, bounces: is4 ? 5 : 0, r: 8 });
      }
      if (hasArt('gale_yc', p) && p.weaponSwingCount % 5 === 0) {
        spawnPlayerBullet(p, ang, 760, Math.round(getEffectiveDamageBase(p) * (0.9 + getEffectiveSpeed(p) / 320)), true, null, { emoji: '🌪️', color: '#67e8f9', pierce: 4, r: 12 });
      }
      return;
    }
    if (w.chain) {
      emitSfx('qr', p.id);
      const bolts = evo ? 3 : 1, jumps = evo ? 6 : 3;
      for (let b = 0; b < bolts; b++) fireChainLightning(p, p.x, p.y, ang + (b - (bolts - 1) / 2) * 0.3, dmg, crit, jumps, evo ? '#e879f9' : '#7dd3fc');
      return;
    }
    if (w.id === 'bean_sniper' && evo) {
      const segs = buildBouncingSegments(p.x, p.y, ang, 0);
      emitBeam(p, segs, 14, 0.28, '#38bdf8', 'sniper');
      addMuzzleFlash(p.x + Math.cos(ang) * 20, p.y + Math.sin(ang) * 20, ang, 38, '#7dd3fc', 0.45, p.id);
      if (p.id === myId) addCasing(p.x, p.y, ang);
      emitSfx('boom', p.id);
      segs.forEach(sg => enemies.forEach(e => {
        if (!e.dead && distToSeg(e.x, e.y, sg.x1, sg.y1, sg.x2, sg.y2) < e.r + 12) {
          damageEnemy(e, dmg, crit, { ownerId: p.id });
          if (crit) {
            addShockwave(e.x, e.y, 90, '#fde047', 0.3, 8, p.id);
            enemies.forEach(o => { if (!o.dead && o !== e && dist(e.x, e.y, o.x, o.y) <= 90) damageEnemy(o, Math.round(dmg * 0.6), false, { color: '#fde047', ownerId: p.id }); });
          }
        }
      }));
      return;
    }
    if (w.affogato) {
      const types = evo ? ['coffee', 'ice', 'stone'] : ['coffee', 'ice'];
      const cnt = w.count || 2;
      emitSfx('shoot', p.id);
      for (let i = 0; i < cnt; i++) {
        const t = types[(p.weaponSwingCount + i) % types.length];
        spawnPlayerBullet(p, ang + (i - (cnt - 1) / 2) * 0.16, w.speed || 740, dmg, crit, w, {
          emoji: t === 'coffee' ? '☕' : t === 'ice' ? '🍦' : '🪨',
          burn: t === 'coffee' ? 3.0 : 0, slow: t === 'ice' ? 2.0 : 0, kidneyEvo: t === 'stone',
          color: t === 'coffee' ? '#92400e' : t === 'ice' ? '#67e8f9' : '#94a3b8'
        });
      }
      if (hasArt('twin_bar', p)) spawnPlayerBullet(p, ang + Math.PI, w.speed || 740, Math.round(dmg * 0.85), crit, w, { color: '#38bdf8' });
      return;
    }
    if (w.baby) {
      const cnt = evo ? 4 : (w.count || 2);
      emitSfx('shoot', p.id);
      for (let i = 0; i < cnt; i++) spawnPlayerBullet(p, ang + (i - (cnt - 1) / 2) * 0.22, w.speed || 460, dmg, crit, w, { emoji: '👶', baby: true, babyEvo: evo, splash: evo ? 95 : 0, r: 10 });
      if (hasArt('twin_bar', p)) spawnPlayerBullet(p, ang + Math.PI, w.speed || 460, Math.round(dmg * 0.85), crit, w, { emoji: '👶', baby: true, babyEvo: evo, splash: evo ? 95 : 0, r: 10, color: '#38bdf8' });
      return;
    }
    if (w.flame) {
      const cnt = evo ? 5 : 3;
      const spread = evo ? 0.56 : 0.38;
      const life = evo ? 0.78 : 0.66;
      const startR = evo ? 11 : 9;
      addMuzzleFlash(p.x + Math.cos(ang) * 20, p.y + Math.sin(ang) * 20, ang, evo ? 34 : 26, p.chaosTimer > 0 ? '#e879f9' : '#fde047', 0.65, p.id);
      if (p.id === myId || !isMulti) AudioSys.tone(180 + Math.random() * 50, 95, 0.08, 'sawtooth', 0.024);
      for (let i = 0; i < cnt; i++) {
        const a = ang + (i - (cnt - 1) / 2) * (spread / Math.max(1, cnt - 1)) + rand(-0.08, 0.08);
        spawnPlayerBullet(p, a, rand(520, evo ? 740 : 650), dmg, crit, w, { flame: true, flameStartR: startR, r: startR, pierce: evo ? 9 : 5, life: life * rand(0.88, 1.08), color: evo ? '#fb7185' : '#f97316' });
      }
      if (hasArt('twin_bar', p)) {
        const backAng = ang + Math.PI;
        addMuzzleFlash(p.x + Math.cos(backAng) * 20, p.y + Math.sin(backAng) * 20, backAng, evo ? 30 : 22, '#38bdf8', 0.6, p.id);
        spawnPlayerBullet(p, backAng + rand(-0.08, 0.08), rand(520, evo ? 740 : 650), Math.round(dmg * 0.85), crit, w, { flame: true, flameStartR: startR, r: startR, pierce: evo ? 9 : 5, life: life * rand(0.88, 1.08), color: '#38bdf8' });
      }
      return;
    }

    let count = (w.count || 1) + (hasArt('fine_bean', p) ? 1 : 0);
    if (w.id === 'grinder_shotgun' && evo) count += 4;
    if (w.id === 'yc_gatling' && evo) count += 2;
    let spread = (w.spread || 0.1) + spreadBonus + (w.id === 'steam_blaster' && evo ? 0.28 : 0);
    if (p.char.id === 'suhee' && w.id === 'base') spread *= 0.5;
    const pierce = (w.pierce || 0) + (w.id === 'yame_dual' && evo ? 1 : 0);
    const extraBurn = (w.id === 'steam_blaster' && evo) ? 2.8 : 0;
    const extraSlow = ((w.id === 'grinder_shotgun' || w.id === 'steam_blaster') && evo) ? 1.8 : 0;
    addMuzzleFlash(p.x + Math.cos(ang) * 20, p.y + Math.sin(ang) * 20, ang, w.id === 'grinder_shotgun' ? 32 : 22, p.chaosTimer > 0 ? '#e879f9' : '#fde047', w.id === 'grinder_shotgun' ? 0.65 : 0.4, p.id);
    if (p.id === myId && ['base', 'grinder_shotgun', 'coffee_smg', 'yame_dual', 'bean_sniper', 'yc_gatling'].includes(w.id)) addCasing(p.x, p.y, ang);
    emitSfx('shoot', p.id);
    for (let i = 0; i < count; i++) {
      const a = ang + (i - (count - 1) / 2) * spread * 0.45 + rand(-spread * 0.35, spread * 0.35);
      const anGlyphs = ['✝', '♪', '★', '!', '설교'];
      spawnPlayerBullet(p, a, w.speed || 640, dmg, crit, w, { pierce, burn: extraBurn, slow: extraSlow, emoji: (p.char.id === 'an' && w.id === 'base') ? anGlyphs[(p.weaponSwingCount + i) % anGlyphs.length] : null });
    }
    if (hasArt('twin_bar', p)) spawnPlayerBullet(p, ang + Math.PI, w.speed || 640, Math.round(dmg * 0.85), crit, w, { color: '#38bdf8' });
  }

  /* 1스킬 (SPACE) / 2스킬 (E) / 궁극기 (Q) */
  function useSkill1(p = getMe()) {
    if (!p || p.dead || state !== 'play' || p.s1Cd > 0) return;
    if (!isHost) { netSendToHost({ t: 'act', a: 's1' }); return; }
    const c = p.char, lv = p.s1Lv;
    const cdMul = getSkillCooldownMult(p), pwr = getSkillPowerMult(p), rng = getSkillRangeMult(p);
    if (c.id !== 'duo') p.s1Cd = c.skillCd * cdMul;

    if (c.id === 'yucheon') {
      if (p.transcended) {
        p.rapidInfinite = true; p.rapidTimer = 999999;
        for (let i = 0; i < 8; i++) {
          const { dmg, crit } = calcDamage(p, 1.8 * pwr);
          spawnPlayerBullet(p, (Math.PI * 2 * i) / 8, 540, dmg, crit, null, { homing: 0.14, splash: 60 * rng, emoji: '🚀', color: '#f472b6', fromSkill: true });
        }
        addText(p.x, p.y - 32, '♾️ 무한 야매 난사!', '#fde047', 19, p.id);
      } else {
        p.rapidTimer = 4.0 + (lv - 1) * 1.1;
        addText(p.x, p.y - 32, '🔥 야매 난사!', '#fbbf24', 18, p.id);
      }
      addShockwave(p.x, p.y, 90 * rng, '#fde047', 0.3, 8, p.id); emitSfx('buy', p.id);
    } else if (c.id === 'jegal') {
      const fireBurst = (ox, oy, label) => {
        const r = (170 + (lv - 1) * 28) * rng;
        const healAmt = Math.round(p.maxHp * (0.16 + (lv - 1) * 0.05));
        const { dmg, crit } = calcDamage(p, 2.2 * (1 + (lv - 1) * 0.3) * pwr);
        addShockwave(ox, oy, r, '#b45309', 0.42, 16, p.id);
        addBurst(ox, oy, '#92400e', 24, 240, p.id);
        if (ox === p.x && oy === p.y) {
          healPlayer(p, healAmt, true);
          if (dist(p.x, p.y, base.x, base.y) <= r + base.r) base.hp = Math.min(base.maxHp, base.hp + healAmt * 1.6);
        }
        enemies.forEach(e => { if (dist(ox, oy, e.x, e.y) <= r + e.r) damageEnemy(e, dmg, crit, { slow: 1.3, burn: p.aw1 ? 3.5 : 0, fromSkill: true, ownerId: p.id }); });
        if (label) addText(ox, oy - 32, label, '#fbbf24', 17, p.id);
      };
      const doRound = () => { fireBurst(p.x, p.y, '☕ 핫 루왁 버스트!'); if (p.aw1) fireBurst(base.x, base.y, '🏠 기지 루왁 버스트!'); emitSfx('boom', p.id); };
      doRound();
      if (p.transcended) pendingActions.push({ delay: 0.35, fn: doRound });
    } else if (c.id === 'bae') {
      const r = (520 + (lv - 1) * 85) * rng, cap = 10 + (lv - 1) * 4;
      const { dmg, crit } = calcDamage(p, 2.1 * (1 + (lv - 1) * 0.25) * pwr);
      const targets = enemies.filter(e => !e.dead && dist(p.x, p.y, e.x, e.y) <= r).slice(0, cap);
      targets.forEach(e => {
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        const pull = Math.min(dist(p.x, p.y, e.x, e.y) - 36, 170 * (e.boss ? 0.18 : e.r >= 22 ? 0.48 : 0.92));
        e.x += Math.cos(a) * Math.max(0, pull); e.y += Math.sin(a) * Math.max(0, pull);
        chainLines.push({ x1: p.x, y1: p.y, x2: e.x, y2: e.y, color: '#38bdf8', life: 0.3, maxLife: 0.3, type: 'hook', ownerId: p.id });
        if (isMulti) netQueueFx({ k: 'chain', x1: Math.round(p.x), y1: Math.round(p.y), x2: Math.round(e.x), y2: Math.round(e.y), c: '#38bdf8', ty: 'hook', o: p.id });
        damageEnemy(e, dmg, crit, { stun: (p.aw1 || p.transcended) ? 1.0 : 0, markedBae: true, fromSkill: true, ownerId: p.id });
      });
      emitSfx('melee', p.id); addText(p.x, p.y - 32, `🪝 땡기고! (${targets.length})`, '#38bdf8', 18, p.id);
} else if (c.id === 'moon') {
      const r = (600 + (lv - 1) * 100) * rng, cap = 10 + (lv - 1) * 4;
      const { dmg, crit } = calcDamage(p, 3.0 * (1 + (lv - 1) * 0.25) * pwr);
      const targets = enemies.filter(e => !e.dead && dist(p.x, p.y, e.x, e.y) <= r).slice(0, cap);
      targets.forEach(e => {
        qrLines.push({ x: e.x, y: e.y, life: 0.46, maxLife: 0.46, color: '#38bdf8', type: 'qr', ownerId: p.id });
        if (isMulti) netQueueFx({ k: 'qr', x: Math.round(e.x), y: Math.round(e.y), c: '#38bdf8', o: p.id });
        damageEnemy(e, dmg, crit, { qrScan: true, fromSkill: true, ownerId: p.id });
        if (p.aw1) {
          const exR = 120 * rng;
          addShockwave(e.x, e.y, exR, '#f472b6', 0.28, 6, p.id);
          enemies.forEach(o => { if (!o.dead && o !== e && dist(e.x, e.y, o.x, o.y) <= exR + o.r) damageEnemy(o, Math.round(dmg * 0.5), false, { color: '#f472b6', ownerId: p.id }); });
        }
        if (p.transcended) spawnPlayerBullet(p, Math.atan2(e.y - p.y, e.x - p.x), 540, Math.round(dmg * 0.9), true, null, { homing: 0.14, emoji: '📱', color: '#38bdf8', fromSkill: true });
      });
      emitSfx('qr', p.id); addText(p.x, p.y - 32, `📱 큐알 스캔! (${targets.length})`, '#38bdf8', 18, p.id);
    } else if (c.id === 'an') {
      const ang = getAimAngle(p);
      const tx = clamp(p.x + Math.cos(ang) * 190, 40, WORLD_W - 40), ty = clamp(p.y + Math.sin(ang) * 190, 40, WORLD_H - 40);
      grenades.push({ ownerId: p.id, x: tx, y: ty, lureR: (150 + (lv - 1) * 28) * rng, boomR: (130 + (lv - 1) * 24) * rng, dmg: calcDamage(p, 2.8 * (1 + (lv - 1) * 0.3) * pwr).dmg, life: 1.5, maxLife: 1.5, aw1: p.aw1, tr: p.transcended });
      addText(tx, ty - 28, '💡 조명 수류탄!', '#fef08a', 17, p.id);
    } else if (c.id === 'robo') {
      const baseAng = getAimAngle(p), beamW = (25 + (lv - 1) * 5) * Math.min(1.8, 0.8 + rng * 0.2);
      const { dmg, crit } = calcDamage(p, 3.4 * (1 + (lv - 1) * 0.32) * pwr);
      const angs = p.aw1 ? [baseAng - 0.18, baseAng, baseAng + 0.18] : [baseAng];
      angs.forEach(ang => {
        const segs = buildBouncingSegments(p.x, p.y, ang, p.transcended ? 5 : 0);
        emitBeam(p, segs, beamW, 0.42, '#38bdf8', 'laser');
        const hitSet = new Set();
        segs.forEach(sg => enemies.forEach(e => {
          if (!e.dead && !hitSet.has(e.id) && distToSeg(e.x, e.y, sg.x1, sg.y1, sg.x2, sg.y2) < beamW * 0.75 + e.r) {
            hitSet.add(e.id); damageEnemy(e, dmg, crit, { stun: 0.25, fromSkill: true, ownerId: p.id });
          }
        }));
      });
      if (p.id === myId) triggerScreenShake(5, 0.14);
      emitSfx('boom', p.id); addText(p.x, p.y - 32, '🔦 유천빔!', '#38bdf8', 19, p.id);
    } else if (c.id === 'kimi') {
      const ang = getAimAngle(p); p.facingAng = ang; p.anim.drsOpen = 0.58;
      let distLen = (220 + (lv - 1) * 45) * (hasKimiPart('nitro_injector', p) ? 1.25 : 1);
      const dur = 0.28;
      const colMul = 2.6 * (1 + (lv - 1) * 0.28) * pwr * (hasKimiPart('front_wing', p) ? 1.4 : 1);
      p.dashMove = { type: 'kimi_drs', ang, spd: distLen / dur, life: dur, maxLife: dur, hitRadius: (p.aw1 ? 72 : 48) * Math.min(1.5, rng), dmg: calcDamage(p, colMul).dmg, hitSet: new Set(), aw1: p.aw1, tr: p.transcended };
      p.invul = Math.max(p.invul, dur + 0.12);
      if (p.id === myId) triggerScreenShake(5, 0.15);
      emitSfx('boom', p.id); addText(p.x, p.y - 32, '⚡ DRS 부스트!', '#fde047', 18, p.id);
    } else if (c.id === 'duo') {
      p.duoForm = p.duoForm === 0 ? 1 : 0; const isKim = p.duoForm === 0;
      p.s1Cd = Math.max(1.2, (c.skillCd - (lv - 1) * 0.4) * cdMul);
      p.invul = Math.max(p.invul, p.aw1 ? 2.0 : 0.45);
      if (p.id === myId) updateSkillLabels();
      const col = isKim ? '#fbbf24' : '#34d399';
      p.anim.swapPop = 0.35; p.anim.swapColor = col;
      addShockwave(p.x, p.y, 110 * rng, col, 0.38, 10, p.id); emitSfx('buy', p.id);
      if (isKim) {
        const nt = nearestEnemy(p.x, p.y);
        const ang = nt ? Math.atan2(nt.y - p.y, nt.x - p.x) : getAimAngle(p);
        const pokeLen = (185 + (lv - 1) * 20) * rng;
        const { dmg, crit } = calcDamage(p, 2.4 * (1 + (lv - 1) * 0.25) * pwr);
        for (let h = 0; h < (p.aw1 ? 3 : 1); h++) {
          pendingActions.push({ delay: h * 0.11, fn: () => {
            if (!players[p.id] || p.dead) return;
            emitPole(p, ang, pokeLen, 20, 0.18, '#fbbf24');
            enemies.forEach(e => { if (!e.dead && distToSeg(e.x, e.y, p.x, p.y, p.x + Math.cos(ang) * pokeLen, p.y + Math.sin(ang) * pokeLen) < e.r + 18) damageEnemy(e, dmg, crit, { stun: p.transcended ? 0.9 : 0, fromSkill: true, ownerId: p.id }); });
            emitSfx('melee', p.id);
          }});
        }
        addText(p.x, p.y - 34, '⚔️ 김기원 출격!', '#fbbf24', 18, p.id);
      } else {
        const pdR = (100 + (lv - 1) * 14) * rng;
        const { dmg } = calcDamage(p, 1.6 * (1 + (lv - 1) * 0.22) * pwr);
        puddles.push({ ownerId: p.id, x: p.x, y: p.y, r: pdR, dmg: Math.max(8, Math.round(dmg * 0.4)), slowAmt: 0.45, life: 4.5, maxLife: 4.5, tick: 0, type: 'cocktail', grow: !!p.transcended });
        if (p.aw1) for (let k = 0; k < 6; k++) spawnCocktailBullet(p, p.x, p.y, (Math.PI * 2 * k) / 6, 360, dmg, pdR * 0.72, 0.45, false);
        addText(p.x, p.y - 34, '🍸 황영만 출격!', '#34d399', 18, p.id);
      }
    } else if (c.id === 'suhee') {
      const fireShotgun = (targetAng, homing) => {
        const cnt = 7 + (lv - 1) * 2;
        const { dmg, crit } = calcDamage(p, 1.8 * (1 + (lv - 1) * 0.18) * pwr);
        addMuzzleFlash(p.x + Math.cos(targetAng) * 22, p.y + Math.sin(targetAng) * 22, targetAng, 44, homing ? '#f472b6' : '#fb923c', 0.72, p.id);
        if (p.id === myId) addCasing(p.x, p.y, targetAng);
        emitSfx('shotgun', p.id);
        for (let i = 0; i < cnt; i++) {
          spawnPlayerBullet(p, targetAng + (i - (cnt - 1) / 2) * 0.08 + rand(-0.04, 0.04), 760, dmg, crit, null, {
            pierce: 4, homing: homing ? 0.12 : 0, bossMul: 1.55, slow: p.aw1 ? 2.5 : 0, atkDown: p.aw1 ? 2.5 : 0, fromSkill: true, color: homing ? '#f472b6' : '#fb923c', r: 7
          });
        }
      };
      fireShotgun(getAimAngle(p), false);
      if (p.transcended) pendingActions.push({ delay: 0.25, fn: () => { if (players[p.id] && !p.dead) { const st = strongestEnemy(); fireShotgun(st ? Math.atan2(st.y - p.y, st.x - p.x) : getAimAngle(p), true); } } });
      addText(p.x, p.y - 32, '🔫 사냥용 엽총!', '#fb923c', 18, p.id);
    }
  }

  function useSkill2(p = getMe()) {
    if (!p || p.dead || state !== 'play' || p.s2Cd > 0) return;
    if (!isHost) { netSendToHost({ t: 'act', a: 's2' }); return; }
    const c = p.char, lv = p.s2Lv;
    const cdMul = getSkillCooldownMult(p), pwr = getSkillPowerMult(p), rng = getSkillRangeMult(p);
    p.s2Cd = c.skill2Cd * cdMul;

    if (c.id === 'yucheon') {
      const rollDist = 110 + (lv - 1) * 22;
      p.anim.rollTimer = 0.24; p.anim.rollDur = 0.24; p.anim.rollAng = p.facingAng;
      p.dashMove = { type: 'yucheon_roll', ang: p.facingAng, spd: rollDist / 0.22, life: 0.22, maxLife: 0.22, poopCount: (1 + (lv - 1)) + (p.transcended ? 3 : 0), aw2: p.aw2, tr: p.transcended, lv };
      p.invul = Math.max(p.invul, 0.35);
      addText(p.x, p.y - 30, '💩 롤링 배설!', '#a16207', 18, p.id);
    } else if (c.id === 'jegal') {
      p.luwakStream = { life: 2.2 + (lv - 1) * 0.55, range: (230 + (lv - 1) * 32) * rng, arc: p.aw2 ? 1.15 : 0.72, tick: 0, dmg: Math.round(calcDamage(p, 1.0 * (1 + (lv - 1) * 0.22) * pwr).dmg) };
      addText(p.x, p.y - 32, '🌊 루왁 스트림!', '#b45309', 18, p.id);
    } else if (c.id === 'bae') {
      const ang = getAimAngle(p); p.facingAng = ang;
      p.dashMove = { type: 'bae_truck', ang, spd: 460 + (lv - 1) * 55, life: 0.55, maxLife: 0.55, dmg: calcDamage(p, 3.0 * (1 + (lv - 1) * 0.3) * pwr).dmg, aw2: p.aw2, tr: p.transcended, flameTick: 0 };
      p.invul = Math.max(p.invul, 0.65); emitSfx('boom', p.id);
      addText(p.x, p.y - 32, '🚚 초당대의 질주!', '#6ee7b7', 18, p.id);
    } else if (c.id === 'moon') {
      const allTopics = ['경제', '사회', '범죄', '문화', '국제'];
      const picks = p.transcended ? [...allTopics] : [...allTopics].sort(() => Math.random() - 0.5).slice(0, p.aw2 ? 2 : 1);
      picks.forEach(tp => execNewspaperArticle(p, tp, lv, pwr, rng));
      addText(p.x, p.y - 34, `📰 ${picks.join(' · ')}!`, '#fde047', 17, p.id);
    } else if (c.id === 'an') {
      const ang = getAimAngle(p), boomR = (130 + (lv - 1) * 24) * rng;
      const { dmg } = calcDamage(p, 2.5 * (1 + (lv - 1) * 0.26) * pwr);
      if (p.aw2) {
        addShockwave(p.x, p.y, boomR * 0.9, '#fef08a', 0.32, 10, p.id);
        enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= boomR * 0.9 + e.r) damageEnemy(e, Math.round(dmg * 0.8), false, { fromSkill: true, ownerId: p.id }); });
      }
      if (p.transcended) spawnAnHomingLights(p, p.x, p.y, Math.round(dmg * 0.7));
      p.dashMove = { type: 'an_jump', ang, spd: 460 + (lv - 1) * 55, life: 0.36, maxLife: 0.36, boomR, dmg, aw2: p.aw2, tr: p.transcended };
      p.invul = Math.max(p.invul, p.aw2 ? 1.45 : 0.48);
      addText(p.x, p.y - 32, '🦘 서남권 점프!', '#fef08a', 18, p.id);
    } else if (c.id === 'robo') {
      const r = (250 + (lv - 1) * 40) * rng, stunDur = 1.0 + (lv - 1) * 0.25;
      const { dmg, crit } = calcDamage(p, 2.8 * (1.4 + (lv - 1) * 0.25) * pwr);
      addShockwave(p.x, p.y, r, '#38bdf8', 0.42, 12, p.id);
      addBurst(p.x, p.y, '#67e8f9', 26, 230, p.id);
      if (p.id === myId) triggerScreenShake(6, 0.16);
      if (p.aw2) eBullets = eBullets.filter(eb => dist(p.x, p.y, eb.x, eb.y) > r);
      enemies.filter(e => !e.dead && dist(p.x, p.y, e.x, e.y) <= r + e.r).forEach(e => {
        chainLines.push({ x1: p.x, y1: p.y, x2: e.x, y2: e.y, color: '#67e8f9', life: 0.22, maxLife: 0.22, type: 'bolt', ownerId: p.id });
        if (isMulti) netQueueFx({ k: 'chain', x1: Math.round(p.x), y1: Math.round(p.y), x2: Math.round(e.x), y2: Math.round(e.y), c: '#67e8f9', ty: 'bolt', o: p.id });
        damageEnemy(e, dmg, crit, { stun: stunDur, shock: p.aw2 ? 3.0 : 0, shockDmg: Math.round(dmg * 0.45), fromSkill: true, ownerId: p.id });
        if (p.transcended) enemies.forEach(o => { if (!o.dead && o !== e && dist(e.x, e.y, o.x, o.y) <= 105 * rng + o.r) damageEnemy(o, Math.round(dmg * 0.65), false, { stun: 0.7, fromSkill: true, color: '#67e8f9', ownerId: p.id }); });
      });
      emitSfx('boom', p.id); addText(p.x, p.y - 32, '⚡ EMP 방출!', '#67e8f9', 18, p.id);
    } else if (c.id === 'kimi') {
      const r = (180 + (lv - 1) * 30) * rng * (hasKimiPart('intercooler', p) ? 1.2 : 1);
      p.anim.spinTimer = 0.52; p.anim.spinDur = 0.52; p.anim.spinTotal = Math.PI * 5; p.anim.tireTick = 0;
      if (p.id === myId) triggerScreenShake(6.5, 0.22);
      const mul = 2.9 * (1 + (lv - 1) * 0.28) * pwr * (hasKimiPart('twin_turbo', p) ? 1.65 : 1);
      addShockwave(p.x, p.y, r, p.aw2 ? '#f97316' : '#fbbf24', 0.44, 15, p.id);
      addBurst(p.x, p.y, '#fbbf24', 28, 235, p.id);
      enemies.forEach(e => {
        const d = dist(p.x, p.y, e.x, e.y);
        if (!e.dead && d <= r + e.r) {
          const { dmg, crit } = calcDamage(p, mul * (p.transcended ? (1 + clamp(1 - d / r, 0, 1) * 0.9) : 1));
          damageEnemy(e, dmg, crit, { burn: (p.aw2 || hasKimiPart('flame_sidepod', p)) ? 3.5 : 0, atkDown: p.aw2 ? 3.0 : 0, fromSkill: true, ownerId: p.id });
        }
      });
      emitSfx('boom', p.id); addText(p.x, p.y - 32, '🛞 드리프트 스핀!', '#f59e0b', 18, p.id);
    } else if (c.id === 'duo') {
      if (p.duoForm === 0) {
        const count = p.aw2 ? 10 : 5, baseLen = (180 + (lv - 1) * 26) * rng;
        const { dmg } = calcDamage(p, 1.35 * (1 + (lv - 1) * 0.2) * pwr);
        for (let k = 0; k < count; k++) {
          const isLast = k === count - 1, stepMul = p.transcended ? (1 + k * 0.14) : 1;
          pendingActions.push({ delay: k * 0.08, fn: () => {
            if (!players[p.id] || p.dead) return;
            const a = getAimAngle(p), len = baseLen * (isLast ? 1.4 : 1) * stepMul, pw = (isLast ? 28 : 18) * (p.transcended ? (1 + k * 0.06) : 1);
            emitPole(p, a, len, pw, 0.16, isLast ? '#fde047' : '#fb923c');
            enemies.forEach(e => { if (!e.dead && distToSeg(e.x, e.y, p.x, p.y, p.x + Math.cos(a) * len, p.y + Math.sin(a) * len) < e.r + pw * 0.55) damageEnemy(e, Math.round(dmg * (isLast ? 1.8 : 1) * stepMul), isLast, { fromSkill: true, ownerId: p.id }); });
            emitSfx('melee', p.id);
          }});
        }
        addText(p.x, p.y - 32, '⚔️ 한호전피스톤!', '#fbbf24', 18, p.id);
      } else {
        const ang = getAimAngle(p), cnt = p.aw2 ? 3 : 1, pdR = (88 + (lv - 1) * 14) * rng, slowAmt = 0.42 + (lv - 1) * 0.06;
        const { dmg } = calcDamage(p, 1.8 * (1 + (lv - 1) * 0.25) * pwr);
        for (let i = 0; i < cnt; i++) spawnCocktailBullet(p, p.x, p.y, ang + (i - (cnt - 1) / 2) * 0.28, 380, dmg, pdR, slowAmt, !!p.transcended);
        if (p.transcended) {
          const st = strongestEnemy(), tx = st ? st.x : p.x + Math.cos(ang) * 200, ty = st ? st.y : p.y + Math.sin(ang) * 200;
          for (let k = 0; k < 4; k++) { const dly = 0.38 + k * 0.16; cocktailAirstrikes.push({ ownerId: p.id, x: tx + rand(-80, 80), y: ty + rand(-80, 80), delay: dly, maxDelay: dly, r: 95 * rng, dmg: Math.round(dmg * 1.4) }); }
        }
        addText(p.x, p.y - 32, '🍸 칵테일 투척!', '#34d399', 18, p.id);
      }
    } else if (c.id === 'suhee') {
      const st = strongestEnemy();
      const tx = st ? st.x : p.x + Math.cos(getAimAngle(p)) * 160, ty = st ? st.y : p.y + Math.sin(getAimAngle(p)) * 160;
      const r = (150 + (lv - 1) * 30) * rng, { dmg } = calcDamage(p, 3.2 * (1 + (lv - 1) * 0.32) * pwr);
      explodeSuheeTrap(p, tx, ty, r, dmg, st);
      if (p.transcended) {
        traps.push({ ownerId: p.id, x: p.x, y: p.y, r, dmg, aw2: p.aw2 });
        const myTraps = traps.filter(t => t.ownerId === p.id);
        if (myTraps.length > 5) { const idx = traps.indexOf(myTraps[0]); if (idx >= 0) traps.splice(idx, 1); }
      }
      addText(tx, ty - 34, '🪤 레전드 덫 발동!', '#f87171', 18, p.id);
    }
  }

  function execNewspaperArticle(p, topic, lv, pwr, rng = 1) {
    for (let k = 0; k < 8; k++) {
      const pa = Math.random() * Math.PI * 2;
      particles.push({ x: p.x, y: p.y - 8, vx: Math.cos(pa) * rand(80, 190), vy: Math.sin(pa) * rand(80, 190) - 35, r: rand(4, 6.5), color: '#f8fafc', life: rand(0.45, 0.78), maxLife: 0.78, paper: true, rot: rand(0, Math.PI * 2), vrot: rand(-10, 10), ownerId: p.id });
    }
    if (topic === '경제') { const gain = Math.round((25 + lv * 18) * getBeanMul(p)); p.beans += gain; addText(p.x, p.y - 44, `💰 +${gain}☕`, '#fde047', 16, p.id); emitSfx('coin', p.id); }
    else if (topic === '사회') {
      const r = (210 + (lv - 1) * 35) * rng, { dmg } = calcDamage(p, 2.0 * (1 + (lv - 1) * 0.25) * pwr);
      addShockwave(p.x, p.y, r, '#e2e8f0', 0.4, 14, p.id);
      enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= r + e.r) { pushEnemy(e, Math.atan2(e.y - p.y, e.x - p.x), 140); damageEnemy(e, dmg, false, { stun: 0.6, fromSkill: true, ownerId: p.id }); } });
      emitSfx('boom', p.id);
    } else if (topic === '범죄') {
      const st = strongestEnemy(), ang = st ? Math.atan2(st.y - p.y, st.x - p.x) : getAimAngle(p);
      const d = st ? Math.min(420, dist(p.x, p.y, st.x, st.y)) : 220;
      p.dashMove = { type: 'moon_crime', ang, spd: d / 0.25, life: 0.25, maxLife: 0.25, dmg: calcDamage(p, 3.8 * (1 + (lv - 1) * 0.35) * pwr).dmg, hitSet: new Set() };
      p.invul = Math.max(p.invul, 0.45); emitSfx('boom', p.id);
    } else if (topic === '문화') { p.moonBarrierTimer = 3.2 + (lv - 1) * 0.8; addText(p.x, p.y - 44, '🛡️ 탄막 차단 배리어!', '#c084fc', 16, p.id); emitSfx('buy', p.id); }
    else if (topic === '국제') {
      const pool = enemies.filter(e => !e.dead).sort(() => Math.random() - 0.5).slice(0, 5 + (lv - 1) * 2);
      const { dmg } = calcDamage(p, 2.4 * (1 + (lv - 1) * 0.25) * pwr);
      pool.forEach(e => {
        qrLines.push({ x: e.x, y: e.y, life: 0.48, maxLife: 0.48, color: '#a78bfa', type: 'qr', ownerId: p.id });
        if (isMulti) netQueueFx({ k: 'qr', x: Math.round(e.x), y: Math.round(e.y), c: '#a78bfa', o: p.id });
        damageEnemy(e, dmg, true, { qrScan: true, fromSkill: true, ownerId: p.id });
      });
      emitSfx('qr', p.id);
    }
  }
  function explodeSuheeTrap(p, x, y, r, dmg, primaryTarget = null) {
    emitSfx('boom', p.id); if (p.id === myId) triggerScreenShake(5.5, 0.16);
    addScorch(x, y, r * 0.45, '#450a0a', 3.5);
    addShockwave(x, y, r, '#ef4444', 0.4, 12, p.id);
    addBurst(x, y, '#fca5a5', 26, 210, p.id);
    enemies.forEach(e => {
      if (!e.dead && dist(x, y, e.x, e.y) <= r + e.r) {
        const isPrimary = primaryTarget && e.id === primaryTarget.id;
        damageEnemy(e, Math.round(dmg * (isPrimary ? 1.8 : 1)), !!isPrimary, { stun: p.aw2 ? 1.2 : 0, vuln: p.aw2 ? 4.0 : 0, vulnAmt: 0.35, fromSkill: true, ownerId: p.id });
      }
    });
  }
  function spawnCocktailBullet(p, x, y, ang, spd, dmg, puddleR, slowAmt, exposureStack) {
    const sm = hasArt('temu_handmill', p) ? 1.35 : 1;
    bullets.push({ ownerId: p.id, x, y, startX: x, startY: y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 10 * sm, sizeMul: sm, dmg, crit: false, pierce: 0, splash: puddleR * 0.7, slow: 1.4, slowAmt, burn: 1.5, spawnPuddle: true, puddleR, puddleDmg: Math.max(8, Math.round(dmg * 0.35)), puddleDur: 4.5, puddleExposure: exposureStack, fromSkill: true, life: 0.62, maxLife: 0.62, color: '#34d399', emoji: '🍸', hitIds: new Set() });
    if (isHost && isMulti) netQueueFx({ k: 'bullet', o: p.id, x: Math.round(x), y: Math.round(y), a: +ang.toFixed(2), sp: Math.round(spd), r: 10 * sm, sm, c: '#34d399', em: '🍸', l: 0.62 });
  }
  function spawnAnHomingLights(p, x, y, dmg) {
    for (let k = 0; k < 6; k++) spawnPlayerBullet(p, (Math.PI * 2 * k) / 6, 480, dmg, false, null, { x, y, homing: 0.14, splash: 60 * getSkillRangeMult(p), emoji: '💡', color: '#fef08a', fromSkill: true });
  }

  function triggerUlt(p = getMe()) {
    if (!p || p.dead || state !== 'play' || p.ultCd > 0) return;
    if (!isHost) { netSendToHost({ t: 'act', a: 'ult' }); return; }
    const c = p.char, lv = p.ultLv;
    const cdMul = getSkillCooldownMult(p) * (hasArt('yc_coolant', p) ? 0.72 : 1);
    const pwr = getSkillPowerMult(p), rng = getSkillRangeMult(p);
    p.ultCd = Math.max(3.5, (c.ultCd - (lv - 1) * 1.1) * cdMul);

    if (c.id === 'yucheon') {
      p.chaosTimer = 6.0 + (lv - 1) * 1.4;
      if (p.id === myId) triggerScreenFlash('#e879f9', 0.2);
      addShockwave(p.x, p.y, 180 * rng, '#e879f9', 0.4, 14, p.id);
      addText(p.x, p.y - 36, p.transcended ? '🎲 7속성 카오스!' : (p.awUlt ? '🎲 3속성 카오스!' : '🎲 카오스 래피드!'), '#e879f9', 22, p.id);
      emitSfx('buy', p.id);
    } else if (c.id === 'jegal') {
      p.luwakStormTimer = 5.5 + (lv - 1) * 1.1; p.luwakStormTick = 0;
      if (p.id === myId) triggerScreenFlash('#b45309', 0.2);
      addText(p.x, p.y - 36, '🌪️ 레전드 루왁 폭풍!', '#fbbf24', 22, p.id); emitSfx('boom', p.id);
    } else if (c.id === 'bae') {
      const { dmg } = calcDamage(p, 4.2 * (1 + (lv - 1) * 0.35) * pwr);
      if (p.id === myId) { triggerScreenFlash('#38bdf8', 0.22); triggerScreenShake(9, 0.28); }
      addShockwave(p.x, p.y, 380 * rng, '#c084fc', 0.5, 16, p.id);
      enemies.forEach(e => {
        if (e.dead) return;
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        const pull = Math.max(0, dist(p.x, p.y, e.x, e.y) - 42) * (e.boss ? 0.42 : 0.88);
        e.x += Math.cos(a) * pull; e.y += Math.sin(a) * pull;
        chainLines.push({ x1: p.x, y1: p.y, x2: e.x, y2: e.y, color: '#c084fc', life: 0.36, maxLife: 0.36, type: 'hook', ownerId: p.id });
        damageEnemy(e, dmg, true, { markedBae: true, atkDown: p.transcended ? 4.5 : 0, fromSkill: true, ownerId: p.id });
      });
      if (p.awUlt) pendingActions.push({ delay: 0.35, fn: () => { if (!players[p.id]) return; const sr = 260 * rng; addShockwave(p.x, p.y, sr, '#38bdf8', 0.4, 14, p.id); enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= sr + e.r) damageEnemy(e, Math.round(dmg * 0.65), false, { fromSkill: true, ownerId: p.id }); }); } });
      if (p.transcended) blackholes.push({ ownerId: p.id, x: p.x, y: p.y, r: 300 * rng, dmg: Math.round(dmg * 0.28), life: 4.5, maxLife: 4.5, tick: 0 });
      emitSfx('boom', p.id); addText(p.x, p.y - 38, '🕳️ 블랙홀 땡기고!!', '#c084fc', 22, p.id);
    } else if (c.id === 'moon') {
      emitSfx('qr', p.id);
      if (p.id === myId) { triggerScreenFlash('#38bdf8', 0.22); triggerScreenShake(7, 0.22); }
      const baseDmg = calcDamage(p, 3.6 * (1 + (lv - 1) * 0.35) * pwr).dmg;
      enemies.forEach(e => {
        if (e.dead) return;
        qrLines.push({ x: e.x, y: e.y, life: 0.56, maxLife: 0.56, color: '#fde047', type: 'qr', ownerId: p.id });
        if (isMulti) netQueueFx({ k: 'qr', x: Math.round(e.x), y: Math.round(e.y), c: '#fde047', o: p.id });
        let finalD = Math.round(baseDmg * ((e.boss || e.elite) ? 2.1 : 1.0));
        if (p.transcended && Math.random() < (e.boss ? 0.22 : 0.14)) {
          finalD = e.boss ? Math.round(e.maxHp * 0.25) : e.hp + 9999;
          addText(e.x, e.y - e.r - 18, e.boss ? '💀 대피해!' : '💀 즉사!', '#f43f5e', 18, p.id);
        }
        damageEnemy(e, finalD, true, { qrScan: true, stun: p.awUlt ? 2.0 : 0, vuln: p.awUlt ? 4.5 : 0, vulnAmt: 0.35, fromSkill: true, ownerId: p.id });
        if (p.awUlt) addShockwave(e.x, e.y, 75 * rng, '#f472b6', 0.3, 6, p.id);
      });
      addText(p.x, p.y - 38, '📡 스캔 킬링필드!', '#fde047', 22, p.id);
    } else if (c.id === 'an') {
      lightTrees.push({ ownerId: p.id, x: p.x, y: p.y, boomR: (260 + (lv - 1) * 45) * rng, dmg: calcDamage(p, 4.5 * (1 + (lv - 1) * 0.35) * pwr).dmg, life: 2.0, maxLife: 2.0, awUlt: p.awUlt, tr: p.transcended });
      addText(p.x, p.y - 40, '🎄 조명나무 대폭발!', '#fde047', 22, p.id); emitSfx('buy', p.id);
    } else if (c.id === 'robo') {
      const startAng = getAimAngle(p);
      p.orbitalLaser = { ang: startAng, rotated: 0, rotSpeed: 5.0, count: p.transcended ? 4 : (p.awUlt ? 2 : 1), w: (30 + (lv - 1) * 6) * Math.min(1.6, 0.8 + rng * 0.2), tick: 0, dmgMul: 6 * (1.2 + (lv - 1) * 0.45) * pwr };
      if (p.id === myId) { triggerScreenFlash('#38bdf8', 0.16); triggerScreenShake(6, 0.22); }
      addText(p.x, p.y - 38, '🌐 오비탈 기가 레이저!', '#38bdf8', 22, p.id); emitSfx('boom', p.id);
    } else if (c.id === 'kimi') {
      p.overdriveTimer = 5.5 + (lv - 1) * 0.8; p.overdriveTick = 0; p.overdriveTrailTick = 0;
      if (p.id === myId) { triggerScreenFlash('#ef4444', 0.22); triggerScreenShake(6, 0.18); }
      addShockwave(p.x, p.y, 160 * rng, '#ef4444', 0.38, 12, p.id);
      addText(p.x, p.y - 38, '🏎️ 풀 스로틀 오버드라이브!', '#fde047', 21, p.id); emitSfx('boom', p.id);
    } else if (c.id === 'duo') {
      if (p.duoForm === 0) {
        const len = p.transcended ? (Math.hypot(WORLD_W, WORLD_H) + 200) : (250 + (lv - 1) * 35) * rng;
        const { dmg } = calcDamage(p, 0.9 * (1 + (lv - 1) * 0.22) * pwr * (p.awUlt ? 1.25 : 1));
        p.kimCombo = { count: 69, tick: 0, len, dmg, sweepDmg: dmg * (p.awUlt ? 5.2 : 4.0) };
        addText(p.x, p.y - 38, '🧹 우주보다도 긴 그것!', '#fde047', 22, p.id);
      } else {
        p.cocktailFountainTimer = (5.0 + (lv - 1) * 0.8) + (p.awUlt ? 1.5 : 0); p.cocktailFountainTick = 0;
        addText(p.x, p.y - 38, '🍸 칵테일 폭풍 제조!', '#34d399', 22, p.id);
      }
      emitSfx('buy', p.id);
    } else if (c.id === 'suhee') {
      const t = strongestEnemy(), ang = t ? Math.atan2(t.y - p.y, t.x - p.x) : getAimAngle(p);
      const segs = buildBouncingSegments(p.x, p.y, ang, p.awUlt ? 2 : 0);
      const beamW = (20 + (lv - 1) * 6) * Math.min(1.6, 0.8 + rng * 0.2);
      emitBeam(p, segs, beamW, 0.52, '#f472b6', 'sniper');
      addMuzzleFlash(p.x + Math.cos(ang) * 20, p.y + Math.sin(ang) * 20, ang, 46, '#f472b6', 0.5, p.id);
      if (p.id === myId) { triggerScreenFlash('#f472b6', 0.2); triggerScreenShake(8, 0.24); }
      const { dmg, crit } = calcDamage(p, 6 * (1 + (lv - 1) * 0.5) * pwr, !!p.transcended, p.transcended ? 1.0 : 0);
      const hitSet = new Set();
      segs.forEach(sg => enemies.forEach(e => {
        if (!e.dead && !hitSet.has(e.id) && distToSeg(e.x, e.y, sg.x1, sg.y1, sg.x2, sg.y2) < beamW * 0.8 + e.r) {
          hitSet.add(e.id);
          damageEnemy(e, dmg, crit, { fromSkill: true, doubleBean: !!p.transcended, bossMul: 1.7, ownerId: p.id });
          if (p.awUlt) {
            const er = 95 * rng; addShockwave(e.x, e.y, er, '#f472b6', 0.35, 9, p.id);
            enemies.forEach(o => { if (!o.dead && o !== e && dist(e.x, e.y, o.x, o.y) <= er + o.r) damageEnemy(o, Math.round(dmg * 0.5), false, { color: '#fb7185', ownerId: p.id }); });
          }
        }
      }));
      emitSfx('boom', p.id); addText(p.x, p.y - 38, '🎯 레전드 정밀 사격!', '#f472b6', 22, p.id);
    }
  }

  /* 개인별 상점/아티팩트 RPC 처리 (호스트 권한) */
  function handlePlayerRpc(p, op, pl) {
    if (!p) return;
    let changed = false;
    if (op === 'pick_art' && p.artPending) {
      const a = ARTIFACTS.find(x => x.id === pl.id);
      if (a && !p.artifacts.includes(a.id)) {
        grantArtifact(p, a.id);
        p.artPending = false;
        p.artRerollUsed = false;
        changed = true;
        if (pl.isStart) {
          // 모든 플레이어가 시작 아티팩트 선택을 마쳤으면 웨이브 1 시작
          if (playerOrder.every(id => !players[id] || !players[id].artPending)) {
            startWave(false);
          } else {
            const conn = Object.values(net.conns).find(c => net.connToPid[c.peer] === p.id);
            if (conn && conn.open) conn.send({ t: 'ui_shop', bonus: 0 });
          }
        } else {
          const conn = Object.values(net.conns).find(c => net.connToPid[c.peer] === p.id);
          if (conn && conn.open) conn.send({ t: 'ui_shop', bonus: 0 });
        }
      }
    } else if (op === 'buy_art_box') {
      const avail = ARTIFACTS.filter(a => !p.artifacts.includes(a.id));
      const cost = getArtBoxCost(p);
      if (avail.length > 0 && p.beans >= cost) {
        p.beans -= cost; p.artBoxBoughtCount++; p.artPending = true; p.artRerollUsed = false;
        p.artChoicePool = avail; p.artChoiceFromShop = true; p.artLastShownIds = [];
        changed = true;
        if (p.id === myId) {
          document.getElementById('shop-overlay').classList.add('hidden');
          openArtChoice(p, avail, false, true);
        } else {
          const conn = Object.values(net.conns).find(c => net.connToPid[c.peer] === p.id);
          if (conn && conn.open) conn.send({ t: 'ui_art', isStart: false, fromShop: true, poolIds: avail.map(a => a.id) });
        }
      }
    } else if (op === 'buy_kimi_part') {
      const pt = KIMI_PARTS.find(x => x.id === pl.id);
      if (!pt) return;
      const owned = p.ownedKimiParts.includes(pt.id), equipped = p.kimiParts.includes(pt.id);
      if (equipped) {
        p.kimiParts = p.kimiParts.filter(id => id !== pt.id);
        if (pt.id === 'carbon_chassis') { p.maxHp = Math.max(1, p.maxHp - 75); p.hp = Math.min(p.hp, p.maxHp); }
        changed = true;
      } else {
        if (!owned) { if (p.beans < pt.cost) return; p.beans -= pt.cost; p.ownedKimiParts.push(pt.id); }
        if (p.kimiParts.length < MAX_KIMI_PARTS) {
          p.kimiParts.push(pt.id);
          if (pt.id === 'carbon_chassis') { p.maxHp += 75; p.hp += 75; }
        }
        changed = true;
      }
    } else if (op === 'buy_weapon') {
      const w = WEAPONS.find(x => x.id === pl.id);
      if (!w) return;
      const owned = p.ownedWeapons.includes(w.id);
      if (!owned) { if (p.beans < w.cost) return; p.beans -= w.cost; p.ownedWeapons.push(w.id); }
      p.weapon = w;
      checkEvolutions(p);
      changed = true;
    } else if (op === 'buy_stat') {
      const u = STAT_UPGRADES.find(x => x.k === pl.k);
      if (!u) return;
      const lv = p.upgrades[u.k] || 0, cost = u.base + lv * u.step;
      if (lv >= MAX_STAT_LV || p.beans < cost) return;
      p.beans -= cost; p.upgrades[u.k] = lv + 1;
      if (u.k === 'hp') { p.maxHp += 18; p.hp += 18; }
      if (u.k === 'baseHp') { base.maxHp += 70; base.hp += 70; }
      changed = true;
    } else if (op === 'buy_trait') {
      if (p.traitOwned || p.beans < 140) return;
      p.beans -= 140; p.traitOwned = true; changed = true;
    } else if (op === 'buy_skill') {
      const k = pl.k;
      if (!['s1Lv', 's2Lv', 'ultLv'].includes(k)) return;
      const lv = p[k], cost = 90 + (lv - 1) * 75;
      if (lv >= MAX_SKILL_LV || p.beans < cost) return;
      p.beans -= cost; p[k]++; changed = true;
    } else if (op === 'buy_awaken') {
      const k = pl.k;
      if (!['aw1', 'aw2', 'awUlt'].includes(k)) return;
      const cost = k === 'awUlt' ? 320 : 220;
      if (p[k] || p.beans < cost) return;
      p.beans -= cost; p[k] = true; changed = true;
    } else if (op === 'buy_transcend') {
      const st = getTranscendStatus(p);
      if (p.transcended || !st.ok || p.beans < 1200) return;
      p.beans -= 1200; p.transcended = true; checkEvolutions(p); changed = true;
    } else if (op === 'buy_def') {
      if (pl.kind === 'repair' && p.beans >= 60 && base.hp < base.maxHp) { p.beans -= 60; base.hp = Math.min(base.maxHp, base.hp + 160); changed = true; }
      else if (pl.kind === 'heal' && p.beans >= 50 && p.hp < p.maxHp) { p.beans -= 50; healPlayer(p, p.maxHp, false); changed = true; }
      else if (pl.kind === 'fortify' && p.beans >= 140) { p.beans -= 140; base.maxHp += 150; base.hp += 150; changed = true; }
      else if (pl.kind === 'turret') {
        const tc = 160 + base.turrets * 140;
        if (base.turrets < 8 && p.beans >= tc) { p.beans -= tc; base.turrets++; changed = true; }
      }
    } else if (op === 'buy_overclock') {
      const meta = { dmg: [180, 90], rate: [200, 100], crit: [200, 110], turret: [190, 95] }[pl.k];
      if (!meta) return;
      const lv = p.overclock[pl.k], cost = meta[0] + lv * meta[1];
      if (p.beans < cost) return;
      p.beans -= cost; p.overclock[pl.k]++; changed = true;
    } else if (op === 'toggle_ready') {
      if (!p.artPending) {
        p.ready = !p.ready;
        if (pl.doubleWave !== undefined) p.wantDoubleWave = !!pl.doubleWave;
        changed = true;
        checkAllReadyToNextWave();
      }
    }
    if (changed && isMulti) sendHostSnapshot(true);
    if (changed && p.id === myId) {
      updateSkillLabels(); updateHUD();
      if (state === 'shop') renderShop();
    }
  }

  function checkAllReadyToNextWave() {
    if (!isHost || !isMulti) return;
    if (playerOrder.length === 0) return;
    if (playerOrder.every(id => players[id] && !players[id].artPending && players[id].ready)) {
      const dbl = playerOrder.some(id => players[id] && players[id].wantDoubleWave);
      wave++;
      startWave(dbl);
    } else {
      sendHostSnapshot(true);
      if (state === 'shop') renderShopReadyBar();
    }
  }

  /* 메인 시뮬레이션 업데이트 (호스트 전용) */
  function updatePlayer(p, dt) {
    if (!p) return;
    if (p.dead) {
      if (isMulti && p.reviveTimer > 0) {
        p.reviveTimer -= dt;
        if (p.reviveTimer <= 0) {
          p.dead = false; p.hp = Math.round(p.maxHp * 0.65); p.invul = 2.0;
          p.x = WORLD_W / 2; p.y = WORLD_H / 2 + 90;
          addText(p.x, p.y - 32, `✨ ${p.name} 부활!`, '#6ee7b7', 17, p.id);
        }
      }
      return;
    }

    if (p.jegalTraitVisualTick > 0) p.jegalTraitVisualTick -= dt;
    if (p.comboTimer > 0) { p.comboTimer -= dt; if (p.comboTimer <= 0) { p.combo = 0; p.feverCombo = 0; } }
    if (p.feverTimer > 0) {
      p.feverTimer = Math.max(0, p.feverTimer - dt);
      if (p.feverTimer <= 0) { p.feverCombo = 0; addText(p.x, p.y - 36, '피버 종료', '#cbd5e1', 14, p.id); }
    }
    if (p.blindTimer > 0) p.blindTimer = Math.max(0, p.blindTimer - dt);
    if (p.anim.rollTimer > 0) p.anim.rollTimer = Math.max(0, p.anim.rollTimer - dt);
    if (p.anim.swapPop > 0) p.anim.swapPop = Math.max(0, p.anim.swapPop - dt);
    if (p.anim.drsOpen > 0) p.anim.drsOpen = Math.max(0, p.anim.drsOpen - dt);
    if (p.anim.trailTick > 0) p.anim.trailTick -= dt;
    if (p.s1Cd > 0) p.s1Cd = Math.max(0, p.s1Cd - dt);
    if (p.s2Cd > 0) p.s2Cd = Math.max(0, p.s2Cd - dt);
    if (p.ultCd > 0) p.ultCd = Math.max(0, p.ultCd - dt);
    if (p.invul > 0) p.invul = Math.max(0, p.invul - dt);
    if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);
    if (p.dashCd > 0) p.dashCd = Math.max(0, p.dashCd - dt);
    if (p.moonBarrierTimer > 0) p.moonBarrierTimer = Math.max(0, p.moonBarrierTimer - dt);
    if (p.rapidTimer > 0 && !p.rapidInfinite) p.rapidTimer = Math.max(0, p.rapidTimer - dt);
    if (p.chaosTimer > 0) p.chaosTimer = Math.max(0, p.chaosTimer - dt);

    const hpReg = getEffectiveHpRegen(p);
    if (hpReg > 0 && p.hp < p.maxHp) {
      p.playerRegenTick -= dt;
      if (p.playerRegenTick <= 0) { p.playerRegenTick = 1.0; healPlayer(p, hpReg, true); }
    } else p.playerRegenTick = Math.min(p.playerRegenTick, 0.25);

    const as = p.id === myId ? autoSkill : p.input.autoSkill;
    if (as.s1 && p.s1Cd <= 0) useSkill1(p);
    if (as.s2 && p.s2Cd <= 0) useSkill2(p);
    if (as.ult && p.ultCd <= 0) triggerUlt(p);

    if (p.anim.spinTimer > 0) {
      p.anim.spinTimer = Math.max(0, p.anim.spinTimer - dt);
      const prog = 1 - p.anim.spinTimer / Math.max(0.01, p.anim.spinDur);
      p.anim.spinRot = (1 - Math.pow(1 - prog, 2.3)) * p.anim.spinTotal;
      p.anim.tireTick -= dt;
      if (p.anim.tireTick <= 0 && p.char.id === 'kimi') {
        p.anim.tireTick = 0.024;
        const ang = p.facingAng + p.anim.spinRot, cos = Math.cos(ang), sin = Math.sin(ang);
        addTireMark(p.x + (-18 * cos + 19 * sin), p.y + (-18 * sin - 19 * cos), ang, 12, 0.62);
        addTireMark(p.x + (-18 * cos - 19 * sin), p.y + (-18 * sin + 19 * cos), ang, 12, 0.62);
        if (Math.random() < 0.6) addAfterimage(p.x, p.y, 'kimi', ang, '#f59e0b', 0.2, p.id);
      }
      if (p.anim.spinTimer <= 0) p.anim.spinRot = 0;
    }

    if (p.char.id === 'yucheon' && p.transcended && p.rapidInfinite) {
      p.rapidMissileCd -= dt;
      if (p.rapidMissileCd <= 0 && enemies.length > 0) {
        p.rapidMissileCd = 1.6;
        const { dmg, crit } = calcDamage(p, 1.6 * getSkillPowerMult(p));
        spawnPlayerBullet(p, getAimAngle(p), 540, dmg, crit, null, { homing: 0.14, splash: 60 * getSkillRangeMult(p), emoji: '🚀', color: '#f472b6', fromSkill: true });
      }
    }

    // 이동 / 대시
    if (p.dashMove) {
      const dm = p.dashMove;
      dm.life -= dt;
      p.x = clamp(p.x + Math.cos(dm.ang) * dm.spd * dt, p.r, WORLD_W - p.r);
      p.y = clamp(p.y + Math.sin(dm.ang) * dm.spd * dt, p.r, WORLD_H - p.r);
      if (dm.type === 'an_jump') p.anim.jumpZ = Math.sin(clamp(1 - dm.life / dm.maxLife, 0, 1) * Math.PI) * 86;
if (dm.type === 'bae_truck') {
        p.facingAng = dm.ang;
        enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= 44 * 1.4 + e.r) { pushEnemy(e, dm.ang, 160 * dt); damageEnemy(e, Math.round(dm.dmg * 0.25), false, { slow: dm.aw2 ? 2.0 : 0, fromSkill: true, color: '#6ee7b7', ownerId: p.id }); } });
        if (dm.aw2) { dm.flameTick -= dt; if (dm.flameTick <= 0) { dm.flameTick = 0.08; flames.push({ ownerId: p.id, x: p.x, y: p.y, r: 34 * 1.4 * getSkillRangeMult(p), dmg: Math.round(dm.dmg * 0.25), life: 3.0, maxLife: 3.0, tick: 0 }); } }
      }
      if (dm.type === 'kimi_drs') {
        p.facingAng = dm.ang;
        if (Math.random() < 0.85) addAfterimage(p.x, p.y, 'kimi', dm.ang, '#ef4444', 0.18, p.id);
        enemies.forEach(e => {
          if (!e.dead && !dm.hitSet.has(e.id) && dist(p.x, p.y, e.x, e.y) <= dm.hitRadius + e.r) {
            dm.hitSet.add(e.id); pushEnemy(e, dm.ang, 75);
            damageEnemy(e, dm.dmg, true, { burn: hasKimiPart('flame_sidepod', p) ? 2.5 : 0, fromSkill: true, ownerId: p.id });
            if (dm.tr) enemies.forEach(o => { if (!o.dead && o !== e && dist(e.x, e.y, o.x, o.y) <= 85 * getSkillRangeMult(p)) damageEnemy(o, Math.round(dm.dmg * 0.5), false, { color: '#fb923c', ownerId: p.id }); });
          }
        });
      }
      if (dm.type === 'moon_crime') {
        enemies.forEach(e => { if (!e.dead && !dm.hitSet.has(e.id) && dist(p.x, p.y, e.x, e.y) <= 46 + e.r) { dm.hitSet.add(e.id); damageEnemy(e, dm.dmg, true, { qrScan: true, stun: 0.7, fromSkill: true, ownerId: p.id }); } });
      }
      if (dm.life <= 0) {
        p.dashMove = null;
        if (dm.type === 'yucheon_roll') {
          const pool = enemies.filter(e => !e.dead).sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y));
          for (let i = 0; i < dm.poopCount; i++) {
            const t = pool.length > 0 ? pool[i % pool.length] : null;
            const a = t ? Math.atan2(t.y - p.y, t.x - p.x) : p.facingAng + Math.PI + rand(-0.4, 0.4);
            spawnPlayerBullet(p, a, 500, calcDamage(p, 1.8 * (1 + (dm.lv - 1) * 0.25) * getSkillPowerMult(p)).dmg, false, null, { emoji: '💩', color: '#92400e', poop: true, poopAw2: dm.aw2, poopTr: dm.tr, splash: dm.tr ? 115 * getSkillRangeMult(p) : 0, r: 9, fromSkill: true });
          }
        } else if (dm.type === 'bae_truck') trucks.push({ ownerId: p.id, x: p.x, y: p.y, ang: dm.ang, spd: 640, dmg: dm.dmg, tr: dm.tr, aw2: dm.aw2, life: 2.0, hitSet: new Set() });
        else if (dm.type === 'kimi_drs' && dm.aw1) {
          const er = 125 * getSkillRangeMult(p); addShockwave(p.x, p.y, er, '#fde047', 0.34, 12, p.id);
          enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= er + e.r) damageEnemy(e, Math.round(dm.dmg * 0.8), true, { fromSkill: true, ownerId: p.id }); });
        } else if (dm.type === 'an_jump') {
          p.anim.jumpZ = 0; addShockwave(p.x, p.y, dm.boomR, '#fef08a', 0.4, 14, p.id); addBurst(p.x, p.y, '#fef08a', 24, 220, p.id);
          enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= dm.boomR + e.r) { pushEnemy(e, Math.atan2(e.y - p.y, e.x - p.x), 90); damageEnemy(e, dm.dmg, true, { fromSkill: true, ownerId: p.id }); } });
          if (dm.tr) spawnAnHomingLights(p, p.x, p.y, Math.round(dm.dmg * 0.7));
          emitSfx('boom', p.id);
        }
      }
    } else {
      let mx = 0, my = 0;
      if (p.id === myId) {
        if (keys.KeyW || keys.ArrowUp) my -= 1; if (keys.KeyS || keys.ArrowDown) my += 1;
        if (keys.KeyA || keys.ArrowLeft) mx -= 1; if (keys.KeyD || keys.ArrowRight) mx += 1;
      } else {
        mx = p.input.mx || 0; my = p.input.my || 0;
      }
      const spd = getEffectiveSpeed(p);
      if (p.char.id === 'kimi') {
        const kv = p.kimiVel;
        const hasInput = mx !== 0 || my !== 0;
        const gripMul = hasKimiPart('slick_tires', p) ? 1.32 : 1.0;
        const isDrifting = p.anim.spinTimer > 0;
        if (hasInput) {
          const len = Math.hypot(mx, my), targetAng = Math.atan2(my / len, mx / len), diff = angleDiff(targetAng, p.facingAng);
          const turnRate = (isDrifting ? 11.5 : 7.8) * (hasKimiPart('active_susp', p) ? 1.18 : 1.0);
          kv.angVel += (clamp(diff * turnRate, -8.5, 8.5) - kv.angVel) * Math.min(1, dt * 14);
          p.facingAng += kv.angVel * dt;
          const accel = spd * (p.overdriveTimer > 0 ? 4.4 : 3.4) * Math.max(0.28, Math.cos(diff * 0.65));
          kv.vx += Math.cos(p.facingAng) * accel * dt; kv.vy += Math.sin(p.facingAng) * accel * dt;
          const fx = Math.cos(p.facingAng), fy = Math.sin(p.facingAng), rx = -fy, ry = fx;
          const fSpd = kv.vx * fx + kv.vy * fy, lSpd = kv.vx * rx + kv.vy * ry;
          const nextL = lSpd * Math.exp(-(isDrifting ? 2.4 : 5.8 * gripMul) * dt);
          kv.vx = fx * fSpd + rx * nextL; kv.vy = fy * fSpd + ry * nextL;
          const maxV = spd * (p.overdriveTimer > 0 ? 1.24 : 1.12), curV = Math.hypot(kv.vx, kv.vy);
          if (curV > maxV) { kv.vx = (kv.vx / curV) * maxV; kv.vy = (kv.vy / curV) * maxV; }
        } else {
          const damp = Math.exp(-(isDrifting ? 1.8 : 4.2 * gripMul) * dt);
          kv.vx *= damp; kv.vy *= damp; kv.angVel *= Math.exp(-9 * dt);
        }
        p.x = clamp(p.x + kv.vx * dt, p.r, WORLD_W - p.r);
        p.y = clamp(p.y + kv.vy * dt, p.r, WORLD_H - p.r);
      } else if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        p.x = clamp(p.x + (mx / len) * spd * dt, p.r, WORLD_W - p.r);
        p.y = clamp(p.y + (my / len) * spd * dt, p.r, WORLD_H - p.r);
      }
    }

if (p.char.id === 'kimi') {
      if (hasKimiPart('diffuser', p)) enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= 115 + e.r) { const pa = Math.atan2(p.y - e.y, p.x - e.x); e.x += Math.cos(pa) * (e.boss ? 22 : 72) * dt; e.y += Math.sin(pa) * (e.boss ? 22 : 72) * dt; } });
      const bumpR = p.r + (p.overdriveTimer > 0 && p.transcended ? 42 : 26) + (hasKimiPart('drs_wing', p) ? 16 : 0);
      const wingMul = (hasKimiPart('front_wing', p) ? 1.4 : 1.0) * (hasKimiPart('v12_engine', p) ? 1.35 : 1.0);
      const earlyBumpMul = wave <= 5 ? 1.35 : 1.0;
      const bumpInterval = hasKimiPart('active_susp', p) ? 0.13 : 0.20;
      enemies.forEach(e => {
        if (!e.dead && gameTime - (p.kimiBumpCd.get(e.id) || 0) >= bumpInterval && dist(p.x, p.y, e.x, e.y) <= bumpR + e.r) {
          p.kimiBumpCd.set(e.id, gameTime);
          const { dmg, crit } = calcDamage(p, 2.2 * earlyBumpMul * wingMul * (getEffectiveSpeed(p) / 260));
          pushEnemy(e, Math.atan2(e.y - p.y, e.x - p.x), hasKimiPart('active_susp', p) ? 52 : 70);
          if (!e.boss) e.stun = Math.max(e.stun || 0, 0.25);
          damageEnemy(e, dmg, crit, { slow: hasKimiPart('brake_duct', p) ? 2.0 : 0, slowAmt: 0.35, burn: hasKimiPart('flame_sidepod', p) ? 2.5 : 0, ownerId: p.id });
        }
      });
    }

    // 유천식 인공위성
    const activeW = getActiveWeapon(p);
    if (activeW && activeW.satellite) {
      const evo = isWeaponEvolved(activeW, p);
      const satCount = evo ? 5 : 3, satSpeed = evo ? 4.2 : 2.6, satRadius = evo ? 98 : 84;
      p.satAngle += satSpeed * dt;
      for (let i = 0; i < satCount; i++) {
        const oa = p.satAngle + (Math.PI * 2 * i) / satCount;
        const ox = p.x + Math.cos(oa) * satRadius, oy = p.y + Math.sin(oa) * satRadius;
        enemies.forEach(e => {
          if (e.dead) return;
          const last = p.satHitCd.get(e.id) || 0;
          if (gameTime - last >= 0.32 && dist(ox, oy, e.x, e.y) <= e.r + 19) {
            p.satHitCd.set(e.id, gameTime);
            const { dmg, crit } = calcDamage(p, evo ? 1.75 : 1.45);
            damageEnemy(e, dmg, crit, { color: evo ? '#e879f9' : '#38bdf8', ownerId: p.id });
            addBurst(ox, oy, '#38bdf8', 4, 80, p.id);
          }
        });
      }
      if (evo && enemies.length > 0) {
        p.satStrikeCd -= dt;
        if (p.satStrikeCd <= 0) {
          p.satStrikeCd = 3.5;
          const st = strongestEnemy();
          if (st) {
            const sr = 115; emitSfx('boom', p.id); if (p.id === myId) triggerScreenShake(6, 0.2);
            addShockwave(st.x, st.y, sr, '#38bdf8', 0.45, 14, p.id);
            addBurst(st.x, st.y, '#7dd3fc', 24, 220, p.id);
            emitBeam(p, [{ x1: st.x, y1: -40, x2: st.x, y2: st.y }], 28, 0.38, '#38bdf8', 'laser');
            addText(st.x, st.y - st.r - 22, '🛰️ 궤도 타격!', '#7dd3fc', 18, p.id);
            const { dmg, crit } = calcDamage(p, 3.6, true);
            enemies.forEach(e => { if (!e.dead && dist(st.x, st.y, e.x, e.y) <= sr + e.r) damageEnemy(e, dmg, crit, { stun: 0.5, color: '#38bdf8', ownerId: p.id }); });
          }
        }
      }
    }

    if (!p.char.noWeapon) {
      p.fireTimer -= dt;
      if (p.fireTimer <= 0 && enemies.length > 0) { p.fireTimer = 1 / getEffectiveAttackRate(p); fireWeapon(p); }
    }
    if (p.char.id === 'robo' && p.transcended && p.weapon.id === 'base' && enemies.length > 0) {
      p.roboMk69MissileCd -= dt;
      if (p.roboMk69MissileCd <= 0) { p.roboMk69MissileCd = 1.4; spawnPlayerBullet(p, getAimAngle(p), 540, calcDamage(p, 2.1).dmg, true, null, { homing: 0.14, splash: 65, emoji: '🚀', color: '#38bdf8' }); }
      p.roboMk69LaserCd -= dt;
      if (p.roboMk69LaserCd <= 0) {
        p.roboMk69LaserCd = 3.2; const segs = buildBouncingSegments(p.x, p.y, getAimAngle(p), 1);
        emitBeam(p, segs, 12, 0.25, '#38bdf8', 'laser');
        const d = calcDamage(p, 2.8).dmg;
        segs.forEach(sg => enemies.forEach(e => { if (!e.dead && distToSeg(e.x, e.y, sg.x1, sg.y1, sg.x2, sg.y2) < e.r + 12) damageEnemy(e, d, true, { ownerId: p.id }); }));
      }
    }
    if (hasArt('yc_formula', p)) { p.artRegenTick -= dt; if (p.artRegenTick <= 0) { p.artRegenTick = 1.0; healPlayer(p, Math.max(1, p.maxHp * 0.0069), true); } }
    if (hasArt('tesla_coil', p) && enemies.length > 0) {
      p.artTeslaTick -= dt;
      if (p.artTeslaTick <= 0) {
        p.artTeslaTick = 1.8; const d = calcDamage(p, 1.3).dmg;
        enemies.filter(e => !e.dead).slice(0, 3).forEach(e => {
          chainLines.push({ x1: p.x, y1: p.y, x2: e.x, y2: e.y, color: '#c084fc', life: 0.22, maxLife: 0.22, type: 'bolt', ownerId: p.id });
          if (isMulti) netQueueFx({ k: 'chain', x1: Math.round(p.x), y1: Math.round(p.y), x2: Math.round(e.x), y2: Math.round(e.y), c: '#c084fc', ty: 'bolt', o: p.id });
          damageEnemy(e, d, false, { ownerId: p.id }); p.beans += 1;
        });
      }
    }
    if (hasArt('love_whip', p)) {
      if (!p.hawk.active) { p.hawk.active = true; p.hawk.x = p.x; p.hawk.y = p.y - 36; }
      const wt = weakestEnemy();
      if (wt) {
        const ha = Math.atan2(wt.y - p.hawk.y, wt.x - p.hawk.x); p.hawk.ang = ha;
        p.hawk.x += Math.cos(ha) * 380 * dt; p.hawk.y += Math.sin(ha) * 380 * dt; p.hawk.biteCd -= dt;
        if (p.hawk.biteCd <= 0 && dist(p.hawk.x, p.hawk.y, wt.x, wt.y) <= wt.r + 20) {
          p.hawk.biteCd = 0.55; const { dmg, crit } = calcDamage(p, 1.45);
          damageEnemy(wt, dmg, crit, { color: '#f43f5e', ownerId: p.id }); addBurst(wt.x, wt.y, '#fde047', 5, 110, p.id);
        }
      } else {
        const oa = gameTime * 2.2; p.hawk.x += (p.x + Math.cos(oa) * 58 - p.hawk.x) * 4 * dt; p.hawk.y += (p.y + Math.sin(oa) * 58 - p.hawk.y) * 4 * dt; p.hawk.ang = oa + Math.PI / 2;
      }
    } else p.hawk.active = false;

    if (p.luwakStream) {
      p.luwakStream.life -= dt; p.luwakStream.tick -= dt;
      if (p.luwakStream.tick <= 0) {
        p.luwakStream.tick = 0.16; const ang = getAimAngle(p);
        enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= p.luwakStream.range + e.r && Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), ang)) <= p.luwakStream.arc / 2) { if (p.aw2 || p.transcended) e.exposureJegal = Math.min(6, e.exposureJegal + (p.transcended ? 0.45 : 0.25)); damageEnemy(e, p.luwakStream.dmg, false, { slow: 0.5, fromSkill: true, color: '#f59e0b', ownerId: p.id }); } });
      }
      if (p.luwakStream.life <= 0) p.luwakStream = null;
    }
    if (p.luwakStormTimer > 0) {
      p.luwakStormTimer -= dt; p.luwakStormTick -= dt;
      if (p.luwakStormTick <= 0) {
        p.luwakStormTick = 0.38; const r = (210 + (p.ultLv - 1) * 30) * getSkillRangeMult(p);
        const { dmg } = calcDamage(p, 1.35 * (1 + (p.ultLv - 1) * 0.28) * getSkillPowerMult(p) * (p.transcended ? (1 + Math.min(2.5, p.beans / 500)) : 1));
        addShockwave(p.x, p.y, r, '#b45309', 0.35, 10, p.id); healPlayer(p, Math.max(3, Math.round(p.maxHp * 0.03)), true); base.hp = Math.min(base.maxHp, base.hp + base.maxHp * 0.02);
        enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= r + e.r) { damageEnemy(e, dmg, false, { slow: 1.0, atkDown: 1.2, fromSkill: true, color: '#fbbf24', ownerId: p.id }); if (p.awUlt) damageEnemy(e, Math.round(dmg * 0.45), false, { color: '#f97316', ownerId: p.id }); } });
      }
    }
    if (p.kimCombo) {
      p.kimCombo.tick -= dt;
      if (p.kimCombo.tick <= 0) {
        p.kimCombo.tick = 0.045; const a = getAimAngle(p) + rand(-0.22, 0.22);
        emitPole(p, a, p.kimCombo.len, 18, 0.14, '#fde047');
        enemies.forEach(e => { if (!e.dead && distToSeg(e.x, e.y, p.x, p.y, p.x + Math.cos(a) * p.kimCombo.len, p.y + Math.sin(a) * p.kimCombo.len) < e.r + 18) damageEnemy(e, Math.round(p.kimCombo.dmg), false, { fromSkill: true, color: '#fde047', ownerId: p.id }); });
        if (--p.kimCombo.count <= 0) { addShockwave(p.x, p.y, Math.min(p.kimCombo.len, 420), '#fde047', 0.45, 16, p.id); enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= p.kimCombo.len + e.r) damageEnemy(e, Math.round(p.kimCombo.sweepDmg), true, { stun: 1.0, fromSkill: true, ownerId: p.id }); }); emitSfx('boom', p.id); p.kimCombo = null; }
      }
    }
    if (p.cocktailFountainTimer > 0) {
      p.cocktailFountainTimer -= dt; p.cocktailFountainTick -= dt; healPlayer(p, p.maxHp * 0.045 * dt, false);
      if (p.cocktailFountainTick <= 0) { p.cocktailFountainTick = p.transcended ? 0.2 : 0.36; spawnCocktailBullet(p, p.x, p.y, Math.random() * Math.PI * 2, rand(260, 420), calcDamage(p, 1.5 * getSkillPowerMult(p)).dmg, 88 * getSkillRangeMult(p), 0.5, !!p.transcended); }
    }
if (p.orbitalLaser) {
      const ol = p.orbitalLaser;
      const dAng = Math.min(ol.rotSpeed * dt, Math.PI * 2 - ol.rotated);
      if (ol.tickAng === undefined) ol.tickAng = ol.ang; // 틱 시작 각도 기록
      ol.ang += dAng;
      ol.rotated += dAng;
      ol.tick -= dt;
      const done = ol.rotated >= Math.PI * 2 - 1e-6;
      if (ol.tick <= 0 || done) {
        ol.tick = 0.08;
        const startAng = ol.tickAng;
        const sweep = Math.max(0.0001, ol.ang - startAng);
        ol.tickAng = ol.ang;
        const len = Math.hypot(WORLD_W, WORLD_H) + 200;
        const halfW = ol.w * 0.78;
        for (let k = 0; k < ol.count; k++) {
          const base = (Math.PI * 2 * k) / ol.count;
          const a1 = startAng + base;
          const a2 = ol.ang + base;
          const x1 = p.x + Math.cos(a1) * len, y1 = p.y + Math.sin(a1) * len;
          const x2 = p.x + Math.cos(a2) * len, y2 = p.y + Math.sin(a2) * len;
          enemies.forEach(e => {
            if (e.dead) return;
            const dToCenter = Math.hypot(e.x - p.x, e.y - p.y);
            const hitLine = distToSeg(e.x, e.y, p.x, p.y, x1, y1) < halfW + e.r || distToSeg(e.x, e.y, p.x, p.y, x2, y2) < halfW + e.r;
            let hitSweep = false;
            if (!hitLine && dToCenter <= len + e.r) {
              const eAng = Math.atan2(e.y - p.y, e.x - p.x);
              let diff = (eAng - a1) % (Math.PI * 2);
              if (diff < 0) diff += Math.PI * 2;
              const padAng = Math.atan2(halfW + e.r, Math.max(1, dToCenter));
              hitSweep = diff <= sweep + padAng || diff >= Math.PI * 2 - padAng;
            }
            if (hitLine || hitSweep) {
              e.orbitalHits++;
              const { dmg, crit } = calcDamage(p, ol.dmgMul * (p.transcended ? (1 + Math.min(2.0, e.orbitalHits * 0.2)) : 1));
              damageEnemy(e, dmg, crit, { fromSkill: true, color: crit ? '#fde047' : '#7dd3fc', ownerId: p.id });
            }
          });
        }
      }
      if (done) p.orbitalLaser = null;
    }
    
    if (p.overdriveTimer > 0) {
      p.overdriveTimer -= dt; p.overdriveTick -= dt; p.overdriveTrailTick -= dt;
      if (p.overdriveTrailTick <= 0 && p.awUlt) { p.overdriveTrailTick = 0.12; flames.push({ ownerId: p.id, x: p.x, y: p.y, r: 34 * getSkillRangeMult(p), dmg: Math.round(getEffectiveDamageBase(p) * 0.65), life: 3.0, maxLife: 3.0, tick: 0 }); }
      if (p.overdriveTick <= 0) {
        p.overdriveTick = 0.42; const r = (125 + (p.ultLv - 1) * 28) * getSkillRangeMult(p);
        const mul = 2.0 * (1 + (p.ultLv - 1) * 0.28) * getSkillPowerMult(p) * (hasKimiPart('twin_turbo', p) ? 1.65 : 1);
        addShockwave(p.x, p.y, r, '#ef4444', 0.3, 10, p.id);
        enemies.forEach(e => { if (!e.dead && dist(p.x, p.y, e.x, e.y) <= r + e.r) { const { dmg, crit } = calcDamage(p, mul); damageEnemy(e, dmg, crit, { bossMul: p.awUlt ? 1.55 : 1, fromSkill: true, ownerId: p.id }); } });
      }
    }
  }

  /* 클라이언트 전용 경량 시각화 스텝 (서버 스냅샷 사이 60fps 유지) */
  function updateClientVisuals(dt) {
    gameTime += dt;
    if (screenFlash > 0) screenFlash = Math.max(0, screenFlash - dt * 1.4);
    if (screenShakeTimer > 0) { screenShakeTimer -= dt; if (screenShakeTimer <= 0) screenShake = 0; }
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      if (b.life !== null) b.life -= dt;
      if (b.boomerang) {
        b.boomTime += dt;
        if (!b.returnPhase && b.boomTime >= 0.42) b.returnPhase = true;
        if (b.returnPhase && players[b.ownerId]) {
          const own = players[b.ownerId], pa = Math.atan2(own.y - b.y, own.x - b.x), spd = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(pa) * spd; b.vy = Math.sin(pa) * spd;
        }
      } else if (b.homing && enemies.length > 0) {
        const t = nearestEnemy(b.x, b.y);
        if (t) {
          const curA = Math.atan2(b.vy, b.vx), tgtA = Math.atan2(t.y - b.y, t.x - b.x), spd = Math.hypot(b.vx, b.vy);
          const na = curA + clamp(angleDiff(tgtA, curA), -b.homing * 14 * dt, b.homing * 14 * dt);
          b.vx = Math.cos(na) * spd; b.vy = Math.sin(na) * spd;
        }
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.flame && b.maxLife) {
        const prog = clamp(1 - b.life / b.maxLife, 0, 1);
        b.vx *= Math.exp(-1.15 * dt); b.vy *= Math.exp(-1.15 * dt);
        b.r = b.flameStartR + prog * (b.roasterEvo ? 30 : 22) * (b.sizeMul || 1);
      }
      if ((b.life !== null && b.life <= 0) || b.x < -120 || b.x > WORLD_W + 120 || b.y < -120 || b.y > WORLD_H + 120) bullets.splice(i, 1);
    }
    stepVisualEffects(dt);
    // 입력 패킷 ~20Hz 전송
    if (isMulti && !isHost) {
      net.inputTimer += dt;
      if (net.inputTimer >= 0.05) {
        net.inputTimer = 0;
        let mx = 0, my = 0;
        if (keys.KeyW || keys.ArrowUp) my -= 1; if (keys.KeyS || keys.ArrowDown) my += 1;
        if (keys.KeyA || keys.ArrowLeft) mx -= 1; if (keys.KeyD || keys.ArrowRight) mx += 1;
        const me = getMe();
        netSendToHost({
          t: 'in', mx, my,
          aimAng: me ? +Math.atan2(mouse.y - me.y, mouse.x - me.x).toFixed(2) : 0,
          autoAim, autoSkill
        });
      }
    }
  }

  function stepVisualEffects(dt) {
    for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.smoke) { p.r += 24 * dt; p.vx *= 0.94; p.vy *= 0.94; } if (p.paper) { p.rot += p.vrot * dt; p.vx *= 0.95; p.vy += 80 * dt; } if (p.life <= 0) particles.splice(i, 1); }
    for (let i = floatTexts.length - 1; i >= 0; i--) { const t = floatTexts[i]; t.y -= 36 * dt; t.life -= dt; if (t.life <= 0) floatTexts.splice(i, 1); }
    for (let i = slashes.length - 1; i >= 0; i--) { slashes[i].life -= dt; if (slashes[i].life <= 0) slashes.splice(i, 1); }
    for (let i = poles.length - 1; i >= 0; i--) { poles[i].life -= dt; if (poles[i].life <= 0) poles.splice(i, 1); }
    for (let i = beams.length - 1; i >= 0; i--) { beams[i].life -= dt; if (beams[i].life <= 0) beams.splice(i, 1); }
    for (let i = shockwaves.length - 1; i >= 0; i--) { const sw = shockwaves[i]; sw.life -= dt; sw.r = sw.maxR * (1 - sw.life / sw.maxLife); if (sw.life <= 0) shockwaves.splice(i, 1); }
    for (let i = qrLines.length - 1; i >= 0; i--) { qrLines[i].life -= dt; if (qrLines[i].life <= 0) qrLines.splice(i, 1); }
    for (let i = chainLines.length - 1; i >= 0; i--) { chainLines[i].life -= dt; if (chainLines[i].life <= 0) chainLines.splice(i, 1); }
    for (let i = afterimages.length - 1; i >= 0; i--) { afterimages[i].life -= dt; if (afterimages[i].life <= 0) afterimages.splice(i, 1); }
    for (let i = tireMarks.length - 1; i >= 0; i--) { tireMarks[i].life -= dt; if (tireMarks[i].life <= 0) tireMarks.splice(i, 1); }
    for (let i = scorchMarks.length - 1; i >= 0; i--) { scorchMarks[i].life -= dt; if (scorchMarks[i].life <= 0) scorchMarks.splice(i, 1); }
    for (let i = muzzleFlashes.length - 1; i >= 0; i--) { muzzleFlashes[i].life -= dt; if (muzzleFlashes[i].life <= 0) muzzleFlashes.splice(i, 1); }
    for (let i = casings.length - 1; i >= 0; i--) { const c = casings[i]; c.life -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vz -= 420 * dt; c.z += c.vz * dt; if (c.z < 0) { c.z = 0; c.vz = Math.abs(c.vz) * 0.45; } c.rot += c.vrot * dt; if (c.life <= 0) casings.splice(i, 1); }
  }

  function update(dt) {
    if (!isHost && isMulti) {
      if (state === 'play') updateClientVisuals(dt);
      return;
    }
    if (state !== 'play' || !getMe()) return;
    gameTime += dt;
    if (baseHitCd > 0) baseHitCd -= dt;
    if (screenFlash > 0) screenFlash = Math.max(0, screenFlash - dt * 1.4);
    if (screenShakeTimer > 0) { screenShakeTimer -= dt; if (screenShakeTimer <= 0) screenShake = 0; }

    const baseReg = getEffectiveBaseRegen();
    if (baseReg > 0 && base.hp < base.maxHp) base.hp = Math.min(base.maxHp, base.hp + baseReg * dt);

    for (let i = pendingActions.length - 1; i >= 0; i--) {
      pendingActions[i].delay -= dt;
      if (pendingActions[i].delay <= 0) { const fn = pendingActions[i].fn; pendingActions.splice(i, 1); fn(); }
    }

    // 모든 플레이어 개별 업데이트
    playerOrder.forEach(id => updatePlayer(players[id], dt));

    // 루왁캡슐
    for (let i = capsules.length - 1; i >= 0; i--) {
      const c = capsules[i];
      c.life -= dt; if (c.arm > 0) c.arm -= dt;
      const triggered = c.arm <= 0 && enemies.some(e => !e.dead && dist(c.x, c.y, e.x, e.y) <= e.r + 24);
      if (triggered || c.life <= 0) {
        if (triggered || c.mini) explodeLuwakCapsule(c);
        capsules.splice(i, 1);
      }
    }

    // 전기 철조망 (아무나 보유 시 거점 방어)
    const fenceOwner = playerOrder.map(id => players[id]).find(p => hasArt('electric_fence', p));
    if (fenceOwner && enemies.length > 0) {
      electricFenceTick -= dt;
      if (electricFenceTick <= 0) {
        electricFenceTick = 0.75;
        const fenceR = base.r + 125;
        const { dmg } = calcDamage(fenceOwner, 0.95);
        enemies.forEach(e => {
          if (!e.dead && dist(base.x, base.y, e.x, e.y) <= fenceR + e.r) {
            chainLines.push({ x1: base.x, y1: base.y, x2: e.x, y2: e.y, color: '#67e8f9', life: 0.2, maxLife: 0.2, type: 'bolt', ownerId: fenceOwner.id });
            if (isMulti) netQueueFx({ k: 'chain', x1: Math.round(base.x), y1: Math.round(base.y), x2: Math.round(e.x), y2: Math.round(e.y), c: '#67e8f9', ty: 'bolt', o: fenceOwner.id });
            damageEnemy(e, dmg, false, { shock: 1.5, color: '#67e8f9', ownerId: fenceOwner.id });
          }
        });
      }
    }

    // 자동 방어 터렛
    if (base.turrets > 0 && enemies.length > 0) {
      const turretOc = playerOrder.reduce((a, id) => a + (players[id] ? players[id].overclock.turret : 0), 0);
      base.turretTimer -= dt;
      if (base.turretTimer <= 0) {
        base.turretTimer = Math.max(0.25, 0.72 / (1 + turretOc * 0.12));
        const hostP = getMe();
        for (let i = 0; i < base.turrets; i++) {
          const a = gameTime * 1.4 + (Math.PI * 2 * i) / base.turrets;
          const tx = base.x + Math.cos(a) * (base.r + 22), ty = base.y + Math.sin(a) * (base.r + 22);
          const t = nearestEnemy(tx, ty);
          if (t && hostP) spawnPlayerBullet(hostP, Math.atan2(t.y - ty, t.x - tx), 680, Math.round((16 + wave * 3) * (1 + turretOc * 0.2)), false, null, { x: tx, y: ty, color: '#38bdf8', r: 4.5 });
        }
      }
    }
    const steamOwner = playerOrder.map(id => players[id]).find(p => hasArt('steam_nozzle', p));
    if (steamOwner) {
      base.steamTimer = (base.steamTimer || 0) - dt;
      if (base.steamTimer <= 0 && enemies.length > 0) {
        base.steamTimer = 4.0; addShockwave(base.x, base.y, 170, '#e2e8f0', 0.42, 12, steamOwner.id);
        const d = calcDamage(steamOwner, 1.8).dmg;
        enemies.forEach(e => { if (!e.dead && dist(base.x, base.y, e.x, e.y) <= 170 + e.r) damageEnemy(e, d, false, { slow: 1.5, burn: 2.0, ownerId: steamOwner.id }); });
      }
    }

    // 오브젝트 업데이트
for (let i = trucks.length - 1; i >= 0; i--) {
      const tr = trucks[i]; tr.life -= dt; tr.x += Math.cos(tr.ang) * tr.spd * dt; tr.y += Math.sin(tr.ang) * tr.spd * dt;
      const own = getPlayer(tr.ownerId);
      enemies.forEach(e => { if (!e.dead && dist(tr.x, tr.y, e.x, e.y) <= 42 * 1.4 + e.r) { if (tr.tr) pushEnemy(e, tr.ang, tr.spd * dt * 0.88); if (!tr.hitSet.has(e.id)) { tr.hitSet.add(e.id); damageEnemy(e, tr.dmg, true, { slow: tr.aw2 ? 2.5 : 0, fromSkill: true, ownerId: tr.ownerId }); } } });
      const hitWall = tr.x < 10 || tr.x > WORLD_W - 10 || tr.y < 10 || tr.y > WORLD_H - 10;
      if (hitWall || tr.life <= 0) {
        if (hitWall && tr.tr) { const er = 175 * getSkillRangeMult(own); emitSfx('boom', tr.ownerId); addShockwave(tr.x, tr.y, er, '#f97316', 0.45, 16, tr.ownerId); enemies.forEach(e => { if (!e.dead && dist(tr.x, tr.y, e.x, e.y) <= er + e.r) damageEnemy(e, Math.round(tr.dmg * 1.4), true, { stun: 0.7, fromSkill: true, ownerId: tr.ownerId }); }); }
        trucks.splice(i, 1);
      }
    }
for (let i = flames.length - 1; i >= 0; i--) { const f = flames[i]; f.life -= dt; f.tick -= dt; if (f.tick <= 0) { f.tick = 0.35; enemies.forEach(e => { if (!e.dead && dist(f.x, f.y, e.x, e.y) <= f.r + e.r) damageEnemy(e, f.dmg, false, { burn: 2.0, color: '#fb923c', ownerId: f.ownerId }); }); } if (f.life <= 0) flames.splice(i, 1); }
    for (let i = puddles.length - 1; i >= 0; i--) {
      const pd = puddles[i]; pd.life -= dt; pd.tick -= dt; if (pd.grow) pd.r = Math.min(240, pd.r + 22 * dt);
      if (pd.tick <= 0) { pd.tick = 0.35; enemies.forEach(e => { if (!e.dead && dist(pd.x, pd.y, e.x, e.y) <= pd.r + e.r) { if (pd.exposureStack) e.exposureHwang += 0.35; damageEnemy(e, pd.dmg, false, { slow: 0.6, slowAmt: pd.slowAmt || 0.45, vuln: (pd.type === 'poop' || pd.type === 'light') ? 0.65 : 0, vulnAmt: 0.32, color: pd.type === 'poop' ? '#d97706' : (pd.type === 'light' ? '#fef08a' : '#34d399'), ownerId: pd.ownerId }); } }); }
      if (pd.life <= 0) puddles.splice(i, 1);
    }
    for (let i = blackholes.length - 1; i >= 0; i--) {
      const bh = blackholes[i]; bh.life -= dt; bh.tick -= dt;
      enemies.forEach(e => { if (!e.dead && dist(bh.x, bh.y, e.x, e.y) < bh.r) { const a = Math.atan2(bh.y - e.y, bh.x - e.x); e.x += Math.cos(a) * (e.boss ? 40 : 120) * dt; e.y += Math.sin(a) * (e.boss ? 40 : 120) * dt; e.atkDown = Math.max(e.atkDown, 0.5); } });
      if (bh.tick <= 0) { bh.tick = 0.4; enemies.forEach(e => { if (!e.dead && dist(bh.x, bh.y, e.x, e.y) < bh.r * 0.65) damageEnemy(e, bh.dmg, false, { fromSkill: true, color: '#c084fc', ownerId: bh.ownerId }); }); }
      if (bh.life <= 0) blackholes.splice(i, 1);
    }
    for (let i = grenades.length - 1; i >= 0; i--) {
      const g = grenades[i]; g.life -= dt;
      enemies.forEach(e => { if (!e.dead && dist(g.x, g.y, e.x, e.y) < g.lureR) { const a = Math.atan2(g.y - e.y, g.x - e.x); e.x += Math.cos(a) * (e.boss ? 35 : 95) * dt; e.y += Math.sin(a) * (e.boss ? 35 : 95) * dt; } });
      if (g.life <= 0) {
        emitSfx('boom', g.ownerId); addShockwave(g.x, g.y, g.boomR, '#fde047', 0.4, 14, g.ownerId); let hitCnt = 0;
        enemies.forEach(e => { if (!e.dead && dist(g.x, g.y, e.x, e.y) <= g.boomR + e.r) { hitCnt++; damageEnemy(e, g.dmg, true, { atkDown: g.aw1 ? 4.0 : 0, slow: g.aw1 ? 4.0 : 0, fromSkill: true, ownerId: g.ownerId }); } });
        const own = players[g.ownerId];
        if (own && g.tr && hitCnt > 0) { const gain = hitCnt * 8; own.tempMaxHp += gain; own.maxHp += gain; own.hp += gain; }
        grenades.splice(i, 1);
      }
    }
    for (let i = lightTrees.length - 1; i >= 0; i--) {
      const lt = lightTrees[i]; lt.life -= dt;
      enemies.forEach(e => { if (!e.dead && dist(lt.x, lt.y, e.x, e.y) < lt.boomR + 180) { const a = Math.atan2(lt.y - e.y, lt.x - e.x); e.x += Math.cos(a) * (e.boss ? 42 : 115) * dt; e.y += Math.sin(a) * (e.boss ? 42 : 115) * dt; } });
      if (lt.life <= 0) {
        emitSfx('boom', lt.ownerId); if (lt.ownerId === myId) { triggerScreenFlash('#fef9c3', 0.34); triggerScreenShake(12, 0.34); }
        addShockwave(lt.x, lt.y, lt.boomR, '#fde047', 0.5, 18, lt.ownerId);
        enemies.forEach(e => { if (!e.dead && dist(lt.x, lt.y, e.x, e.y) <= lt.boomR + e.r) damageEnemy(e, lt.dmg, true, { stun: 1.0, vuln: lt.tr ? 5.0 : 0, vulnAmt: 0.4, fromSkill: true, ownerId: lt.ownerId }); });
        if (lt.awUlt) puddles.push({ ownerId: lt.ownerId, x: lt.x, y: lt.y, r: lt.boomR * 0.72, dmg: Math.max(12, Math.round(lt.dmg * 0.16)), life: 5.0, maxLife: 5.0, tick: 0, type: 'light' });
        lightTrees.splice(i, 1);
      }
    }
    for (let i = traps.length - 1; i >= 0; i--) {
      const tr = traps[i]; const hit = enemies.find(e => !e.dead && dist(tr.x, tr.y, e.x, e.y) <= 28 + e.r);
      if (hit) { const own = getPlayer(tr.ownerId); if (own) explodeSuheeTrap(own, tr.x, tr.y, tr.r, tr.dmg, hit); traps.splice(i, 1); }
    }
    for (let i = cocktailAirstrikes.length - 1; i >= 0; i--) {
      const ca = cocktailAirstrikes[i]; ca.delay -= dt;
      if (ca.delay <= 0) { emitSfx('boom', ca.ownerId); addShockwave(ca.x, ca.y, ca.r, '#34d399', 0.35, 10, ca.ownerId); enemies.forEach(e => { if (!e.dead && dist(ca.x, ca.y, e.x, e.y) <= ca.r + e.r) damageEnemy(e, ca.dmg, false, { slow: 2.0, fromSkill: true, ownerId: ca.ownerId }); }); cocktailAirstrikes.splice(i, 1); }
    }
    // 위험 예고 장판 (보스 패턴 · 잔류 폭발)
    for (let i = hazardZones.length - 1; i >= 0; i--) {
      const hz = hazardZones[i]; hz.delay -= dt;
      if (hz.delay <= 0) {
        emitSfx('boom'); addShockwave(hz.x, hz.y, hz.r, hz.color, 0.36, 9);
        addBurst(hz.x, hz.y, hz.color, 18, 190);
        playerOrder.forEach(pid => {
          const p = players[pid];
          if (p && !p.dead && dist(hz.x, hz.y, p.x, p.y) <= hz.r + p.r) hurtPlayer(p, hz.dmg, { blind: !!hz.blind });
        });
        if (dist(hz.x, hz.y, base.x, base.y) <= hz.r + base.r) hurtBase(Math.round(hz.dmg * 0.55));
        hazardZones.splice(i, 1);
      }
    }

    // 탄환 업데이트
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i], own = getPlayer(b.ownerId);
      if (b.life !== null) b.life -= dt;
      if (b.boomerang && own) {
        b.boomTime += dt;
        if (!b.returnPhase && b.boomTime >= 0.42) { b.returnPhase = true; b.hitIds.clear(); }
        if (b.returnPhase) {
          const pa = Math.atan2(own.y - b.y, own.x - b.x), spd = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(pa) * (spd * 1.02); b.vy = Math.sin(pa) * (spd * 1.02);
          if (dist(b.x, b.y, own.x, own.y) < own.r + b.r + 8) { bullets.splice(i, 1); continue; }
        }
      } else if (b.homing && enemies.length > 0) {
        const t = nearestEnemy(b.x, b.y, b.hitIds);
        if (t) {
          const curA = Math.atan2(b.vy, b.vx), tgtA = Math.atan2(t.y - b.y, t.x - b.x), spd = Math.hypot(b.vx, b.vy);
          const na = curA + clamp(angleDiff(tgtA, curA), -b.homing * 14 * dt, b.homing * 14 * dt);
          b.vx = Math.cos(na) * spd; b.vy = Math.sin(na) * spd;
        }
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.flame && b.maxLife) {
        const prog = clamp(1 - b.life / b.maxLife, 0, 1);
        b.vx *= Math.exp(-1.15 * dt); b.vy *= Math.exp(-1.15 * dt);
        b.r = b.flameStartR + prog * (b.roasterEvo ? 30 : 22) * (b.sizeMul || 1);
      }
      if (b.baby && own) { b.babyTick -= dt; if (b.babyTick <= 0 && enemies.length > 0) { b.babyTick = b.babyEvo ? 0.22 : 0.34; const nt = nearestEnemy(b.x, b.y); if (nt) spawnPlayerBullet(own, Math.atan2(nt.y - b.y, nt.x - b.x), 640, Math.round(b.dmg * 0.55), false, null, { x: b.x, y: b.y, color: '#fde047', r: 4 }); } }
      if (b.bounces > 0) { let bounced = false; if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx); bounced = true; } else if (b.x > WORLD_W - 8) { b.x = WORLD_W - 8; b.vx = -Math.abs(b.vx); bounced = true; } if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); bounced = true; } else if (b.y > WORLD_H - 8) { b.y = WORLD_H - 8; b.vy = -Math.abs(b.vy); bounced = true; } if (bounced) b.bounces--; }
      let remove = (b.life !== null && b.life <= 0) || b.x < -120 || b.x > WORLD_W + 120 || b.y < -120 || b.y > WORLD_H + 120;
      if (b.spawnPuddle && b.life !== null && b.life <= 0) puddles.push({ ownerId: b.ownerId, x: b.x, y: b.y, r: b.puddleR, dmg: b.puddleDmg, slowAmt: 0.45, life: b.puddleDur, maxLife: b.puddleDur, tick: 0, type: 'cocktail', exposureStack: b.puddleExposure });
      if (!remove) {
        for (const e of enemies) {
          if (e.dead || b.hitIds.has(e.id)) continue;
          if (dist(b.x, b.y, e.x, e.y) <= b.r + e.r) {
            b.hitIds.add(e.id);
            const ca = b.chaosAttrs || [];
            let hitDmg = b.dmg, hitCrit = b.crit || ca.includes('crit');
            if (b.roasterEvo) { e.roasterStacks = Math.min(12, e.roasterStacks + 1); hitDmg = Math.round(hitDmg * (1 + e.roasterStacks * 0.14)); }
            if (b.iceEvo && ++e.coldStacks >= 4) { e.coldStacks = 0; e.stun = Math.max(e.stun, 1.0); }
            damageEnemy(e, hitDmg, hitCrit, {
              slow: b.poop ? 2.5 : b.slow, atkSpdSlow: b.poop ? 2.5 : 0, burn: b.burn, stun: b.stun,
              poison: (b.boomerang && b.boomEvo) ? 3.5 : 0,
              poisonDmg: (b.boomerang && b.boomEvo) ? Math.max(6, Math.round(hitDmg * 0.28)) : 0,
              bossMul: b.bossMul, fromSkill: b.fromSkill, doubleBean: b.doubleBean, ownerId: b.ownerId
            });
            if (b.knockback || ca.includes('knockback')) pushEnemy(e, Math.atan2(b.vy, b.vx), b.knockback || 40);
            if (ca.includes('lifesteal') && own) healPlayer(own, Math.max(1, Math.round(hitDmg * 0.08)), false);
            if (b.kidneyEvo && own) for (let s = 0; s < 4; s++) spawnPlayerBullet(own, s * (Math.PI / 2) + rand(-0.2, 0.2), 540, Math.round(hitDmg * 0.48), false, null, { x: e.x, y: e.y, color: '#cbd5e1', r: 4 });
            if (b.poop && b.poopAw2 && own) puddles.push({ ownerId: b.ownerId, x: e.x, y: e.y, r: (b.poopTr ? 98 : 68) * getSkillRangeMult(own), dmg: Math.max(6, Math.round(hitDmg * 0.3)), slowAmt: 0.5, life: 4.0, maxLife: 4.0, tick: 0, type: 'poop' });
            if (b.splash || ca.includes('explosion')) {
              const sr = b.splash || 64; addShockwave(e.x, e.y, sr, ca.includes('explosion') ? '#f97316' : b.color, 0.28, 7, b.ownerId);
              enemies.forEach(o => { if (!o.dead && o !== e && dist(e.x, e.y, o.x, o.y) <= sr + o.r) damageEnemy(o, Math.round(hitDmg * 0.75), false, { color: ca.includes('explosion') ? '#f97316' : b.color, ownerId: b.ownerId }); });
            }
            if (b.spawnPuddle) { puddles.push({ ownerId: b.ownerId, x: b.x, y: b.y, r: b.puddleR, dmg: b.puddleDmg, slowAmt: 0.45, life: b.puddleDur, maxLife: b.puddleDur, tick: 0, type: 'cocktail', exposureStack: b.puddleExposure }); remove = true; break; }
            if (b.pierce > 0) b.pierce--; else { remove = true; break; }
          }
        }
      }
      if (remove) bullets.splice(i, 1);
    }

// 적 탄환 업데이트
    for (let i = eBullets.length - 1; i >= 0; i--) {
      const eb = eBullets[i], dx = eb.vx * dt, dy = eb.vy * dt;
      eb.x += dx; eb.y += dy; eb.traveled = (eb.traveled || 0) + Math.hypot(dx, dy);
      let blocked = false, hitAny = false;
      for (const pid of playerOrder) {
        const p = players[pid]; if (!p || p.dead) continue;
        if (p.moonBarrierTimer > 0 && dist(eb.x, eb.y, p.x, p.y) < p.r + 42) { addShockwave(eb.x, eb.y, 26, '#c084fc', 0.2, 4, p.id); blocked = true; break; }
        if (dist(eb.x, eb.y, p.x, p.y) <= eb.r + p.r) { hurtPlayer(p, eb.dmg, { blind: !!eb.blind }); hitAny = true; break; }
      }
      if (blocked || hitAny) { eBullets.splice(i, 1); continue; }
      if (eb.fromDeath && dist(eb.x, eb.y, base.x, base.y) <= eb.r + base.r + 10) { eBullets.splice(i, 1); continue; }
      if (dist(eb.x, eb.y, base.x, base.y) <= eb.r + base.r) { hurtBase(eb.baseDmg !== undefined ? eb.baseDmg : eb.dmg); eBullets.splice(i, 1); continue; }
      if ((eb.maxDist && eb.traveled >= eb.maxDist) || eb.x < -80 || eb.x > WORLD_W + 80 || eb.y < -80 || eb.y > WORLD_H + 80) eBullets.splice(i, 1);
    }

    // 적 & 보스 3종 AI
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i]; if (e.dead || e.hp <= 0) { enemies.splice(i, 1); continue; }
      if (e.markedBae > 0) e.markedBae -= dt; if (e.atkSpdSlow > 0) e.atkSpdSlow -= dt;
      if (e.atkDown > 0) e.atkDown -= dt; if (e.vuln > 0) e.vuln -= dt;
      if (e.slow > 0) e.slow -= dt; if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.burn > 0) { e.burn -= dt; e.burnTick -= dt; if (e.burnTick <= 0) { e.burnTick = 0.5; damageEnemy(e, e.burnDmg, false, { noLifesteal: true, color: '#fb923c', ownerId: e.burnOwner }); } }
      if (e.bleed > 0) { e.bleed -= dt; e.bleedTick -= dt; if (e.bleedTick <= 0) { e.bleedTick = 0.5; damageEnemy(e, e.bleedDmg, false, { noLifesteal: true, color: '#f43f5e', ownerId: e.bleedOwner }); } }
      if (e.poison > 0) { e.poison -= dt; e.poisonTick -= dt; if (e.poisonTick <= 0) { e.poisonTick = 0.55; damageEnemy(e, e.poisonDmg, false, { noLifesteal: true, color: '#a855f7', ownerId: e.poisonOwner }); } }
      if (e.shock > 0) {
        e.shock -= dt; e.shockTick -= dt;
        if (e.shockTick <= 0) {
          e.shockTick = 0.65; damageEnemy(e, e.shockDmg, false, { noLifesteal: true, color: '#67e8f9', ownerId: e.shockOwner });
          const ally = nearestEnemy(e.x, e.y, new Set([e.id]));
          if (ally && dist(e.x, e.y, ally.x, ally.y) < 160) {
            chainLines.push({ x1: e.x, y1: e.y, x2: ally.x, y2: ally.y, color: '#67e8f9', life: 0.18, maxLife: 0.18, type: 'bolt', ownerId: e.shockOwner });
            damageEnemy(ally, e.shockDmg, false, { noLifesteal: true, color: '#67e8f9', ownerId: e.shockOwner });
          }
        }
      }
      if (e.dead) { enemies.splice(i, 1); continue; }
      if (e.stun > 0) { e.stun -= dt; e.telegraph = 0; continue; }

      const nearP = nearestAlivePlayer(e.x, e.y);
      const dBase = dist(e.x, e.y, base.x, base.y);
      const dPl = nearP ? dist(e.x, e.y, nearP.x, nearP.y) : Infinity;
      const chasePlayer = !e.golden && !e.baseRusher && nearP && dPl < Math.min(200, dBase);
      const tx = chasePlayer ? nearP.x : base.x, ty = chasePlayer ? nearP.y : base.y;
      const dTarget = dist(e.x, e.y, tx, ty), ang = Math.atan2(ty - e.y, tx - e.x);
      const rage = e.boss && e.hp <= e.maxHp * 0.5;
      const spdMul = (e.slow > 0 ? (1 - e.slowAmt) : 1) * (rage && e.bossType === 'darkroast' ? 1.55 : 1.0);
      const fireRange = e.boss ? 460 : Math.min(265, Math.max(170, Math.min(WORLD_W, WORLD_H) * 0.42));
      const stopDist = e.boss ? 210 : Math.min(175, fireRange * 0.7);
      if (!e.ranged || dTarget > stopDist) {
        e.x += Math.cos(ang) * e.speed * spdMul * dt;
        e.y += Math.sin(ang) * e.speed * spdMul * dt;
      }
      clampEnemyBounds(e);

      // 보스 3종 고유 3패턴
      if (e.boss && e.entered) {
        e.patternTimer = (e.patternTimer || 4.0) - dt;
        if (e.patternTimer <= 0) {
          e.patternTimer = rage ? 3.2 : 4.5;
          const pt = (e.patternIdx = ((e.patternIdx || 0) + 1) % 3);
          const bDmg = Math.round(e.dmg * 0.65 * (e.atkDown > 0 ? (1 - e.atkDownAmt) : 1));
          if (e.bossType === 'darkroast') {
            if (pt === 0) {
              for (let k = 0; k < (rage ? 7 : 5); k++) {
                const ba = ang + (k - (rage ? 3 : 2)) * 0.2;
                eBullets.push({ x: e.x, y: e.y, vx: Math.cos(ba) * 245, vy: Math.sin(ba) * 245, r: 9.5, dmg: bDmg, baseDmg: Math.round(bDmg * 0.8), traveled: 0, maxDist: 560, color: '#ef4444' });
              }
            } else if (pt === 1) {
              const target = nearP || base;
              for (let k = 0; k < (rage ? 3 : 2); k++) {
                hazardZones.push({ x: clamp(target.x + rand(-85, 85), 60, WORLD_W - 60), y: clamp(target.y + rand(-85, 85), 60, WORLD_H - 60), r: 82, delay: 1.05, maxDelay: 1.05, dmg: Math.round(e.dmg * 0.85), color: '#f97316', kind: 'dark' });
              }
              addText(e.x, e.y - e.r - 18, '🔥 다크로스트 폭발 예고!', '#fb923c', 16);
            } else {
              spawnEnemy({ x: clamp(e.x + rand(-50, 50), 40, WORLD_W - 40), y: clamp(e.y + rand(-50, 50), 40, WORLD_H - 40) }, 'rusher');
              spawnEnemy({ x: clamp(e.x + rand(-50, 50), 40, WORLD_W - 40), y: clamp(e.y + rand(-50, 50), 40, WORLD_H - 40) });
              addText(e.x, e.y - e.r - 18, '🔥 부하 소환!', '#fb923c', 16);
            }
          } else if (e.bossType === 'affogato') {
            if (pt === 0) {
              const cnt = rage ? 12 : 8;
              for (let k = 0; k < cnt; k++) {
                const ba = (Math.PI * 2 * k) / cnt + gameTime * 0.4;
                eBullets.push({ x: e.x, y: e.y, vx: Math.cos(ba) * 210, vy: Math.sin(ba) * 210, r: 9, dmg: bDmg, baseDmg: Math.round(bDmg * 0.75), traveled: 0, maxDist: 560, color: '#67e8f9', blind: true });
              }
            } else if (pt === 1) {
              playerOrder.forEach(pid => {
                const p = players[pid];
                if (p && !p.dead) hazardZones.push({ x: p.x, y: p.y, r: 76, delay: 1.0, maxDelay: 1.0, dmg: Math.round(e.dmg * 0.78), color: '#67e8f9', kind: 'ice', blind: true });
              });
              addText(e.x, e.y - e.r - 18, '🧊 아포가토 빙결 장판!', '#67e8f9', 16);
            } else {
              for (let k = 0; k < 6; k++) {
                const ba = ang + (Math.PI * 2 * k) / 6;
                eBullets.push({ x: e.x, y: e.y, vx: Math.cos(ba) * 235, vy: Math.sin(ba) * 235, r: 8.5, dmg: bDmg, baseDmg: Math.round(bDmg * 0.75), traveled: 0, maxDist: 580, color: '#bae6fd', blind: true });
              }
              spawnEnemy({ x: clamp(e.x + rand(-45, 45), 40, WORLD_W - 40), y: clamp(e.y + rand(-45, 45), 40, WORLD_H - 40) });
            }
          } else {
            // king 왕루왁할매
            if (pt === 0) {
              const cnt = rage ? 16 : 12;
              for (let k = 0; k < cnt; k++) {
                const ba = (Math.PI * 2 * k) / cnt + (rage ? 0.15 : 0);
                eBullets.push({ x: e.x, y: e.y, vx: Math.cos(ba) * 205, vy: Math.sin(ba) * 205, r: 8.5, dmg: bDmg, baseDmg: Math.round(bDmg * 0.8), traveled: 0, maxDist: 560, color: '#f97316', blind: activeMutations.blind });
              }
            } else if (pt === 1) {
              const target = nearP || base;
              hazardZones.push({ x: target.x, y: target.y, r: 88, delay: 1.1, maxDelay: 1.1, dmg: Math.round(e.dmg * 0.82), color: '#fde047', kind: 'dark' });
            } else {
              for (let k = 0; k < 3; k++) spawnEnemy({ x: clamp(e.x + rand(-55, 55), 40, WORLD_W - 40), y: clamp(e.y + rand(-55, 55), 40, WORLD_H - 40) }, k === 0 ? 'rusher' : null);
              addText(e.x, e.y - e.r - 18, '👑 친위대 소환!', '#fde047', 16);
            }
          }
        }
      }

      if (e.ranged) {
        e.aimAng = ang;
        const onScreen = e.x >= 24 && e.x <= WORLD_W - 24 && e.y >= 30 && e.y <= WORLD_H - 24;
        if (!onScreen || dTarget > fireRange) { e.shootCd = Math.max(e.shootCd, 0.8); e.telegraph = 0; }
        else {
          e.shootCd -= dt * (e.atkSpdSlow > 0 ? 0.55 : 1);
          e.telegraph = (e.shootCd > 0 && e.shootCd <= 0.65) ? e.shootCd : 0;
          if (e.shootCd <= 0) {
            e.shootCd = e.boss ? (rage ? 1.45 : 1.85) : rand(2.7, 3.8); e.telegraph = 0;
            const bDmg = Math.round(e.dmg * (e.boss ? 0.6 : 0.5) * (e.atkDown > 0 ? (1 - e.atkDownAmt) : 1));
            const cnt = e.boss ? (rage ? 7 : 5) : 1;
            for (let k = 0; k < cnt; k++) {
              const ba = ang + (k - (cnt - 1) / 2) * 0.22;
              eBullets.push({ x: e.x, y: e.y, vx: Math.cos(ba) * (e.boss ? 225 : 175), vy: Math.sin(ba) * (e.boss ? 225 : 175), r: e.boss ? 9 : 6, dmg: bDmg, baseDmg: Math.round(bDmg * (e.boss ? 0.85 : 0.65)), traveled: 0, maxDist: fireRange + 65, color: e.bossType === 'affogato' ? '#67e8f9' : (e.boss ? '#f97316' : '#38bdf8'), blind: activeMutations.blind || e.bossType === 'affogato' });
            }
          }
        }
      }
      const dmgMul = e.atkDown > 0 ? (1 - e.atkDownAmt) : 1;
      playerOrder.forEach(pid => {
        const p = players[pid];
        if (p && !p.dead && dist(e.x, e.y, p.x, p.y) <= e.r + p.r) hurtPlayer(p, e.dmg * dmgMul);
      });
      if (dBase <= e.r + base.r && baseHitCd <= 0) { baseHitCd = 0.6; hurtBase(e.dmg * dmgMul); }
    }

if (spawnQueue > 0) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnEnemy();
        spawnQueue--;
        const waveTotal = Math.max(1, (wave <= 5 ? (5 + wave * 3) : (12 + wave * 6)) * (selectedDiff.spawnMul || 1) * (isMulti ? (1 + (playerOrder.length - 1) * 0.65) : 1));
        const curTotal = Math.max(waveTotal, spawnQueue + 1);
        spawnTimer = clamp(22 / curTotal, 0.05, 0.75);
      }
    } else if (enemies.length === 0) onWaveClear();
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pk = pickups[i]; pk.life -= dt; if (pk.life <= 0) { pickups.splice(i, 1); continue; }
      const nearP = nearestAlivePlayer(pk.x, pk.y);
      if (!nearP) continue;
      const d = dist(pk.x, pk.y, nearP.x, nearP.y);
      if (d < 140) { const pa = Math.atan2(nearP.y - pk.y, nearP.x - pk.x); pk.x += Math.cos(pa) * (210 + (140 - d) * 1.4) * dt; pk.y += Math.sin(pa) * (210 + (140 - d) * 1.4) * dt; }
      if (d <= nearP.r + pk.r + 10) { healPlayer(nearP, pk.healAmt, true); addBurst(pk.x, pk.y, pk.color, 10, 130, nearP.id); addText(nearP.x, nearP.y - 34, `+${pk.healAmt} HP`, pk.color, 15, nearP.id); emitSfx('buy', nearP.id); pickups.splice(i, 1); }
    }
    stepVisualEffects(dt);

    // 멀티플레이 네트워크 스냅샷 & FX 배치 전송
    if (isHost && isMulti) {
      net.fxTimer += dt;
      if (net.fxTimer >= 0.05 && net.fxQueue.length > 0) {
        net.fxTimer = 0;
        netBroadcast({ t: 'fx_batch', evs: net.fxQueue.splice(0, net.fxQueue.length) });
      }
      net.snapTimer += dt;
      net.slowSnapTimer += dt;
      if (net.snapTimer >= 0.055) { // ~18Hz
        net.snapTimer = 0;
        const incSlow = net.slowSnapTimer >= 0.5;
        if (incSlow) net.slowSnapTimer = 0;
        sendHostSnapshot(incSlow);
      }
    }
    updateHUD();
  }

  function onWaveClear() {
    if (wave > bestWave) { bestWave = wave; localStorage.setItem('yc_best_wave', String(bestWave)); }
    eBullets = []; hazardZones = [];
    let myBonus = 0;
    playerOrder.forEach(pid => {
      const p = players[pid];
      if (!p) return;
      const clearBonus = Math.round((30 + wave * 12) * getBeanMul(p));
      p.beans += clearBonus;
      p.ready = false; p.wantDoubleWave = false; p.blindTimer = 0;
      if (pid === myId) myBonus = clearBonus;
    });
    if (wave === 30 && !endlessPassed) {
      endlessPassed = true; state = 'victory';
      const desc = `난이도 [${selectedDiff.name}]에서 WAVE 30을 정복했습니다! (환생 ${prestige}회)`;
      document.getElementById('victory-desc').textContent = desc;
      document.getElementById('victory-overlay').classList.remove('hidden');
      if (isMulti) netBroadcast({ t: 'ui_victory', desc });
      return;
    }
    const isBossWave = (wave % 3 === 0 || wave % 10 === 0);
    if (isBossWave) {
      let anyPending = false;
      playerOrder.forEach(pid => {
        const p = players[pid];
        const available = ARTIFACTS.filter(a => !p.artifacts.includes(a.id));
        if (available.length > 0) {
          anyPending = true;
          p.artPending = true; p.artRerollUsed = false; p.artChoicePool = available; p.artLastShownIds = []; p.artChoiceFromShop = false;
          if (pid === myId) openArtChoice(p, available, false, false);
          else {
            const conn = Object.values(net.conns).find(c => net.connToPid[c.peer] === pid);
            if (conn && conn.open) conn.send({ t: 'ui_art', isStart: false, fromShop: false, poolIds: available.map(a => a.id) });
          }
        } else if (pid === myId) {
          openShop(myBonus);
        } else {
          const conn = Object.values(net.conns).find(c => net.connToPid[c.peer] === pid);
          if (conn && conn.open) conn.send({ t: 'ui_shop', bonus: 0 });
        }
      });
      state = 'shop';
      if (!anyPending) openShop(myBonus);
      if (isMulti) sendHostSnapshot(true);
      return;
    }
    state = 'shop';
    openShop(myBonus);
    if (isMulti) {
      netBroadcast({ t: 'ui_shop', bonus: myBonus });
      sendHostSnapshot(true);
    }
  }

  function gameOver(reason) {
    state = 'gameover';
    if (wave > bestWave) { bestWave = wave; localStorage.setItem('yc_best_wave', String(bestWave)); }
    const me = getMe();
    const desc = `${me ? me.char.name : ''} · 도달 웨이브: WAVE ${wave} (최고: WAVE ${bestWave})`;
    document.getElementById('go-title').textContent = reason;
    document.getElementById('go-desc').textContent = desc;
    document.getElementById('gameover-overlay').classList.remove('hidden');
    if (isHost && isMulti) netBroadcast({ t: 'ui_gameover', reason, desc });
  }
window.addBeans = (n = 10000) => {
    const p = getMe();
    if (!p) return;
    p.beans += n;
    updateHUD();
    if (state === 'shop') renderShop();
    console.log(`☕ +${n} 원두 지급 (현재: ${p.beans})`);
  };