  // [1] DATA & CONFIG
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

// 논리 월드 해상도 (1828x1028 크기)
  const WORLD_W = 1828;
  const WORLD_H = 1028;
  let W = WORLD_W, H = WORLD_H;
  let viewScale = 1, viewOffX = 0, viewOffY = 0;

  function resize() {
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    canvas.width = cw;
    canvas.height = ch;
    viewScale = Math.min(cw / WORLD_W, ch / WORLD_H);
    viewOffX = (cw - WORLD_W * viewScale) / 2;
    viewOffY = (ch - WORLD_H * viewScale) / 2;
    if (base) { base.x = WORLD_W / 2; base.y = WORLD_H / 2; }
  }
  window.addEventListener('resize', resize);

  function screenToWorld(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    return {
      x: clamp((clientX - r.left - viewOffX) / Math.max(0.01, viewScale), -120, WORLD_W + 120),
      y: clamp((clientY - r.top - viewOffY) / Math.max(0.01, viewScale), -120, WORLD_H + 120)
    };
  }

  /* =========================
     상수 및 전역 상태
  ========================= */
  const LOCAL_DEFAULT_ID = 'p1';
  const MAX_PLAYERS = 4;
  const PLAYER_RADIUS = 14.5;
  const MAX_STAT_LV = 10;
  const MAX_SKILL_LV = 5;
  const MAX_KIMI_PARTS = 4;
  const FEVER_COMBO_REQ = 50;
  const FEVER_DURATION = 8.0;

  const STAT_UPGRADES = [
    { k: 'dmg',        name: '공격력',          emoji: '💪', base: 20, step: 14, desc: '공격력 +7.5% / Lv' },
    { k: 'rate',       name: '공격 속도',       emoji: '⚡', base: 22, step: 16, desc: '공격 속도 +6.5% / Lv' },
    { k: 'def',        name: '방어력',          emoji: '🛡️', base: 20, step: 14, desc: '받는 피해 -4% / Lv (최대 40%)' },
    { k: 'hp',         name: '최대 체력',       emoji: '❤️', base: 18, step: 12, desc: '최대 체력 +18 / Lv (구매 즉시 18 회복)' },
    { k: 'regen',      name: '체력 재생',       emoji: '💚', base: 20, step: 14, desc: '체력 재생 +1.4/초 / Lv' },
    { k: 'lifesteal',  name: '흡혈',            emoji: '🩸', base: 26, step: 18, desc: '흡혈 +1.2% / Lv' },
    { k: 'crit',       name: '치명타 확률',     emoji: '🎯', base: 22, step: 16, desc: '치명타 확률 +2.8% / Lv' },
    { k: 'critDmg',    name: '치명타 피해',     emoji: '💥', base: 24, step: 18, desc: '치명타 피해 +0.10x / Lv' },
    { k: 'cdr',        name: '스킬 쿨타임 감소', emoji: '⏳', base: 24, step: 18, desc: '모든 스킬 쿨타임 -3.5% / Lv' },
    { k: 'baseHp',     name: '거점 최대 체력',  emoji: '🏠', base: 20, step: 14, desc: '거점 최대 체력 +70 / Lv (구매 즉시 70 회복)' },
    { k: 'baseRegen',  name: '거점 체력 재생',  emoji: '🔧', base: 22, step: 16, desc: '거점 체력 재생 +2.0/초 / Lv' },
    { k: 'speed',      name: '이동 속도',       emoji: '👟', base: 18, step: 12, desc: '이동 속도 +4.5% / Lv' },
    { k: 'bean',       name: '원두 획득량',     emoji: '☕', base: 24, step: 18, desc: '원두 획득량 +8% / Lv' }
  ];

const DIFFS = [
    { id: 'normal', name: '보통', cls: '', hpMul: 1.0, dmgMul: 1.0, spawnMul: 1.0, beanMul: 1.0, desc: '적 수 1.0x · 대미지 1.0x · 적 체력 1.0x' },
    { id: 'hard',   name: '어려움', cls: 'hard', hpMul: 2.0, dmgMul: 1.5, spawnMul: 1.5, beanMul: 1.0, desc: '적 수 1.5x · 대미지 1.5x · 적 체력 2.0x' },
    { id: 'hell',   name: '지옥', cls: 'hell', hpMul: 3.0, dmgMul: 2.0, spawnMul: 2.0, beanMul: 1.0, desc: '적 수 2.0x · 대미지 2.0x · 적 체력 3.0x' }
  ];

  const BOSS_TYPES = [
    { id: 'king', name: '왕루왁할매', emoji: '👑', color: '#7c2d12', ring: '#fde047', hpMul: 1.0, speed: 55 },
    { id: 'darkroast', name: '다크로스트 거대할매', emoji: '🔥', color: '#450a0a', ring: '#f97316', hpMul: 1.15, speed: 50 },
    { id: 'affogato', name: '아포가토 빙결할매', emoji: '🧊', color: '#0c4a6e', ring: '#67e8f9', hpMul: 1.08, speed: 58 }
  ];

  const CHAOS_ATTRS = ['explosion', 'homing', 'freeze', 'burn', 'knockback', 'crit', 'lifesteal'];
  const CHAOS_META = {
    explosion: { name: '폭발', color: '#f97316', ico: '💥' },
    homing:    { name: '유도', color: '#38bdf8', ico: '🛰️' },
    freeze:    { name: '빙결', color: '#67e8f9', ico: '❄️' },
    burn:      { name: '화상', color: '#ef4444', ico: '🔥' },
    knockback: { name: '넉백', color: '#e2e8f0', ico: '💨' },
    crit:      { name: '치명타', color: '#fde047', ico: '⚡' },
    lifesteal: { name: '흡혈', color: '#f43f5e', ico: '🩸' }
  };

  /* 캐릭터 9종 데이터 */
  const CHARS = [
    {
      id: 'yucheon', name: '최유천', role: '고속 연사 · 배설 · 카오스 탄막',
      desc: '우리의 개야매 사수. 명중률은 형편없어도 일단 빠릅니다. 구르면서 배설도 하고, 혼돈의 카오스 탄막으로 루왁할매를 알록달록하게 갈아버립니다.',
      hp: 135, speed: 245, damage: 22, fireRate: 0.25,
      traitName: '개야매 사수', traitDesc: '현재 공격 속도에 비례해 공격력이 상승합니다.',
      skillIco: '🔫', skillName: '야매 난사', skillDesc: '명중률이 낮아지지만 공속 대폭 상승', skillCd: 7, aw1Desc: '무기 공격 1회마다 특수 탄환(관통·유도·소폭발) 추가 발사',
      skill2Ico: '💩', skill2Name: '롤링 배설', skill2Desc: '구르기 후 다수 적에게 배설물 발사(이속·공속 감소)', skill2Cd: 6, aw2Desc: '배설물 웅덩이 생성(감속 + 받는 피해 증가)',
      ultIco: '🎲', ultName: '카오스 유천 래피드', ultDesc: '탄환에 무작위 속성(폭발/유도/빙결/화상/넉백/치명타/흡혈)', ultCd: 18, awUltDesc: '탄환에 속성 3가지 동시 부여',
      trName: 'THE 최유천', trDesc: '1스킬 무제한+유도 미사일 / 2스킬 웅덩이 확장+폭발 / 궁극기 7속성 전부 부여 / 무기→고백 공세'
    },
    {
      id: 'jegal', name: '제갈문', role: '회복 · 루왁 분출 · 지속 압박',
      desc: '최후의 루왁커피 메이커. 특제 루왁으로 자신과 거점은 회복하고 적은 공격하는 더럽고 이기적인 캐릭터입니다.',
      hp: 165, speed: 215, damage: 24, fireRate: 0.34,
      traitName: '에구구', traitDesc: '체력을 회복할 때마다 무작위 적에게 회복량만큼 피해를 줍니다.',
      skillIco: '☕', skillName: '핫 루왁 버스트', skillDesc: '360° 뜨거운 루왁 분출, 자신과 범위 내 거점 회복', skillCd: 7.5, aw1Desc: '기지도 동시 발동 + 적 화상 부여',
      skill2Ico: '🌊', skill2Name: '루왁 스트림', skill2Desc: '전방 부채꼴로 뜨거운 루왁 연속 분출', skill2Cd: 8, aw2Desc: '각도 확장 + 노출 적 받는 피해 상승',
      ultIco: '🌪️', ultName: '레전드 루왁 폭풍', ultDesc: '주변에 루왁 폭풍+이속·공격력 감소+본인·기지 지속 회복', ultCd: 20, awUltDesc: '피격 적에게 추가 폭발 피해',
      trName: '전성기 제갈문 컴백', trDesc: '1스킬 2연속 발동 / 2스킬 누적 노출 취약 증가 / 궁극기 원두 비례 피해+처치 원두 / 무기→미친 개딱딱한 원두 발사기'
    },
    {
      id: 'bae', name: '배현수', role: '견인 · 푸드트럭 돌진 · 근접 전사',
      desc: '일단 초당대로 오고 생각해야 합니다. 에꼴 뒷@구녕 최고! 적을 땡기고 잡아채는 근접 전사입니다.',
      hp: 210, speed: 230, damage: 28, fireRate: 0.38,
      traitName: '잡어채', traitDesc: '스킬로 땡겨온 적에게 3초 동안 가하는 피해가 2배로 증가합니다.',
      skillIco: '🪝', skillName: '땡기고!', skillDesc: '범위 내 적을 땡겨와 피해 (덩치 클수록 약하게 끌림)', skillCd: 6, aw1Desc: '땡겨온 적 1초간 기절',
      skill2Ico: '🚚', skill2Name: '초당대의 질주', skill2Desc: '민트색 초당대 푸드트럭 돌진(무적) 후 발사', skill2Cd: 9, aw2Desc: '트럭 경로에 불길 + 치인 적 감속',
      ultIco: '🕳️', ultName: '블랙홀 땡기고!!', ultDesc: '전장의 모든 적을 강한 피해와 함께 아주 강하게 견인', ultCd: 19, awUltDesc: '추가 충격파 발사',
      trName: '에꼴 뒷구녕 배현수', trDesc: '1스킬 기절 / 2스킬 적 끌고 벽 충돌 폭발 / 궁극기 지속 블랙홀+공격력 감소 / 무기→초초&당당이급 후라이팬'
    },
    {
      id: 'moon', name: '문종필', role: '큐알 스캔 · 신문 랜덤 유틸 · 광역',
      desc: '큐알코드를 사랑하고 너는 정말 싫어하는 표독한 교감 선생님입니다. 큐알 코드 스캔으로 다수의 적을 상대합니다.',
      hp: 145, speed: 225, damage: 25, fireRate: 0.34,
      traitName: '큐알 스캔 완료', traitDesc: '스킬로 스캔된 적은 원두 드롭량이 크게 증가합니다.',
      skillIco: '📱', skillName: '큐알코드 스캔', skillDesc: '범위 내 다수의 적을 스캔해 피해 부여', skillCd: 6, aw1Desc: '스캔된 적에게 추가 폭발 피해',
      skill2Ico: '📰', skill2Name: '신문기사 베껴쓰기', skill2Desc: '경제/사회/범죄/문화/국제 중 무작위 기사 효과 발동', skill2Cd: 7, aw2Desc: '동시에 2개의 기사를 베껴씀',
      ultIco: '📡', ultName: '스캔 킬링필드', ultDesc: '필드 모든 적 스캔 피해 (보스·엘리트 추가 피해)', ultCd: 18, awUltDesc: '폭발 피해 + 2초 기절 + 받는 피해 상승',
      trName: '개꼰대 교감 문종필', trDesc: '1스킬 스캔당 유도 큐알탄 / 2스킬 5종 전체 발동 / 궁극기 확률 즉사(보스 대피해) / 무기→레전드 큐알코드 스캐너'
    },
    {
      id: 'an', name: '안인술', role: '유인 · 조명 폭발 · 체력 스케일링',
      desc: '설교를 좋아하고, 조명나무를 사랑합니다. 조명 공격으로 좀비들을 유인해 날려버립니다.',
      hp: 205, speed: 215, damage: 23, fireRate: 0.36,
      traitName: '조명 전력 공급', traitDesc: '최대 체력에 비례해 스킬의 피해량과 범위가 증가합니다.',
      skillIco: '💡', skillName: '조명 수류탄', skillDesc: '주변 적을 유인한 뒤 조명 폭발', skillCd: 7, aw1Desc: '피격 적 공격력·이동 속도 감소',
      skill2Ico: '🦘', skill2Name: '전남 서남권 유일의 점프', skill2Desc: '도약 회피 후 착지 시 조명 폭발 및 넉백', skill2Cd: 6.5, aw2Desc: '도약 시에도 폭발 + 착지 후 1초 무적',
      ultIco: '🎄', ultName: '조명나무 대폭발', ultDesc: '조명나무로 필드 모든 적 유인 후 대폭발+1초 기절', ultCd: 20, awUltDesc: '폭발 후 조명 파편 장판 지속 피해',
      trName: '조명나무의 왕, 과학인술', trDesc: '1스킬 적마다 웨이브 HP 증가 / 2스킬 유도 조명탄 / 궁극기 피격 적 취약 증가 / 무기→논스톱 반복 설교'
    },
    {
      id: 'robo', name: '로보천', role: '무제한 레이저 · EMP · 쿨감',
      desc: '6974년 미래에서 넘어온 대루왁할매 최종 결전 변기입니다. 레이저로 루왁할매들을 갈아버립니다.',
      hp: 155, speed: 220, damage: 17, fireRate: 0.14,
      traitName: '유천시스템', traitDesc: '적 처치 시마다 무작위 스킬 하나의 쿨타임이 소량 회복됩니다.',
      skillIco: '🔦', skillName: '유천빔', skillDesc: '전방 무제한 사정거리 히트스캔 레이저 발사', skillCd: 6, aw1Desc: '레이저가 3갈래로 발사됨',
      skill2Ico: '⚡', skill2Name: 'EMP 방출', skill2Desc: '주변 적 피해 및 기절', skill2Cd: 8.5, aw2Desc: '범위 안 탄환 삭제 + 감전(인접 적 동반 피해)',
      ultIco: '🌐', ultName: '오비탈 기가 레이저', ultDesc: '360° 회전하는 무제한 관통 레이저 방출', ultCd: 20, awUltDesc: '반대편으로 한 발 더(총 2발) 방출',
      trName: '로보천 학살 시스템 69', trDesc: '1스킬 벽 5회 반사 / 2스킬 연쇄 EMP / 궁극기 4발+연속 명중 증폭 / 무기→로보천 암즈 Mk.69'
    },
    {
      id: 'kimi', name: '키미 유처넬리', role: 'F1 고속 돌진 · 파츠 강화',
      desc: '유천1 드라이버 챔피언입니다. 무기는 못 쓰지만, 유천1 카로 루왁할매들을 들이받고 깔아뭉갭니다.',
      hp: 200, speed: 295, damage: 30, fireRate: 0.5, noWeapon: true,
      traitName: '패스티스트 랩', traitDesc: '이동 속도에 비례해 스킬 쿨타임 감소, 피해량이 증가합니다.',
      skillIco: '⚡', skillName: 'DRS 부스트', skillDesc: '즉시 돌진(무적)하며 적 넉백·피해', skillCd: 5, aw1Desc: '공격 판정 확장 + 종료 시 폭발',
      skill2Ico: '🛞', skill2Name: '드리프트 스핀', skill2Desc: '차체가 고속 360° 회전하며 주변 타격', skill2Cd: 6, aw2Desc: '피격 적 화상 + 공격력 감소',
      ultIco: '🏎️', ultName: '풀 스로틀 오버드라이브', ultDesc: '이속 증가 + 주기적 배기 폭발', ultCd: 17, awUltDesc: '이동 경로에 불길 + 보스 피해 증가',
      trName: '월드 드라이버 챔피언', trDesc: '1스킬 추가 폭발 / 2스킬 견인+근접 추뎀 / 궁극기 무적+충돌 판정 확장'
    },
    {
      id: 'duo', name: '한호전 듀오', role: '김기원 ↔ 황영만 교대 콤보',
      desc: '우리의 김기원 교수님과 황영만 교수님이 함께합니다. 한 팀으로 교대하며 루왁할매들을 조집니다.',
      hp: 175, speed: 230, damage: 26, fireRate: 0.34,
      traitName: '레전드 교수진', traitDesc: '김기원: 공격력 비례 사정거리 증가 / 황영만: 최대 체력 비례 범위 증가.',
      skillIco: '🔁', skillName: '교대', skillDesc: '김기원↔황영만 교대 및 등장 공격 발동', skillCd: 4.5, aw1Desc: '등장 2초 무적 + 김3연타/황전방위 투척',
      skill2Ico: '⚔️', skill2Name: '한호전피스톤', skill2Desc: '김기원 5연속 찌르기 / 황영만 칵테일 장판 투척', skill2Cd: 7, aw2Desc: '김 10연타 / 황 3발 분산 투척',
      ultIco: '🧹', ultName: '우주보다도 긴 그것', skill2Ult: true, ultDesc: '김기원 69연타+360° 휩쓸기 / 황영만 칵테일 폭풍+회복', ultCd: 19, awUltDesc: '각성 폼 시너지 및 지속/폭발 강화',
      trName: '레전드 초월 한호전', trDesc: '1스킬 기절/장판확장 / 2스킬 점진강화/칵테일 공습 / 궁극기 무제한/누적피해 / 무기→레전드 한호전 마스터키'
    },
    {
      id: 'suhee', name: '박수희', role: '보스 특화 · 덫 · 관통 정밀 저격',
      desc: '이젠 조류뿐만 아니라 루왁할매들도 사냥합니다. 특히 크고 강한 루왁할매들을 즐겨 사냥합니다.',
      hp: 140, speed: 235, damage: 27, fireRate: 0.44,
      traitName: '레전드 표독한 사냥꾼', traitDesc: '스킬 피격 적에게 치명타 피해 & 적 최대 체력 비례 독 대미지를 줍니다.',
      skillIco: '🔫', skillName: '사냥용 엽총', skillDesc: '관통 산탄 발사 (보스 추가 피해)', skillCd: 6, aw1Desc: '피격 적 이동 속도·공격력 감소',
      skill2Ico: '🪤', skill2Name: '레전드 덫 발동', skill2Desc: '가장 강한 적 위치에서 덫 즉시 폭발(대상 추가 피해)', skill2Cd: 7.5, aw2Desc: '피격 적 기절 + 받는 피해 증가',
      ultIco: '🎯', ultName: '레전드 정밀 사격', ultDesc: '가장 강한 적 방향으로 무제한 관통 레이저 발사', ultCd: 17, awUltDesc: '피격 적 폭발 + 레이저 벽 2회 반사',
      trName: '개레전드급 표독함', trDesc: '1스킬 유도 엽총 추가 / 2스킬 본인 위치 덫 설치(최대5) / 궁극기 원두2배·확정치명·치피증 / 무기→1:39 엽총'
    }
  ];

  /* 키미 유처넬리 전용 F1 파츠 (기존 14종 전원 보존) */
  const KIMI_PARTS = [
    { id: 'front_wing',     name: '프론트 윙 에어로',       emoji: '🪽', cost: 150, tags: ['충돌 +40%', 'DRS +40%'],        desc: '날카로운 전방 날개로 다운포스를 높여 차체 충돌 피해와 DRS 부스트 피해가 각각 +40% 증가합니다.' },
    { id: 'slick_tires',    name: '소프트 슬릭 타이어',     emoji: '🛞', cost: 170, tags: ['이속 +18%', '특성 시너지'],     desc: '접지력을 극대화해 이동 속도가 +18% 증가하며, 이속 비례 패스티스트 랩 특성 효율도 함께 올라갑니다.' },
    { id: 'brake_duct',     name: '카본 브레이크 덕트',     emoji: '🧊', cost: 185, tags: ['적 감속 35%', '제어'],          desc: '냉각 열풍과 제동 충격으로 차체에 부딪히거나 키미 스킬에 맞은 적을 2초간 35% 감속시킵니다.' },
    { id: 'diffuser',       name: '언더플로어 디퓨저',     emoji: '🌀', cost: 210, tags: ['흡인 반경 115', '유틸'],        desc: '차체 하부의 강력한 와류로 반경 115px 안의 적들을 살짝 끌어당겨 드리프트 스핀과 충돌에 맞추기 쉽게 합니다.' },
    { id: 'carbon_chassis', name: '카본 모노코크 섀시',     emoji: '🛡️', cost: 220, tags: ['최대HP +75', '방어 +12%'],     desc: '초경량 강화 차체로 최대 체력이 +75 증가(즉시 회복)하고, 받는 피해가 12% 감소합니다.' },
    { id: 'active_susp',    name: '액티브 서스펜션',       emoji: '⚙️', cost: 250, tags: ['연속 충돌 가속', '안정성'],     desc: '차체 충격 흡수 최적화로 충돌 피해 쿨타임이 0.25초 → 0.16초로 줄어들어 밀집 적을 훨씬 빠르게 깔아뭉갭니다.' },
    { id: 'halo_guard',     name: '티타늄 헤일로 보호대',   emoji: '🪖', cost: 265, tags: ['재생 +4.0/s', '무적 +0.35s'],  desc: '운전석 티타늄 보호대로 초당 체력이 4.0 회복되며, 피격 후 무적 시간이 0.35초 연장됩니다.' },
    { id: 'intercooler',    name: '고효율 인터쿨러',       emoji: '❄️', cost: 290, tags: ['쿨감 +12%', '스핀 범위 +20%'],  desc: '엔진 과열을 막아 모든 스킬 쿨타임이 12% 감소하고, 드리프트 스핀의 타격 범위가 20% 넓어집니다.' },
    { id: 'ers_unit',       name: 'ERS 회생제동 시스템',    emoji: '🔋', cost: 310, tags: ['처치 궁쿨 -0.25s', '원두 +18%'], desc: '적 처치 시마다 궁극기 쿨타임이 0.25초 즉시 회복되며, 원두 획득량이 +18% 증가합니다.' },
    { id: 'flame_sidepod',  name: '배기 플레임 사이드포드', emoji: '🔥', cost: 330, tags: ['충돌 화상', '소폭발 56'],       desc: '측면 배기구에서 불꽃을 내뿜어 충돌한 적에게 2.5초 화상을 입히고 반경 56px 소폭발 피해를 줍니다.' },
    { id: 'twin_turbo',     name: '트윈 터보 파워유닛',     emoji: '💨', cost: 360, tags: ['스핀 +65%', '궁극기 +65%'],     desc: '터보 부스트 출력 강화로 드리프트 스핀과 풀 스로틀 오버드라이브의 피해량이 +65% 증가합니다.' },
    { id: 'nitro_injector', name: '니트로 인젝터',         emoji: '🚀', cost: 410, tags: ['DRS 거리 +25%', '치명 +12%'],   desc: '고압 니트로 분사로 DRS 부스트 돌진 거리가 +25% 늘어나며, 모든 충돌·스킬 치명타 확률이 +12% 증가합니다.' },
    { id: 'drs_wing',       name: '유천1 DRS 리어 윙',      emoji: '🏁', cost: 460, tags: ['충돌 폭 +16', '쿨감 +12%'],     desc: '초대형 가변 리어 윙 장착으로 차체 충돌 판정이 넓어지고 스킬 쿨타임이 추가로 12% 감소합니다.' },
    { id: 'v12_engine',     name: '유천1 V12 슈퍼 엔진',    emoji: '👑', cost: 580, tags: ['이속 +15%', '전피해 +35%', '치피 +0.4x'], desc: '최종 챔피언 엔진. 이동 속도 +15%, 충돌 및 모든 스킬 피해 +35%, 치명타 피해 +0.4배 상승!' }
  ];

  /* 기본 무기 정의 */
  const BASE_WEAPON_DEF = {
    yucheon: {
      id: 'base', name: '야매 권총', emoji: '🔫', rate: 1.0, dmgMul: 1.0, count: 1, spread: 0.14, speed: 680, pierce: 0, color: '#fbbf24',
      desc: '최유천의 기본 권총. 정확도는 다소 흔들리지만 연사 속도가 빠르고 조작이 가볍습니다.',
      evoName: '고백 공세', evoEmoji: '💌', evoDesc: '고정 11발의 유도 탄환을 부채꼴로 연사하며 화면 끝까지 추적합니다.'
    },
    jegal: {
      id: 'base', name: '딱딱한 원두', emoji: '☕', rate: 1.0, dmgMul: 1.0, count: 1, spread: 0.08, speed: 600, pierce: 0, color: '#b45309',
      desc: '제갈문의 기본 투척 무기. 바싹 볶은 단단한 루왁 원두를 직선으로 던져 맞춥니다.',
      evoName: '미친 개딱딱한 원두 발사기', evoEmoji: '💥', evoDesc: '원두 피해 대폭 증가 + 적중 시 0.5초 기절과 강한 넉백을 가합니다.'
    },
    bae: {
      id: 'base', name: '잡어채 후라이팬', emoji: '🍳', melee: true, range: 96, arc: Math.PI * 0.5, rate: 0.95, dmgMul: 1.25, knockback: 0, color: '#94a3b8',
      desc: '배현수의 기본 근접 무기. 전방 90° 범위를 묵직하게 후려치며, 넉백이 없어 연속 타격에 유리합니다.',
      evoName: '초초&당당이급 후라이팬', evoEmoji: '🥘', evoDesc: '360° 전방위 회전 타격으로 진화하며, 적중 시 적을 자신 쪽으로 살짝 땡겨옵니다.'
    },
    moon: {
      id: 'base', name: '큐알코드가 인쇄된 종이', emoji: '📄', rate: 1.0, dmgMul: 1.0, count: 1, spread: 0.06, speed: 640, pierce: 2, color: '#e2e8f0',
      desc: '문종필의 기본 투척 무기. 최대 2명의 적을 관통하는 큐알 인쇄 용지를 빠르게 날립니다.',
      evoName: '레전드 큐알코드 스캐너', evoEmoji: '📱', evoDesc: '동서남북 4방향으로 적을 추적하는 유도 관통 큐알 탄환을 동시 발사합니다.'
    },
    an: {
      id: 'base', name: '설교', emoji: '💬', rate: 1.0, dmgMul: 1.0, count: 1, spread: 0.12, speed: 720, pierce: 0, color: '#fef08a',
      desc: '안인술의 기본 원거리 무기. 기호와 문자 형태의 설교를 멀리 날려 적들의 정신을 빼놓습니다.',
      evoName: '논스톱 반복 설교', evoEmoji: '📢', evoDesc: '설교 탄환에 강한 유도 기능과 착탄 시 광역 폭발(반경 78px) 효과가 추가됩니다.'
    },
    robo: {
      id: 'base', name: '로보천 발칸', emoji: '⚙️', rate: 1.0, dmgMul: 0.85, count: 1, spread: 0.12, speed: 780, pierce: 0, color: '#38bdf8',
      desc: '로보천의 기본 연사 무기. 한 발 피해는 낮지만 초고속 탄속과 연사력으로 끊임없이 갈아버립니다.',
      evoName: '로보천 암즈 Mk.69', evoEmoji: '🤖', evoDesc: '고속 발칸 연사에 더해 주기적으로 유도 미사일과 벽 반사 히트스캔 레이저를 자동 발사합니다.'
    },
    duo: {
      id: 'base', name: '김기원 롱스틱/칵테일 셰이커', emoji: '🥢', rate: 1.0, dmgMul: 1.15, color: '#fbbf24', specialTag: '폼 전환형',
      desc: '현재 출격 중인 교수님에 따라 무기가 바뀝니다. 김기원: 롱스틱 직선 찌르기 / 황영만: 감속·화상 독성 칵테일 투척.',
      evoName: '레전드 한호전 마스터키', evoEmoji: '🔑', evoDesc: '전방 롱스틱 찌르기와 동시에 독성 칵테일 탄환 1발을 정면으로 발사합니다.'
    },
    suhee: {
      id: 'base', name: '사냥용 엽총', emoji: '🔫', rate: 1.0, dmgMul: 0.62, count: 5, spread: 0.34, speed: 720, pierce: 0, color: '#fb923c',
      desc: '박수희의 기본 산탄총. 5발의 굵은 산탄을 부채꼴로 뿌려 근중거리 적을 확실하게 제압합니다.',
      evoName: '1:39 엽총', evoEmoji: '🏹', evoDesc: '9발 대량 산탄에 유도 기능과 3회 관통력이 추가되어 보스와 잡몹을 동시에 갈아버립니다.'
    }
  };

  /* 상점 무기 21종 */
  const WEAPONS = [
    { id: 'base', name: '기본 무기', emoji: '🔫', cost: 0, desc: '캐릭터 고유 기본 무기 (초월 시 전용 유천무기로 자동 진화)' },
    { id: 'grinder_shotgun', name: '그라인더 샷건', emoji: '💥', cost: 110, art: 'fine_bean', evoName: '원두 분사기',
      desc: '저가형 산탄총. 부채꼴로 5발의 굵은 원두 탄환을 뿌려 초반 물량 방어에 좋습니다.',
      evoDesc: '산탄이 9발로 대폭 늘어나고 명중한 적에게 1.8초 감속 효과를 부여합니다.',
      rate: 1.25, dmgMul: 0.58, count: 5, spread: 0.36, speed: 690, pierce: 0, color: '#fb923c' },
    { id: 'coffee_smg', name: '커피콩 기관단총', emoji: '⚡', cost: 135, art: 'big_bean_pack', evoName: '원두 폭풍',
      desc: '저가형 기관단총. 단발 피해는 아담하지만 빠른 연사 속도로 단일 적을 꾸준히 깎습니다.',
      evoDesc: '연사 주기가 35% 빨라져 탄막처럼 뿜어내는 폭풍 기관단총으로 진화합니다.',
      rate: 0.42, dmgMul: 0.78, count: 1, spread: 0.16, speed: 720, pierce: 0, color: '#facc15' },
    { id: 'yame_dual', name: '개야매 쌍권총', emoji: '🔫', cost: 185, art: 'twin_bar', evoName: '아킴보-유천',
      desc: '중저가형 원거리 무기. 양손으로 2발씩 경쾌하게 난사해 안정적인 화력을 냅니다.',
      evoDesc: '연사 속도가 크게 빨라지고 모든 탄환에 1회 관통력이 추가됩니다.',
      rate: 0.62, dmgMul: 0.88, count: 2, spread: 0.2, speed: 740, pierce: 0, color: '#fde047' },
    { id: 'smart_launcher', name: '스마트 유천포', emoji: '🚀', cost: 240, art: 'cheon_gpt', evoName: '집요한 유천',
      desc: '중저가형 유도 로켓 런처. 적을 따라가는 폭발 로켓(반경 92px)을 발사해 뭉친 적을 쓸어담습니다.',
      evoDesc: '유도 추적 성능이 2배 이상 강화되고 폭발 범위가 1.6배로 크게 확장됩니다.',
      rate: 0.85, dmgMul: 2.25, count: 1, spread: 0.06, speed: 640, pierce: 0, homing: 0.10, splash: 92, color: '#f97316' },
    { id: 'mokapot_throw', name: '모카포트 투척', emoji: '🪃', cost: 260, art: 'temu_handmill', evoName: '테무산 양산형 모카포트',
      desc: '모카포트를 부메랑처럼 던진다. 경로상의 모든 적을 관통하며 왕복 2회 타격이 가능하다.',
      evoDesc: '모카포트를 추가로 두 개 더 던진다(총 3개). 피격된 적은 쇳독이 올라 지속 피해를 입는다.',
      rate: 0.95, dmgMul: 1.55, count: 1, spread: 0.2, speed: 560, boomerang: true, specialTag: '부메랑 관통', color: '#f59e0b' },
    { id: 'yc_roaster', name: '유천 로스터', emoji: '🔥', cost: 280, art: 'napalm', evoName: '파이어유천',
      desc: '중가형 화염방사기. 짧은 주기로 퍼져 나가는 불꽃을 연속 방사해 지속 화상(3초) 피해를 누적합니다.',
      evoDesc: '방사 범위와 사거리가 넓어지고 같은 적을 연속으로 맞힐수록 피해가 최대 12스택까지 증폭됩니다.',
      rate: 0.18, dmgMul: 0.34, count: 3, spread: 0.42, speed: 440, pierce: 6, burn: 3.0, flame: true, specialTag: '화염 방사', color: '#ef4444' },
    { id: 'bean_sniper', name: '커피콩 스나이퍼', emoji: '🎯', cost: 320, art: 'sharp_eye', evoName: '초고속 유천 레일건',
      desc: '중가형 관통 저격총. 6명 관통하는 고속 탄환으로 높은 단발 피해와 보스 저격에 강합니다.',
      evoDesc: '화면 끝까지 즉시 도달하는 히트스캔 레일건으로 변경되며, 치명타 시 광역 폭발합니다.',
      rate: 1.15, dmgMul: 3.6, count: 1, spread: 0.02, speed: 1120, pierce: 6, color: '#38bdf8' },
    { id: 'coldbrew_cooler', name: '콜드브루 냉각기', emoji: '❄️', cost: 350, art: 'ice_maker', evoName: '아이스에이지 유천',
      desc: '중가형 감속 기관총. 빠른 연사로 명중한 적을 1.5초간 감속시켜 거점 접근을 막아줍니다.',
      evoDesc: '같은 적을 4회 연속 타격할 때마다 1초간 완전 빙결(기절) 시킵니다.',
      rate: 0.44, dmgMul: 1.15, count: 1, spread: 0.12, speed: 740, pierce: 1, slow: 1.5, color: '#67e8f9' },
    { id: 'luwak_capsule', name: '루왁캡슐 발사기', emoji: '💊', cost: 365, art: 'overpress_luwak', evoName: '루왁 클러스터 캡슐',
      desc: '짧은 사정거리의 루왁 캡슐을 발사한다. 명중하지 않아도 바닥에 남으며, 밟으면 폭발한다.',
      evoDesc: '루왁 캡슐이 사방으로 미니 루왁 캡슐을 퍼트려 연쇄 추가 폭발을 일으킨다.',
      rate: 0.95, dmgMul: 2.35, capsule: true, specialTag: '잔류 폭발 캡슐', color: '#f97316' },
    { id: 'steam_blaster', name: '스팀 블래스터', emoji: '♨️', cost: 420, art: 'steam_nozzle', evoName: '스팀 버스터',
      desc: '중고가형 증기 방사기. 2회 관통하는 5갈래 증기를 부채꼴로 뿜어 다수 적을 견제합니다.',
      evoDesc: '부채꼴 각도가 더욱 넓어지며 증기에 화상(2.8초)과 감속(1.8초) 효과가 동시에 붙습니다.',
      rate: 0.9, dmgMul: 0.72, count: 5, spread: 0.52, speed: 560, pierce: 2, color: '#cbd5e1' },
    { id: 'yc_satellite', name: '유천식 인공위성', emoji: '🛰️', cost: 460, art: 'electric_fence', evoName: '유천 궤도 타격기',
      desc: '플레이어 주위를 공전하는 미니 유천 셋(3개)으로 공격한다.',
      evoDesc: '인공위성 5개가 공전하며 공전 속도가 더 빨라진다. 몇 초마다 필드 위 가장 강한 적 위치를 궤도 타격한다.',
      rate: 1.0, dmgMul: 1.45, satellite: true, specialTag: '미니 유천 공전', color: '#38bdf8' },
    { id: 'yc_gatling', name: '유천 개틀링', emoji: '🔥', cost: 520, art: 'yc_coolant', evoName: '인피니티 유천탄',
      desc: '중고가형 고속 개틀링. 압도적인 탄속과 3발 동시 고속 연사로 화면을 탄환으로 채웁니다.',
      evoDesc: '동시 발사 탄환이 5발로 늘고 연사 속도가 38% 추가로 빨라집니다.',
      rate: 0.28, dmgMul: 0.82, count: 3, spread: 0.24, speed: 820, pierce: 0, color: '#fbbf24' },
    { id: 'taser_gun', name: '테이저 유천건', emoji: '⚡', cost: 640, art: 'tesla_coil', evoName: '짜릿한 유천포',
      desc: '고가형 체인 라이트닝 무기. 맞힌 적을 중심으로 최대 3명까지 감전 번개가 연쇄 전이됩니다.',
      evoDesc: '한 번에 3줄기 번개를 쏘며 각 줄기가 최대 6명까지 연쇄 감전시킵니다.',
      rate: 0.56, dmgMul: 2.0, chain: true, color: '#7dd3fc' },
    { id: 'affogato_blaster', name: '아포가토 유천 블래스터', emoji: '🍨', cost: 720, art: 'kidney_stone', evoName: '하이브리드 유천 블래스터',
      desc: '고가형 복합 무기. 화상을 거는 커피탄과 감속을 거는 아이스크림탄을 2발씩 동시에 발사합니다.',
      evoDesc: '적중 시 4방향 파편을 뿌리는 개딱딱한 요로결석 탄환이 발사 로테이션에 추가됩니다.',
      rate: 0.38, dmgMul: 1.95, count: 2, spread: 0.24, speed: 740, pierce: 0, affogato: true, color: '#f472b6' },
    { id: 'baby_launcher', name: '베이비 유천 발사기', emoji: '👶', cost: 820, art: 'yc_formula', evoName: '유천 베이비붐',
      desc: '고가형 특수 발사기. 날아가는 도중 주변 적에게 추가 미니탄을 쏘는 베이비 유천 2발을 날립니다.',
      evoDesc: '베이비 유천 4발을 동시 발사하며, 적에게 명중 시 반경 95px 광역 폭발합니다.',
      rate: 0.82, dmgMul: 2.6, count: 2, spread: 0.2, speed: 460, pierce: 0, baby: true, color: '#fde047' },
    { id: 'yc_bat', name: '유천 배트', emoji: '🏏', cost: 95, art: 'yc_ball', evoName: '4번 유천',
      desc: '저가형 근접 무기. 전방 120° 범위(112px)를 강하게 후려쳐 적들을 크게 밀쳐냅니다.',
      evoDesc: '135° 범위로 확장되고 기절(0.75초)이 추가되며, 벽에 5회 튕기는 관통 유천볼을 날립니다.',
      melee: true, range: 112, arc: Math.PI * (120 / 180), rate: 0.92, dmgMul: 1.55, knockback: 95, color: '#fbbf24' },
    { id: 'yc_spear', name: '유천 스피어', emoji: '🔱', cost: 130, art: 'long_arm', evoName: '유~~~천 스피어',
      desc: '저가형 근접 찌르기 무기. 긴 사정거리(165px)로 찔러 출혈(3초) 지속 피해를 남깁니다.',
      evoDesc: '사정거리가 1.6배(264px)로 초장거리화되어 원거리 적도 안전하게 찔러버립니다.',
      melee: true, spear: true, range: 165, arc: 0.55, rate: 0.85, dmgMul: 1.55, bleed: true, color: '#94a3b8' },
    { id: 'bean_scythe', name: '원두 수확용 대낫', emoji: '⚔️', cost: 260, art: 'harvest_yc', evoName: '원두 수확 마스터',
      desc: '중가형 근접 무기. 넓은 160° 베기와 함께 처치 시마다 원두를 +1개 추가 수확합니다.',
      evoDesc: '180° 범위로 확장되며, 공격 10회마다 트랙터를 휘둘러 광역 넉백·기절·대피해를 줍니다.',
      melee: true, range: 135, arc: Math.PI * (160 / 180), rate: 0.82, dmgMul: 2.25, harvest: true, color: '#a855f7' },
    { id: 'yc_tamper', name: '유천식 탬핑', emoji: '🔨', cost: 310, art: 'stomp_yc', evoName: '레전드 유천해머',
      desc: '중가형 360° 근접 무기. 주변 전범위를 내리찍어 묵직한 피해와 0.65초 기절을 겁니다.',
      evoDesc: '사정거리 +45%, 기절 1.25초로 강화되며, 이미 기절 중인 적에게 1.5배 추가 피해를 줍니다.',
      melee: true, range: 124, arc: Math.PI * 2, rate: 1.0, dmgMul: 2.85, stun: 0.65, color: '#f59e0b' },
    { id: 'yc_katana', name: '유천카타나', emoji: '🗡️', cost: 580, art: 'gale_yc', evoName: '유천 지옥참마도',
      desc: '고가형 고속 근접 무기. 190° 초광범위 참격을 빠르게 휘둘러 깊은 출혈을 입힙니다.',
      evoDesc: '240° 범위로 확대되고 기절(0.5초)과 적중 시 광역 폭발 효과가 추가됩니다.',
      melee: true, range: 152, arc: Math.PI * (190 / 180), rate: 0.5, dmgMul: 2.85, bleed: true, color: '#e2e8f0' },
    { id: 'yc_whip', name: '유천맴매', emoji: '🪄', cost: 680, art: 'love_whip', evoName: '때찌때찌 사디스트 유천',
      desc: '고가형 보스 특화 근접 무기. 좁은 60° 타격이지만 엘리트와 보스에게 2.2배 피해를 줍니다.',
      evoDesc: '90° 범위 + 적중 시 체력 회복 + 피버 타임 중 원두 대량 생산 + 광역 폭발 효과가 붙습니다.',
      melee: true, range: 162, arc: Math.PI / 3, rate: 0.58, dmgMul: 2.45, bossMul: 2.2, color: '#f43f5e' }
  ];

  /* 보스 아티팩트 21종 */
  const ARTIFACTS = [
    { id: 'fine_bean', name: '곱게 갈린 원두', emoji: '🫘', desc: '탄환 수 +1발' },
    { id: 'big_bean_pack', name: '대용량 원두 팩', emoji: '📦', desc: '연사 속도 소폭 감소 · 공격 9회당 커피콩 탄환 발사' },
    { id: 'twin_bar', name: '유천쌍쌍바', emoji: '🍦', desc: '공격 방향의 반대편으로 추가 탄환 발사' },
    { id: 'cheon_gpt', name: '천GPT', emoji: '🤖', desc: '탄환에 유도 기능 추가/강화' },
    { id: 'napalm', name: '네이팜 로스팅유', emoji: '🔥', desc: '무기에 화상 효과 부여/강화' },
    { id: 'sharp_eye', name: '예리한 유천의 눈', emoji: '👁️', desc: '치명타 확률 +10% · 치명타 피해 +0.45배' },
    { id: 'ice_maker', name: '레전드 제빙기', emoji: '🧊', desc: '무기에 감속 효과 추가' },
    { id: 'steam_nozzle', name: '초고압 스팀 노즐', emoji: '♨️', desc: '기지에 주기적 증기 폭발 추가 · 기지 재생력 +5/초' },
    { id: 'yc_coolant', name: '유천 냉각수', emoji: '🧴', desc: '궁극기(Q) 쿨타임 -28%' },
    { id: 'tesla_coil', name: '유천 테슬라 코일', emoji: '⚛️', desc: '주기적 방전 효과 · 방전 적중 시 원두 드랍' },
    { id: 'kidney_stone', name: '개딱딱한 유천 요로결석', emoji: '🪨', desc: '거점이 받는 피해 35% 감소' },
    { id: 'yc_formula', name: '유천 분유', emoji: '🍼', desc: '초당 플레이어 최대 체력의 0.69% 치유' },
    { id: 'yc_ball', name: '유천볼', emoji: '⚾', desc: '근접 공격 시 바라보는 방향으로 유천볼 발사' },
    { id: 'long_arm', name: '긴팔원숭이 유천', emoji: '🐒', desc: '근접 무기의 사정거리 +35%' },
    { id: 'harvest_yc', name: '풍년유천', emoji: '🌾', desc: '적 처치 시 체력 회복 · 흡혈량 +4%' },
    { id: 'stomp_yc', name: '쿵쾅쿵쾅 유천', emoji: '💥', desc: '피격 시 충격파 발사(넉백) · 최대 체력 +45' },
    { id: 'gale_yc', name: '질풍유천', emoji: '🌪️', desc: '이동 속도 +14% · 근접 5회마다 이속 비례 칼바람 발사' },
    { id: 'love_whip', name: '사랑의 매', emoji: '🦅', desc: '매를 소환해 가장 약한 적을 자동 추적 공격 (공격력 비례)' },
    { id: 'temu_handmill', name: '테무산 핸드밀', emoji: '⚙️', desc: '모든 투사체 크기 증가 (+35%)' },
    { id: 'electric_fence', name: '전기 철조망', emoji: '⚡', desc: '기지 주변의 적을 감전시킨다' },
    { id: 'overpress_luwak', name: '과압 루왁', emoji: '💥', desc: '웨이브 중 기지가 최초로 체력 20% 미만에 도달 시 고압 루왁 폭발로 모든 적을 넉백' }
  ];

  /* 전역 설정 & 런타임 컨테이너 */
  let selectedDiff = DIFFS[1];
  let selectedChar = CHARS[0];
  let myNick = (localStorage.getItem('yc_nick') || '유천요원').slice(0, 10);
  let sfxEnabled = true;
  let allyFxMode = 'dim';   // 'normal' | 'dim' | 'off'
  let dmgNumMode = 'mine';  // 'mine' | 'dim_ally' | 'all'
  let autoAim = true;
  let autoSkill = { s1: false, s2: false, ult: false };

  let state = 'lobby'; // 'lobby' | 'start' | 'art' | 'play' | 'shop' | 'pause' | 'victory' | 'gameover'
  let players = {};    // players[playerId]
  let playerOrder = [];
  let myId = LOCAL_DEFAULT_ID;
  let isMulti = false;
  let isHost = true;

  let base = null;
  let wave = 1;
  let spawnQueue = 0, spawnTimer = 0, waveRewardMul = 1.0;
  let goldenSpawnedInWave = false;
  let overpressTriggeredInWave = false;
  let gameTime = 0, lastTime = 0;
  let bestWave = Number(localStorage.getItem('yc_best_wave') || 0);
  let prestige = Number(localStorage.getItem('yc_prestige') || 0);
  let enemyIdSeq = 1;
  let endlessPassed = false;
  let shopTab = 'weapons';
  let weaponFilter = 'all';
  let activeMutations = { deathBullets: false, haste: false, blind: false, deathBlast: false };

  const keys = {};
  const mouse = { x: WORLD_W / 2, y: WORLD_H / 2, down: false };
  let enemies = [], bullets = [], eBullets = [], particles = [], floatTexts = [];
  let slashes = [], beams = [], traps = [], puddles = [], poles = [];
  let flames = [], trucks = [], blackholes = [], grenades = [], lightTrees = [];
  let shockwaves = [], qrLines = [], chainLines = [], pendingActions = [];
  let afterimages = [], tireMarks = [], scorchMarks = [], casings = [], muzzleFlashes = [];
  let pickups = [], capsules = [], cocktailAirstrikes = [], hazardZones = [];
  let electricFenceTick = 0, baseHitCd = 0;
  let screenFlash = 0, screenFlashColor = '#ffffff', screenShake = 0, screenShakeTimer = 0;

  /* Web Audio 합성 사운드 시스템 */
  const AudioSys = {
    ctx: null,
    init() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      } catch (e) {}
    },
    tone(freq, endFreq, dur, type = 'square', vol = 0.04) {
      if (!sfxEnabled) return;
      try {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(Math.max(40, freq), t);
        if (endFreq && endFreq !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(t); o.stop(t + dur + 0.02);
      } catch (e) {}
    },
    shoot() { this.tone(520, 180, 0.06, 'triangle', 0.025); },
    shotgun() { this.tone(200, 60, 0.14, 'sawtooth', 0.05); },
    melee() { this.tone(280, 90, 0.1, 'sawtooth', 0.035); },
    boom() { this.tone(140, 38, 0.24, 'sawtooth', 0.055); },
    coin() { this.tone(880, 1320, 0.07, 'sine', 0.018); },
    qr() { this.tone(1100, 1760, 0.1, 'square', 0.025); },
    buy() { this.tone(520, 780, 0.12, 'triangle', 0.04); },
    hit() { this.tone(180, 80, 0.08, 'square', 0.03); }
  };

  /* 전역 유틸리티 */
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
  const getMe = () => players[myId] || null;
  const getPlayer = (id) => players[id] || players[myId] || null;
  const hasArt = (id, p = getMe()) => !!(id && p && p.artifacts && p.artifacts.includes(id));
  const hasKimiPart = (id, p = getMe()) => !!(p && p.char && p.char.id === 'kimi' && p.kimiParts && p.kimiParts.includes(id));

  function addText(x, y, txt, color = '#fde047', size = 14, ownerId = null, isDmg = false, broadcast = true) {
    floatTexts.push({ x, y, txt: String(txt), color, size, life: 0.72, maxLife: 0.72, ownerId, isDmg });
    if (floatTexts.length > 260) floatTexts.shift();
    if (broadcast && isHost && isMulti) {
      netQueueFx({ k: 'text', x: Math.round(x), y: Math.round(y), t: String(txt), c: color, s: size, o: ownerId, d: isDmg ? 1 : 0 });
    }
  }
  function addBurst(x, y, color = '#fb923c', count = 10, spd = 160, ownerId = null, broadcast = true) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = rand(spd * 0.25, spd);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(2.2, 5.2), color, life: rand(0.22, 0.45), maxLife: 0.45, ownerId });
    }
    if (particles.length > 420) particles.splice(0, particles.length - 420);
    if (broadcast && isHost && isMulti) {
      netQueueFx({ k: 'burst', x: Math.round(x), y: Math.round(y), c: color, n: Math.min(18, count), sp: Math.round(spd), o: ownerId });
    }
  }
  function addShockwave(x, y, maxR, color = '#fbbf24', life = 0.35, lineW = 8, ownerId = null, broadcast = true) {
    shockwaves.push({ x, y, r: 8, maxR, color, life, maxLife: life, lineW, ownerId });
    if (broadcast && isHost && isMulti) {
      netQueueFx({ k: 'sw', x: Math.round(x), y: Math.round(y), mr: Math.round(maxR), c: color, l: life, lw: lineW, o: ownerId });
    }
  }
  function addAfterimage(x, y, faceId, ang, tint = '#fbbf24', life = 0.22, ownerId = null) {
    afterimages.push({ x, y, faceId, ang, tint, life, maxLife: life, r: 22, ownerId });
  }
  function addTireMark(x, y, ang, len = 10, alpha = 0.55) {
    tireMarks.push({ x, y, ang, len, alpha, life: 4.5, maxLife: 4.5 });
    if (tireMarks.length > 260) tireMarks.shift();
  }
  function addScorch(x, y, r, color = '#0f172a', life = 3.2) {
    scorchMarks.push({ x, y, r, color, life, maxLife: life });
    if (scorchMarks.length > 40) scorchMarks.shift();
  }
  function addMuzzleFlash(x, y, ang, size = 24, color = '#fde047', spread = 0.45, ownerId = null, broadcast = true) {
    muzzleFlashes.push({ x, y, ang, size, color, spread, life: 0.08, maxLife: 0.08, ownerId });
    if (broadcast && isHost && isMulti) {
      netQueueFx({ k: 'mf', x: Math.round(x), y: Math.round(y), a: +ang.toFixed(2), s: Math.round(size), c: color, o: ownerId });
    }
  }
  function addCasing(x, y, ang) {
    const side = ang + Math.PI / 2 + rand(-0.35, 0.35);
    const spd = rand(80, 150);
    casings.push({ x, y, z: 12, vx: Math.cos(side) * spd, vy: Math.sin(side) * spd, vz: rand(120, 200), rot: rand(0, Math.PI * 2), vrot: rand(-14, 14), life: 0.65, maxLife: 0.65 });
  }
  function triggerScreenShake(power = 5, dur = 0.14) {
    screenShake = Math.max(screenShake, power);
    screenShakeTimer = Math.max(screenShakeTimer, dur);
  }
  function triggerScreenFlash(color = '#fef08a', alpha = 0.25) {
    screenFlashColor = color;
    screenFlash = Math.max(screenFlash, alpha);
  }
  function emitSfx(name, ownerId = null) {
    if (!ownerId || ownerId === myId || !isMulti) {
      if (AudioSys[name]) AudioSys[name]();
    }
    if (isHost && isMulti && ownerId && ownerId !== myId) {
      netQueueFx({ k: 'sfx', n: name, o: ownerId });
    }
  }

  function clampEnemyBounds(e) {
    if (!e) return;
    const pad = e.r + 6;
    if (e.x >= pad && e.x <= WORLD_W - pad && e.y >= pad && e.y <= WORLD_H - pad) e.entered = true;
    if (e.entered) { e.x = clamp(e.x, pad, WORLD_W - pad); e.y = clamp(e.y, pad, WORLD_H - pad); }
  }
  function pushEnemy(e, ang, force) {
    if (!e || e.dead) return;
    const pad = e.r + 6;
    const nx = e.x + Math.cos(ang) * force;
    const ny = e.y + Math.sin(ang) * force;
    if (e.entered) { e.x = clamp(nx, pad, WORLD_W - pad); e.y = clamp(ny, pad, WORLD_H - pad); }
    else { e.x = clamp(nx, Math.min(e.x, pad), Math.max(e.x, WORLD_W - pad)); e.y = clamp(ny, Math.min(e.y, pad), Math.max(e.y, WORLD_H - pad)); }
  }
  function distToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }
  function buildBouncingSegments(sx, sy, ang, maxBounces = 0) {
    const segs = [];
    let cx = sx, cy = sy;
    let vx = Math.cos(ang), vy = Math.sin(ang);
    for (let b = 0; b <= maxBounces; b++) {
      let tMin = Infinity, hitX = false, hitY = false;
      if (vx > 1e-6) { const t = (WORLD_W - cx) / vx; if (t > 1 && t < tMin) { tMin = t; hitX = true; hitY = false; } }
      else if (vx < -1e-6) { const t = (0 - cx) / vx; if (t > 1 && t < tMin) { tMin = t; hitX = true; hitY = false; } }
      if (vy > 1e-6) { const t = (WORLD_H - cy) / vy; if (t > 1 && t < tMin) { tMin = t; hitY = true; hitX = false; } }
      else if (vy < -1e-6) { const t = (0 - cy) / vy; if (t > 1 && t < tMin) { tMin = t; hitY = true; hitX = false; } }
      if (!isFinite(tMin) || tMin <= 0) break;
      const nx = cx + vx * tMin, ny = cy + vy * tMin;
      segs.push({ x1: cx, y1: cy, x2: nx, y2: ny });
      cx = clamp(nx, 1, WORLD_W - 1); cy = clamp(ny, 1, WORLD_H - 1);
      if (hitX) vx = -vx; if (hitY) vy = -vy;
    }
    return segs;
  }
  function angleDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
  function getWeaponById(id) {
    return WEAPONS.find(w => w.id === id) || WEAPONS[0];
  }
  function getCharById(id) {
    return CHARS.find(c => c.id === id) || CHARS[0];
  }
  function getWeaponStatChips(w, evo = false) {
    const chips = [];
    if (!w) return chips;
    if (w.specialTag) chips.push({ cls: 'fx', txt: w.specialTag });
    if (w.dmgMul) chips.push({ cls: 'dmg', txt: `피해 ${w.dmgMul.toFixed(2)}x` });
    if (w.rate) chips.push({ cls: 'spd', txt: `연사 ${(1 / w.rate).toFixed(2)}x` });
    if (w.melee) {
      const deg = w.arc >= Math.PI * 1.99 ? '360°' : `${Math.round((w.arc * 180) / Math.PI)}°`;
      chips.push({ cls: 'rng', txt: `사거리 ${w.range}px` });
      chips.push({ cls: 'rng', txt: `범위 ${deg}` });
      if (w.spear) chips.push({ cls: 'fx', txt: '직선 찌르기' });
    } else if (w.chain) {
      chips.push({ cls: 'fx', txt: evo ? '3줄기×6연쇄' : '3연쇄 번개' });
    } else if (w.boomerang) {
      chips.push({ cls: 'fx', txt: evo ? '3개+쇳독 지속피해' : '왕복 2회 관통' });
    } else if (w.satellite) {
      chips.push({ cls: 'fx', txt: evo ? '5기+궤도 타격' : '3기 공전' });
    } else if (w.capsule) {
      chips.push({ cls: 'fx', txt: evo ? '클러스터 연쇄폭발' : '바닥 잔류 폭발' });
    } else if (w.count) {
      chips.push({ cls: 'rng', txt: `탄환 ${w.count}발` });
    }
    if (w.pierce > 0) chips.push({ cls: 'fx', txt: `관통 ${w.pierce}` });
    if (w.homing) chips.push({ cls: 'fx', txt: '유도' });
    if (w.splash) chips.push({ cls: 'fx', txt: `폭발 ${w.splash}` });
    if (w.burn) chips.push({ cls: 'fx', txt: '화상' });
    if (w.slow) chips.push({ cls: 'fx', txt: '감속' });
    if (w.bleed) chips.push({ cls: 'fx', txt: '출혈' });
    if (w.stun) chips.push({ cls: 'fx', txt: `기절 ${w.stun}s` });
    if (w.knockback) chips.push({ cls: 'fx', txt: '넉백' });
    if (w.bossMul) chips.push({ cls: 'dmg', txt: `보스 ${w.bossMul}x` });
    if (w.harvest) chips.push({ cls: 'spd', txt: '처치 원두+1' });
    if (w.affogato) chips.push({ cls: 'fx', txt: evo ? '화상/감속/파편' : '화상/감속' });
    if (w.baby) chips.push({ cls: 'fx', txt: '분열 사격' });
    return chips;
  }

  /* 플레이어 상태 팩토리 */
  function createPlayerState(id, name, char, x, y) {
    const startHp = char.hp + prestige * 25;
    return {
      id, name: name || '유천요원',
      char, x, y, r: PLAYER_RADIUS, facingAng: -Math.PI / 2,
      hp: startHp, maxHp: startHp, tempMaxHp: 0,
      dead: false, reviveTimer: 0,
      speed: char.speed, damage: char.damage * (1 + prestige * 0.15),
      fireRate: char.fireRate, crit: 0.08, critDmg: 1.8, lifesteal: 0,
      beans: 220 + prestige * 40,
      combo: 0, comboTimer: 0, feverTimer: 0, feverCombo: 0,
      weapon: WEAPONS[0], ownedWeapons: ['base'],
      kimiParts: [], ownedKimiParts: [],
      artifacts: [], evolvedIds: [], traitOwned: false,
      s1Lv: 1, s2Lv: 1, ultLv: 1,
      aw1: false, aw2: false, awUlt: false,
      transcended: false, s1Cd: 0, s2Cd: 0, ultCd: 0, invul: 0,
      upgrades: { dmg: 0, rate: 0, def: 0, hp: 0, regen: 0, lifesteal: 0, crit: 0, critDmg: 0, cdr: 0, baseHp: 0, baseRegen: 0, speed: 0, bean: 0 },
      overclock: { dmg: 0, rate: 0, crit: 0, turret: 0 },
      artBoxBoughtCount: 0,
      artPending: false, artRerollUsed: false, artChoicePool: [], artLastShownIds: [], artChoiceFromShop: false,
      ready: false, wantDoubleWave: false,
      blindTimer: 0,
      input: { mx: 0, my: 0, aimAng: -Math.PI / 2, autoAim: true, autoSkill: { s1: false, s2: false, ult: false } },
      // 캐릭터별 독립 상태
      duoForm: 0,
      rapidTimer: 0, rapidInfinite: false, rapidMissileCd: 0,
      chaosTimer: 0,
      luwakStream: null, luwakStormTimer: 0, luwakStormTick: 0,
      jegalTraitVisualTick: 0,
      dashTimer: 0, dashCd: 0, dashMove: null,
      kimCombo: null,
      cocktailFountainTimer: 0, cocktailFountainTick: 0,
      orbitalLaser: null,
      overdriveTimer: 0, overdriveTick: 0, overdriveTrailTick: 0,
      moonBarrierTimer: 0,
      roboMk69MissileCd: 0, roboMk69LaserCd: 0,
      kimiBumpCd: new Map(),
      kimiVel: { vx: 0, vy: 0, angVel: 0 },
      weaponSwingCount: 0, fireTimer: 0,
      artRegenTick: 0, artTeslaTick: 0, playerRegenTick: 1.0,
      satAngle: 0, satHitCd: new Map(), satStrikeCd: 3.2,
      hawk: { active: false, x, y, ang: 0, targetId: null, biteCd: 0 },
      anim: {
        spinTimer: 0, spinDur: 0.5, spinRot: 0, spinTotal: 0,
        rollTimer: 0, rollDur: 0.22, rollAng: 0,
        jumpZ: 0, swapPop: 0, swapColor: '#fde047',
        drsOpen: 0, recoil: 0, tireTick: 0, trailTick: 0
      }
    };
  }