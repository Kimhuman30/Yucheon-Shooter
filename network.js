 // [2] NETWORK (PeerJS Host/Client)
const PEER_ICE_CONFIG = {
  iceServers: [
    {
      urls: "stun:stun.relay.metered.ca:80"
    },
    {
      urls: "turn:seoul.relay.metered.ca:80",
      username: "02cd9a438ab5ed95ea6c8a8f",
      credential: "n92xqtzrKNj8jLHZ"
    },
    {
      urls: "turn:seoul.relay.metered.ca:80?transport=tcp",
      username: "02cd9a438ab5ed95ea6c8a8f",
      credential: "n92xqtzrKNj8jLHZ"
    },
    {
      urls: "turn:seoul.relay.metered.ca:443",
      username: "02cd9a438ab5ed95ea6c8a8f",
      credential: "n92xqtzrKNj8jLHZ"
    },
    {
      urls: "turns:seoul.relay.metered.ca:443?transport=tcp",
      username: "02cd9a438ab5ed95ea6c8a8f",
      credential: "n92xqtzrKNj8jLHZ"
    }
  ]
};
  const net = {
    peer: null,
    roomCode: '',
    conns: {},       // host: peerId -> DataConnection
    connToPid: {},   // host: peerId -> playerId ('p2','p3','p4')
    hostConn: null,  // client: DataConnection to host
    lobbyMembers: [], // [{ id, name, charId, ready, isHost }]
    fxQueue: [],
    fxTimer: 0,
    snapTimer: 0,
    slowSnapTimer: 0,
    inputTimer: 0,
    pidSeq: 2
  };

  function setMultiStatus(msg, color = '#7dd3fc') {
    const el = document.getElementById('multi-status');
    if (el) { el.textContent = msg; el.style.color = color; }
  }
  function netQueueFx(ev) {
    if (!isHost || !isMulti) return;
    // 과밀 방지: 한 틱에 일반 피해 숫자가 너무 많이 쌓이면 오래된 것부터 드랍
    if (ev.k === 'text' && ev.d && net.fxQueue.length > 50) return;
    if (net.fxQueue.length < 180) net.fxQueue.push(ev);
  }
  function netBroadcast(msg) {
    if (!isHost || !isMulti) return;
    Object.values(net.conns).forEach(conn => {
      try { if (conn && conn.open) conn.send(msg); } catch (e) {}
    });
  }
  function netSendToHost(msg) {
    if (isHost || !isMulti) return;
    try { if (net.hostConn && net.hostConn.open) net.hostConn.send(msg); } catch (e) {}
  }
  function cleanupPeer() {
    try { if (net.hostConn) net.hostConn.close(); } catch (e) {}
    Object.values(net.conns).forEach(c => { try { c.close(); } catch (e) {} });
    try { if (net.peer) net.peer.destroy(); } catch (e) {}
    net.peer = null; net.conns = {}; net.connToPid = {}; net.hostConn = null;
    net.roomCode = ''; net.lobbyMembers = []; net.fxQueue = []; net.pidSeq = 2;
    isMulti = false; isHost = true; myId = LOCAL_DEFAULT_ID;
    document.getElementById('multi-room-panel').classList.add('hidden');
    document.getElementById('select-room-badge').classList.add('hidden');
    document.getElementById('select-mp-roster').classList.add('hidden');
    document.getElementById('hud-mp-room').style.display = 'none';
  }
  function renderLobbyRoster() {
    const html = net.lobbyMembers.map(m => {
      const ch = getCharById(m.charId);
      const isMe = m.id === myId;
      return `<div class="mp-chip ${isMe ? 'me' : ''} ${m.ready ? 'ready' : ''}">${m.isHost ? '👑' : '👤'} ${m.name} (${ch.name})</div>`;
    }).join('');
    const el1 = document.getElementById('multi-lobby-roster');
    const el2 = document.getElementById('select-mp-roster');
    if (el1) el1.innerHTML = html;
    if (el2) {
      el2.innerHTML = html;
      el2.classList.toggle('hidden', !isMulti);
    }
    const badge = document.getElementById('select-room-badge');
    if (badge) {
      badge.textContent = isMulti ? `방 코드: ${net.roomCode} (${net.lobbyMembers.length}/${MAX_PLAYERS})` : '';
      badge.classList.toggle('hidden', !isMulti);
    }
    const deployBtn = document.getElementById('deploy-btn');
    if (deployBtn) {
      if (isMulti && !isHost) { deployBtn.textContent = '방장 출격 대기 중...'; deployBtn.disabled = true; }
      else { deployBtn.textContent = isMulti ? `전원 출격하기 (${net.lobbyMembers.length}인) ▶` : '출격하기 ▶'; deployBtn.disabled = false; }
    }
  }
  function broadcastLobbyState() {
    if (!isHost || !isMulti) return;
    netBroadcast({ t: 'lobby', members: net.lobbyMembers, diffId: selectedDiff.id });
    renderLobbyRoster();
  }
  function createRoom() {
    if (typeof Peer === 'undefined') {
      setMultiStatus('PeerJS 라이브러리를 불러오지 못했습니다. 네트워크 연결을 확인하세요.', '#f87171');
      return;
    }
    cleanupPeer();
    myNick = (document.getElementById('multi-nick-input').value.trim() || '방장유천').slice(0, 10);
    localStorage.setItem('yc_nick', myNick);
    const code = String(Math.floor(10000 + Math.random() * 89999));
    net.roomCode = code;
    isMulti = true; isHost = true; myId = LOCAL_DEFAULT_ID;
    setMultiStatus('방 생성 중...', '#fde047');
    try {
 net.peer = new Peer('yucheon-coop-' + code, {
      config: PEER_ICE_CONFIG,
      debug: 2
    });
    } catch (e) {
      setMultiStatus('PeerJS 초기화 실패: ' + e.message, '#f87171');
      cleanupPeer(); return;
    }
    net.peer.on('open', () => {
      net.lobbyMembers = [{ id: LOCAL_DEFAULT_ID, name: myNick, charId: selectedChar.id, ready: true, isHost: true }];
      document.getElementById('multi-room-code').textContent = code;
      document.getElementById('multi-room-panel').classList.remove('hidden');
      document.getElementById('multi-join-panel').classList.add('hidden');
      setMultiStatus(`방 생성 완료! 코드 [${code}]를 친구들에게 공유하세요. (최대 4인)`, '#6ee7b7');
      renderLobbyRoster();
    });
    net.peer.on('connection', (conn) => {
      if (Object.keys(net.conns).length >= MAX_PLAYERS - 1 || state === 'play') {
        conn.on('open', () => { try { conn.send({ t: 'reject', msg: '방이 가득 찼거나 이미 게임 중입니다.' }); } catch (e) {} setTimeout(() => conn.close(), 200); });
        return;
      }
      net.conns[conn.peer] = conn;
      conn.on('data', (msg) => onHostReceive(conn, msg));
      conn.on('close', () => {
        const pid = net.connToPid[conn.peer];
        delete net.conns[conn.peer];
        delete net.connToPid[conn.peer];
        if (pid) {
          net.lobbyMembers = net.lobbyMembers.filter(m => m.id !== pid);
          if (players[pid]) {
            addText(players[pid].x, players[pid].y - 30, `${players[pid].name} 퇴장`, '#f87171', 16);
            delete players[pid];
            playerOrder = playerOrder.filter(x => x !== pid);
          }
          broadcastLobbyState();
          if (state === 'shop' || state === 'art') checkAllReadyToNextWave();
        }
      });
    });
    net.peer.on('error', (err) => {
      setMultiStatus('네트워크 오류: ' + (err.type || err.message), '#f87171');
    });
  }
  function joinRoom(rawCode) {
    if (typeof Peer === 'undefined') {
      setMultiStatus('PeerJS 라이브러리를 불러오지 못했습니다.', '#f87171');
      return;
    }
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) { setMultiStatus('방 코드를 입력해 주세요.', '#f87171'); return; }
    cleanupPeer();
    myNick = (document.getElementById('multi-nick-input').value.trim() || '참가유천').slice(0, 10);
    localStorage.setItem('yc_nick', myNick);
    net.roomCode = code;
    isMulti = true; isHost = false;
    setMultiStatus(`방 [${code}]에 연결 중...`, '#fde047');
    try {
      net.peer = new Peer({
  config: PEER_ICE_CONFIG,
  debug: 2
});
    } catch (e) {
      setMultiStatus('PeerJS 초기화 실패: ' + e.message, '#f87171');
      cleanupPeer(); return;
    }
    net.peer.on('open', () => {
      const conn = net.peer.connect('yucheon-coop-' + code, { reliable: true });
      net.hostConn = conn;
      conn.on('open', () => {
        conn.send({ t: 'hello', name: myNick, charId: selectedChar.id });
        setMultiStatus('연결됨! 방장이 인원을 확인하고 있습니다...', '#6ee7b7');
      });
      conn.on('data', (msg) => onClientReceive(msg));
      conn.on('close', () => {
        setMultiStatus('방장과의 연결이 끊어졌습니다.', '#f87171');
        if (state !== 'lobby') {
          showLobby();
          addText(WORLD_W / 2, WORLD_H / 2, '호스트 연결 종료', '#f87171', 22, null, false, false);
        }
        cleanupPeer();
      });
    });
    net.peer.on('error', (err) => {
      setMultiStatus('입장 실패: ' + (err.type || err.message), '#f87171');
    });
  }

  function onHostReceive(conn, msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'hello') {
      const pid = 'p' + (net.pidSeq++);
      net.connToPid[conn.peer] = pid;
      const member = { id: pid, name: (msg.name || pid).slice(0, 10), charId: getCharById(msg.charId).id, ready: true, isHost: false };
      net.lobbyMembers.push(member);
      try { conn.send({ t: 'welcome', pid, code: net.roomCode }); } catch (e) {}
      broadcastLobbyState();
      return;
    }
    const pid = net.connToPid[conn.peer];
    if (!pid) return;
    if (msg.t === 'char') {
      const m = net.lobbyMembers.find(x => x.id === pid);
      if (m) { m.charId = getCharById(msg.charId).id; broadcastLobbyState(); }
      return;
    }
    const p = players[pid];
    if (!p) return;
    if (msg.t === 'in') {
      p.input.mx = clamp(msg.mx || 0, -1, 1);
      p.input.my = clamp(msg.my || 0, -1, 1);
      if (typeof msg.aimAng === 'number') p.input.aimAng = msg.aimAng;
      p.input.autoAim = !!msg.autoAim;
      if (msg.autoSkill) p.input.autoSkill = { s1: !!msg.autoSkill.s1, s2: !!msg.autoSkill.s2, ult: !!msg.autoSkill.ult };
    } else if (msg.t === 'act' && state === 'play' && !p.dead) {
      if (msg.a === 's1') useSkill1(p);
      else if (msg.a === 's2') useSkill2(p);
      else if (msg.a === 'ult') triggerUlt(p);
      else if (msg.a === 'dash' && p.dashCd <= 0 && !p.dashMove) {
        p.dashCd = 2.0; p.dashTimer = 0.2; p.invul = Math.max(p.invul, 0.26);
        addBurst(p.x, p.y, '#e2e8f0', 8, 120, p.id);
      }
    } else if (msg.t === 'rpc') {
      handlePlayerRpc(p, msg.op, msg.payload || {});
    }
  }

  function serializePlayerSlow(p) {
    return {
      weaponId: p.weapon.id, ownedWeapons: p.ownedWeapons,
      kimiParts: p.kimiParts, ownedKimiParts: p.ownedKimiParts,
      artifacts: p.artifacts, evolvedIds: p.evolvedIds, traitOwned: p.traitOwned,
      s1Lv: p.s1Lv, s2Lv: p.s2Lv, ultLv: p.ultLv,
      aw1: p.aw1, aw2: p.aw2, awUlt: p.awUlt, transcended: p.transcended,
      upgrades: p.upgrades, overclock: p.overclock,
      artBoxBoughtCount: p.artBoxBoughtCount,
      artPending: p.artPending, artRerollUsed: p.artRerollUsed,
      artChoicePoolIds: p.artChoicePool.map(a => a.id),
      artLastShownIds: p.artLastShownIds,
      artChoiceFromShop: p.artChoiceFromShop,
      ready: p.ready, wantDoubleWave: p.wantDoubleWave
    };
  }
  function serializePlayerFast(p, includeSlow = false) {
    const out = {
      id: p.id, name: p.name, charId: p.char.id,
      x: Math.round(p.x), y: Math.round(p.y),
      hp: Math.round(p.hp), maxHp: Math.round(p.maxHp),
      dead: p.dead, reviveTimer: +p.reviveTimer.toFixed(1),
      fa: +p.facingAng.toFixed(2), duoForm: p.duoForm,
      invul: p.invul > 0 ? 1 : 0, jz: Math.round(p.anim.jumpZ),
      sr: +p.anim.spinRot.toFixed(2), drs: p.anim.drsOpen > 0 ? 1 : 0,
      rapid: (p.rapidTimer > 0 || p.rapidInfinite) ? 1 : 0,
      chaos: p.chaosTimer > 0 ? 1 : 0,
      od: p.overdriveTimer > 0 ? 1 : 0,
      mb: p.moonBarrierTimer > 0 ? 1 : 0,
      bl: +p.blindTimer.toFixed(2),
      ft: +p.feverTimer.toFixed(1), fc: p.feverCombo, cb: p.combo,
      c1: +p.s1Cd.toFixed(1), c2: +p.s2Cd.toFixed(1), cu: +p.ultCd.toFixed(1),
      bn: Math.floor(p.beans),
      ls: p.luwakStream ? { r: Math.round(p.luwakStream.range), a: +p.luwakStream.arc.toFixed(2) } : null,
      ol: p.orbitalLaser ? { a: +p.orbitalLaser.ang.toFixed(2), c: p.orbitalLaser.count, w: Math.round(p.orbitalLaser.w) } : null,
      bt: (p.dashMove && p.dashMove.type === 'bae_truck') ? +p.dashMove.ang.toFixed(2) : null,
      sa: +p.satAngle.toFixed(2),
      hk: p.hawk.active ? { x: Math.round(p.hawk.x), y: Math.round(p.hawk.y), a: +p.hawk.ang.toFixed(2) } : null,
      rdy: p.ready ? 1 : 0, ap: p.artPending ? 1 : 0
    };
    if (includeSlow) out.slow = serializePlayerSlow(p);
    return out;
  }
  function sendHostSnapshot(includeSlow = false) {
    if (!isHost || !isMulti) return;
    const snap = {
      t: 'snap', st: state, w: wave, sq: spawnQueue, mut: activeMutations,
      base: { x: base.x, y: base.y, r: base.r, hp: Math.round(base.hp), maxHp: Math.round(base.maxHp), turrets: base.turrets },
      ps: playerOrder.map(id => serializePlayerFast(players[id], includeSlow)),
      es: enemies.map(e => ({
        id: e.id, x: Math.round(e.x), y: Math.round(e.y), r: e.r,
        hp: Math.round(e.hp), maxHp: e.maxHp, col: e.color, em: e.emoji,
        b: e.boss ? 1 : 0, bt: e.bossType || '', nm: e.name || '',
        el: e.elite ? 1 : 0, g: e.golden ? 1 : 0, br: e.baseRusher ? 1 : 0,
        hf: e.hitFlash > 0 ? 1 : 0, sl: e.slow > 0 ? 1 : 0, sn: e.stun > 0 ? 1 : 0
      })),
      eb: eBullets.map(eb => ({ x: Math.round(eb.x), y: Math.round(eb.y), r: eb.r, c: eb.color })),
      hz: hazardZones.map(h => ({ x: Math.round(h.x), y: Math.round(h.y), r: Math.round(h.r), d: +h.delay.toFixed(2), md: h.maxDelay, c: h.color })),
      pk: pickups.map(pk => ({ x: Math.round(pk.x), y: Math.round(pk.y), r: pk.r, c: pk.color, e: pk.emoji, b: pk.bob })),
      cp: capsules.map(c => ({ x: Math.round(c.x), y: Math.round(c.y), r: Math.round(c.r), ev: c.evo ? 1 : 0, mn: c.mini ? 1 : 0, o: c.ownerId })),
      tp: traps.map(tr => ({ x: Math.round(tr.x), y: Math.round(tr.y), o: tr.ownerId })),
      pd: puddles.map(pd => ({ x: Math.round(pd.x), y: Math.round(pd.y), r: Math.round(pd.r), l: +pd.life.toFixed(2), ty: pd.type, o: pd.ownerId })),
      fl: flames.map(f => ({ x: Math.round(f.x), y: Math.round(f.y), r: Math.round(f.r), l: +f.life.toFixed(2), o: f.ownerId })),
      bh: blackholes.map(bh => ({ x: Math.round(bh.x), y: Math.round(bh.y), r: Math.round(bh.r), o: bh.ownerId })),
      gr: grenades.map(g => ({ x: Math.round(g.x), y: Math.round(g.y), lr: Math.round(g.lureR), o: g.ownerId })),
      lt: lightTrees.map(lt => ({ x: Math.round(lt.x), y: Math.round(lt.y), br: Math.round(lt.boomR), o: lt.ownerId })),
      tk: trucks.map(tr => ({ x: Math.round(tr.x), y: Math.round(tr.y), a: +tr.ang.toFixed(2), o: tr.ownerId })),
      ca: cocktailAirstrikes.map(ca => ({ x: Math.round(ca.x), y: Math.round(ca.y), r: Math.round(ca.r), o: ca.ownerId }))
    };
    netBroadcast(snap);
  }
  function applyPlayerSlow(p, slow) {
    if (!p || !slow) return;
    p.weapon = getWeaponById(slow.weaponId);
    p.ownedWeapons = slow.ownedWeapons || ['base'];
    p.kimiParts = slow.kimiParts || [];
    p.ownedKimiParts = slow.ownedKimiParts || [];
    p.artifacts = slow.artifacts || [];
    p.evolvedIds = slow.evolvedIds || [];
    p.traitOwned = !!slow.traitOwned;
    p.s1Lv = slow.s1Lv; p.s2Lv = slow.s2Lv; p.ultLv = slow.ultLv;
    p.aw1 = !!slow.aw1; p.aw2 = !!slow.aw2; p.awUlt = !!slow.awUlt;
    p.transcended = !!slow.transcended;
    p.upgrades = slow.upgrades || p.upgrades;
    p.overclock = slow.overclock || p.overclock;
    p.artBoxBoughtCount = slow.artBoxBoughtCount || 0;
    p.artPending = !!slow.artPending;
    p.artRerollUsed = !!slow.artRerollUsed;
    p.artChoicePool = (slow.artChoicePoolIds || []).map(id => ARTIFACTS.find(a => a.id === id)).filter(Boolean);
    p.artLastShownIds = slow.artLastShownIds || [];
    p.artChoiceFromShop = !!slow.artChoiceFromShop;
    p.ready = !!slow.ready;
    p.wantDoubleWave = !!slow.wantDoubleWave;
  }

  function applyRemoteFx(ev) {
    if (!ev) return;
    if (ev.k === 'text') {
      floatTexts.push({ x: ev.x, y: ev.y, txt: ev.t, color: ev.c, size: ev.s, life: 0.72, maxLife: 0.72, ownerId: ev.o, isDmg: !!ev.d });
      if (floatTexts.length > 260) floatTexts.shift();
    } else if (ev.k === 'burst') {
      addBurst(ev.x, ev.y, ev.c, ev.n, ev.sp, ev.o, false);
    } else if (ev.k === 'sw') {
      addShockwave(ev.x, ev.y, ev.mr, ev.c, ev.l, ev.lw, ev.o, false);
    } else if (ev.k === 'mf') {
      addMuzzleFlash(ev.x, ev.y, ev.a, ev.s, ev.c, 0.45, ev.o, false);
    } else if (ev.k === 'sfx') {
      if (AudioSys[ev.n]) AudioSys[ev.n]();
    } else if (ev.k === 'slash') {
      slashes.push({ x: ev.x, y: ev.y, ang: ev.a, arc: ev.arc, r: ev.r, life: 0.17, maxLife: 0.17, color: ev.c, ownerId: ev.o });
    } else if (ev.k === 'pole') {
      poles.push({ x: ev.x, y: ev.y, ang: ev.a, len: ev.len, w: ev.w, life: ev.l, maxLife: ev.l, color: ev.c, ownerId: ev.o });
    } else if (ev.k === 'beam') {
      beams.push({ segs: ev.segs, w: ev.w, life: ev.l, maxLife: ev.l, color: ev.c, type: ev.ty || 'laser', ownerId: ev.o });
    } else if (ev.k === 'chain') {
      chainLines.push({ x1: ev.x1, y1: ev.y1, x2: ev.x2, y2: ev.y2, color: ev.c, life: 0.22, maxLife: 0.22, type: ev.ty || 'bolt', ownerId: ev.o });
    } else if (ev.k === 'qr') {
      qrLines.push({ x: ev.x, y: ev.y, life: 0.46, maxLife: 0.46, color: ev.c, type: 'qr', ownerId: ev.o });
    } else if (ev.k === 'bullet') {
      bullets.push({
        x: ev.x, y: ev.y, vx: Math.cos(ev.a) * ev.sp, vy: Math.sin(ev.a) * ev.sp,
        r: ev.r, sizeMul: ev.sm || 1, color: ev.c, emoji: ev.em || null,
        flame: !!ev.fl, flameStartR: ev.r, roasterEvo: !!ev.re,
        boomerang: !!ev.bm, boomTime: 0, returnPhase: false, homing: ev.hm || 0,
        life: ev.l !== undefined ? ev.l : 1.5, maxLife: ev.l !== undefined ? ev.l : 1.5,
        ownerId: ev.o, visualOnly: true, hitIds: new Set()
      });
    }
  }

  function onClientReceive(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'reject') {
      setMultiStatus(msg.msg || '입장 거부됨', '#f87171');
      cleanupPeer(); return;
    }
    if (msg.t === 'welcome') {
      myId = msg.pid;
      document.getElementById('multi-room-code').textContent = msg.code;
      document.getElementById('multi-room-panel').classList.remove('hidden');
      document.getElementById('multi-join-panel').classList.add('hidden');
      setMultiStatus(`입장 완료! (플레이어 ID: ${myId})`, '#6ee7b7');
      return;
    }
    if (msg.t === 'lobby') {
      net.lobbyMembers = msg.members || [];
      const d = DIFFS.find(x => x.id === msg.diffId);
      if (d) selectedDiff = d;
      renderLobbyRoster();
      return;
    }
    if (msg.t === 'start') {
      const d = DIFFS.find(x => x.id === msg.diffId);
      if (d) selectedDiff = d;
      wave = msg.wave || 1;
      resetFieldEffects();
      players = {}; playerOrder = [];
      (msg.members || []).forEach((m, idx) => {
        const ch = getCharById(m.charId);
        const ang = (Math.PI * 2 * idx) / Math.max(1, msg.members.length) + Math.PI / 2;
        const p = createPlayerState(m.id, m.name, ch, WORLD_W / 2 + Math.cos(ang) * 110, WORLD_H / 2 + Math.sin(ang) * 110);
        players[m.id] = p; playerOrder.push(m.id);
      });
      base = { x: WORLD_W / 2, y: WORLD_H / 2, r: 44, hp: 500, maxHp: 500, turrets: 0, turretTimer: 0, steamTimer: 0 };
      ['multi-overlay', 'lobby-overlay', 'start-overlay', 'gameover-overlay', 'victory-overlay', 'pause-overlay'].forEach(id => document.getElementById(id).classList.add('hidden'));
      document.getElementById('hud').classList.remove('hidden');
      document.getElementById('action-bar').classList.remove('hidden');
      state = 'play';
      updateSkillLabels(); renderArtifactsBar(); updateHUD();
      return;
    }
    if (msg.t === 'fx_batch') {
      (msg.evs || []).forEach(applyRemoteFx);
      return;
    }
    if (msg.t === 'ui_art') {
      const me = getMe();
      if (me) {
        me.artPending = true;
        me.artRerollUsed = false;
        me.artChoiceFromShop = !!msg.fromShop;
        me.artChoicePool = (msg.poolIds || []).map(id => ARTIFACTS.find(a => a.id === id)).filter(Boolean);
        me.artLastShownIds = [];
        openArtChoice(me, me.artChoicePool, !!msg.isStart, !!msg.fromShop);
      }
      return;
    }
    if (msg.t === 'ui_shop') {
      const me = getMe();
      if (me && !me.artPending) openShop(msg.bonus || 0);
      return;
    }
    if (msg.t === 'ui_wave') {
      wave = msg.wave;
      state = 'play';
      document.getElementById('shop-overlay').classList.add('hidden');
      document.getElementById('art-choice-overlay').classList.add('hidden');
      addText(WORLD_W / 2, WORLD_H / 2 - 90, `WAVE ${wave} 시작!`, '#fde047', 26, null, false, false);
      return;
    }
    if (msg.t === 'ui_victory') {
      state = 'victory';
      document.getElementById('victory-desc').textContent = msg.desc || 'WAVE 30 정복!';
      document.getElementById('victory-overlay').classList.remove('hidden');
      return;
    }
    if (msg.t === 'ui_gameover') {
      state = 'gameover';
      document.getElementById('go-title').textContent = msg.reason || '거점 함락!';
      document.getElementById('go-desc').textContent = msg.desc || `도달 웨이브: WAVE ${wave}`;
      document.getElementById('gameover-overlay').classList.remove('hidden');
      return;
    }
    if (msg.t === 'snap') {
      wave = msg.w; spawnQueue = msg.sq;
      if (msg.mut) activeMutations = msg.mut;
      if (msg.base) base = { ...base, ...msg.base };
      if (msg.ps) {
        const aliveIds = new Set();
        msg.ps.forEach(sp => {
          aliveIds.add(sp.id);
          let p = players[sp.id];
          if (!p) {
            p = createPlayerState(sp.id, sp.name, getCharById(sp.charId), sp.x, sp.y);
            players[sp.id] = p; playerOrder.push(sp.id);
          }
          p.name = sp.name;
          p.tx = sp.x; p.ty = sp.y;
          p.x += (sp.x - p.x) * 0.55;
          p.y += (sp.y - p.y) * 0.55;
          p.hp = sp.hp; p.maxHp = sp.maxHp; p.dead = !!sp.dead; p.reviveTimer = sp.reviveTimer || 0;
          p.facingAng = sp.fa; p.duoForm = sp.duoForm;
          p.invul = sp.invul ? 0.2 : 0; p.anim.jumpZ = sp.jz || 0;
          p.anim.spinRot = sp.sr || 0; p.anim.drsOpen = sp.drs ? 0.1 : 0;
          p.rapidTimer = sp.rapid ? 1 : 0; p.chaosTimer = sp.chaos ? 1 : 0;
          p.overdriveTimer = sp.od ? 1 : 0; p.moonBarrierTimer = sp.mb ? 1 : 0;
          p.blindTimer = sp.bl || 0;
          p.feverTimer = sp.ft || 0; p.feverCombo = sp.fc || 0; p.combo = sp.cb || 0;
          p.s1Cd = sp.c1 || 0; p.s2Cd = sp.c2 || 0; p.ultCd = sp.cu || 0;
          p.beans = sp.bn || 0;
          p.luwakStream = sp.ls ? { range: sp.ls.r, arc: sp.ls.a } : null;
          p.orbitalLaser = sp.ol ? { ang: sp.ol.a, count: sp.ol.c, w: sp.ol.w } : null;
          p.dashMove = sp.bt !== null ? { type: 'bae_truck', ang: sp.bt } : null;
          p.satAngle = sp.sa || 0;
          p.hawk = sp.hk ? { active: true, x: sp.hk.x, y: sp.hk.y, ang: sp.hk.a } : { active: false, x: p.x, y: p.y, ang: 0 };
          p.ready = !!sp.rdy; p.artPending = !!sp.ap;
          if (sp.slow) applyPlayerSlow(p, sp.slow);
        });
        playerOrder = playerOrder.filter(id => aliveIds.has(id));
      }
      enemies = (msg.es || []).map(se => ({
        id: se.id, x: se.x, y: se.y, r: se.r, hp: se.hp, maxHp: se.maxHp,
        color: se.col, emoji: se.em, boss: !!se.b, bossType: se.bt, name: se.nm,
        elite: !!se.el, golden: !!se.g, baseRusher: !!se.br,
        hitFlash: se.hf ? 0.08 : 0, slow: se.sl ? 1 : 0, stun: se.sn ? 1 : 0, dead: false
      }));
      eBullets = (msg.eb || []).map(e => ({ x: e.x, y: e.y, r: e.r, color: e.c }));
      hazardZones = (msg.hz || []).map(h => ({ x: h.x, y: h.y, r: h.r, delay: h.d, maxDelay: h.md, color: h.c }));
      pickups = (msg.pk || []).map(pk => ({ x: pk.x, y: pk.y, r: pk.r, color: pk.c, emoji: pk.e, bob: pk.b }));
      capsules = (msg.cp || []).map(c => ({ x: c.x, y: c.y, r: c.r, evo: !!c.ev, mini: !!c.mn, ownerId: c.o }));
      traps = (msg.tp || []).map(tr => ({ x: tr.x, y: tr.y, ownerId: tr.o }));
      puddles = (msg.pd || []).map(pd => ({ x: pd.x, y: pd.y, r: pd.r, life: pd.l, type: pd.ty, ownerId: pd.o }));
      flames = (msg.fl || []).map(f => ({ x: f.x, y: f.y, r: f.r, life: f.l, ownerId: f.o }));
      blackholes = (msg.bh || []).map(bh => ({ x: bh.x, y: bh.y, r: bh.r, ownerId: bh.o }));
      grenades = (msg.gr || []).map(g => ({ x: g.x, y: g.y, lureR: g.lr, ownerId: g.o }));
      lightTrees = (msg.lt || []).map(lt => ({ x: lt.x, y: lt.y, boomR: lt.br, ownerId: lt.o }));
      trucks = (msg.tk || []).map(tr => ({ x: tr.x, y: tr.y, ang: tr.a, ownerId: tr.o }));
      cocktailAirstrikes = (msg.ca || []).map(ca => ({ x: ca.x, y: ca.y, r: ca.r, ownerId: ca.o }));

      if (msg.st === 'shop' && state === 'shop') renderShopReadyBar();
      if (state === 'play' || state === 'shop' || state === 'art') {
        renderArtifactsBar(); updateSkillLabels(); updateHUD();
      }
      if (state === 'shop' && !document.getElementById('shop-overlay').classList.contains('hidden')) {
        document.getElementById('shop-beans').textContent = Math.floor(getMe().beans);
      }
    }
  }