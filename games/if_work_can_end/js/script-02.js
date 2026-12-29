/* ===== 00-data.js ===== */
'use strict';

/**
 * 정적 게임 데이터: 셰프, 레시피, 재료, 손님, 날씨, 튜토리얼.
 * 일반 스크립트로 순서대로 로드되므로 file:// 환경에서도 실행할 수 있습니다.
 */

const ASSET = '';
const INLINE_ASSETS = window.__INLINE_GAME_ASSETS__ || Object.create(null);
function assetUrl(name) { return INLINE_ASSETS[name] || ''; }

const SAVE_KEY = 'kitchen_chronicle_web_v1';

const $ = (sel, root = document) => root.querySelector(sel);

const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

const rand = (lo, hi) => lo + Math.random() * (hi - lo);

const pick = arr => arr[Math.floor(Math.random() * arr.length)];

const money = n => `${Math.round(n).toLocaleString('ko-KR')} G`;

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CHEFS = [
  { key: 'fire', name: '아르잔', element: 'FIRE', role: '전직 지휘자', focus: '음악 · 불꽃', skill: 'HEAT RHYTHM', color: '#b94b35', quote: '불은 키우는 것보다, 끝까지 다루는 게 중요하지.', desc: '음악과 불꽃을 다루는 인외 셰프. 박자와 호흡을 읽어 화력을 조절한다.', stats: { 화력: 95, 제어: 72, 속도: 88 }, art: 'chef_fire.webp', line: ['박자를 놓치지 마. 불은 네 호흡을 따라올 거야.', '좋아. 지금은 불꽃이 네 손을 믿고 있군.', '급하게 몰아붙이지 마. 마지막 한 박자까지.'] },
  { key: 'water', name: '마엘', element: 'WATER', role: '물의 사제', focus: '물 · 낚시', skill: 'DEEP FLOW', color: '#4f8794', quote: '급하게 잡으려 하지 마세요. 먼저 흐름을 살펴봐요.', desc: '물과 세척의 기술을 가르친다. 낚시와 정화, 회복을 돕는다.', stats: { 화력: 35, 제어: 98, 속도: 65 }, art: 'chef_water.webp', line: ['마임(מַיִם)의 흐름을 보세요. 서두를 필요 없어요.', '타호르(טָהוֹר). 맑은 물처럼 차분하게.', '샬롬(שָׁלוֹם). 이제 재료가 제 모습을 찾았어요.'] },
  { key: 'blade', name: '아스텔', element: 'BLADE', role: '천사 기사', focus: '손질 · 조리', skill: 'PERFECT CUT', color: '#9b8d77', quote: '정확한 손질은 버릴 것을 고르는 데서 시작합니다.', desc: '정교한 손질과 조리 기술을 가르친다. 재료 낭비를 줄이고 정확성을 중시한다.', stats: { 화력: 60, 제어: 96, 속도: 94 }, art: 'chef_blade.webp', line: ['헤레브(חֶרֶב). 한 번의 동작에 의도를 담으십시오.', '에메트(אֱמֶת). 재료의 결을 거스르지 마십시오.', '정확합니다. 불필요한 동작은 없었습니다.'] },
  { key: 'nature', name: '베르단', element: 'NATURE', role: '온실 관리자', focus: '온실 · 식재료', skill: 'GREENHOUSE', color: '#71875d', quote: '싹은 하루아침에 자라지 않아. 돌본 만큼 달라지는 법이지.', desc: '식물과 기계가 섞인 인외 셰프. 온실 환경과 재료의 성장을 관리한다.', stats: { 화력: 50, 제어: 80, 속도: 72 }, art: 'chef_nature.webp', line: ['정단분열조직의 세포 분열이 활발해지는 시기를 살펴봐.', '잎맥을 따라 물관과 체관이 양분과 수분을 운반하지.', '개화와 결실은 광주기와 생육 단계에 맞춰 관찰해야 해.'] }
];

// 셰프 선택 화면과 인물 기록에 함께 사용하는 공식 소개 데이터.
const CHEF_PROFILES = {
  fire: {
    intro: '한때 무대 전체를 지휘했던 서커스 단장 출신 셰프. 지금은 불꽃과 음악의 박자를 읽으며 주방의 화력을 이끕니다. 강한 불과 빠른 템포를 다루는 데 능하지만, 마지막 순간까지 흐름을 통제하는 것을 가장 중요하게 여깁니다.',
    specialty: '화구 · 화력 조절 · 공격적인 조리',
    guidance: '불을 무작정 키우기보다 요리의 호흡에 맞춰 유지하세요.'
  },
  water: {
    intro: '물의 사제로, 흐르는 물과 정화의 의식을 통해 재료의 본래 모습을 되찾게 합니다. 세척과 회복에 능하며 강의 흐름을 읽는 낚시에도 조예가 깊습니다. 서두르기보다 주변의 변화를 살피는 차분한 태도를 가르칩니다.',
    specialty: '정화 · 세척 · 회복 · 낚시',
    guidance: '빛이 나타나는 순간과 물결이 바뀌는 순간을 놓치지 마세요.'
  },
  blade: {
    intro: '천사 기사 출신의 셰프. 절제된 움직임과 정확한 칼끝으로 재료의 결을 읽고, 필요한 부분만 남기는 손질을 중시합니다. 실수를 허용하지 않을 만큼 엄격하지만, 그 기준은 언제나 재료를 가장 온전하게 살리기 위한 것입니다.',
    specialty: '재료 손질 · 정밀 조리 · 공격',
    guidance: '칼을 대기 전에 어디를 남기고 어디를 덜어낼지 먼저 판단하세요.'
  },
  nature: {
    intro: '식물과 생장 환경을 연구하는 온실 관리자. 씨앗의 발아부터 생육과 개화, 수확 적기까지 식물의 변화를 세밀하게 관찰합니다. 재료를 단순한 식품이 아니라 살아온 환경과 성장 과정이 담긴 존재로 바라봅니다.',
    specialty: '온실 관리 · 식물학 · 식재료 재배',
    guidance: '잎의 상태와 생육 단계, 광주기와 수분 조건을 함께 살펴보세요.'
  }
};

// 주방에서 셰프를 누르면 각자의 전문 분야와 어휘로 새 대사를 들려줍니다.
const CHEF_KITCHEN_TALKS = {
  fire: [
    'Opening은 끝났어. 이제 화구의 온도를 네 호흡에 맞춰 봐.',
    '스포트라이트를 받으려면 마지막 박자까지 흔들리지 않아야 해.',
    '앙코르를 부를 만큼 향이 살아났군. 불꽃을 조금만 더 지켜보자.',
    '오늘은 Finale를 서두르지 마. 불은 오래 다루는 쪽이 이기지.'
  ],
  water: [
    '마임(מַיִם)의 흐름을 보세요. 물은 서두르는 손을 기억해요.',
    '정화의 빛이 나타나면 망설이지 말고 눌러 주세요.',
    '타호르(טָהוֹר). 맑게 가라앉은 뒤에야 재료의 결이 보여요.',
    '샬롬(שָׁלוֹם). 오늘은 물결이 한결 부드럽네요.'
  ],
  blade: [
    '헤레브(חֶרֶב)는 힘보다 의도가 중요합니다. 재료의 결부터 읽으십시오.',
    '에메트(אֱמֶת). 정확함은 불필요한 동작을 덜어내는 일입니다.',
    '칼끝을 재료에 대기 전에 어디서 멈출지 먼저 정하십시오.',
    '좋습니다. 이번 손질에는 낭비가 없습니다.'
  ],
  nature: [
    '잎맥을 따라 수분이 움직이는 방향부터 살펴봐.',
    '발아점은 작지만, 그 안에 다음 생장의 방향이 담겨 있지.',
    '개화 전의 꽃눈은 온도와 광주기에 민감해. 환경부터 확인하자.',
    '수확은 가장 크게 자랐을 때가 아니라 조직이 알맞게 성숙했을 때 하는 거야.'
  ]
};

// 조리 결과를 읽어 주는 셰프별 아나운서 멘트. 풀 셰프는 식물학 어휘만 사용합니다.
const ANNOUNCER_LINES = {
  fire: {
    S: 'FINALE! 화구의 박자가 완벽히 맞았습니다. 마지막 순간까지 불꽃의 리듬이 살아 있는 훌륭한 한 접시입니다.',
    A: 'ENCORE! 향과 화력이 고르게 이어졌습니다. 다시 무대에 올려도 손색없는 완성도입니다.',
    B: '화구의 흐름은 잡았습니다. 다음에는 중간 화력에서 마지막 박자까지 조금 더 안정시켜 보세요.',
    C: '불꽃이 마지막 박자를 놓쳤습니다. 온도를 낮추고 처음부터 호흡을 다시 맞춰야겠습니다.'
  },
  water: {
    S: '타호르(טָהוֹר)! 정화가 맑고 흐름이 고릅니다. 재료 본연의 맛까지 깨끗하게 살아난 완성입니다.',
    A: '마임(מַיִם)의 흐름이 안정적입니다. 수분과 온도의 균형이 접시 끝까지 이어졌습니다.',
    B: '물결은 잡았지만 흐름이 조금 흔들렸습니다. 다음에는 정화의 순간을 놓치지 마세요.',
    C: '아직 탁함이 남아 있습니다. 흐름을 가라앉히고 재료의 상태부터 다시 살펴보세요.'
  },
  blade: {
    S: '에메트(אֱמֶת)! 칼끝의 의도와 재료의 결이 한 치도 어긋나지 않았습니다. 정교한 완성입니다.',
    A: '헤레브(חֶרֶב)의 움직임이 정확했습니다. 불필요한 손실 없이 재료의 형태를 살렸습니다.',
    B: '재료의 결은 읽었지만 몇 동작이 늦었습니다. 손질 순서를 조금 더 간결하게 다듬으십시오.',
    C: '칼끝이 재료의 결을 놓쳤습니다. 첫 손질부터 방향과 힘을 다시 확인해야겠습니다.'
  },
  nature: {
    S: '개화가 절정에 이르렀습니다. 잎맥과 조직의 수분까지 살아 있는 완성입니다. 생육 상태가 가장 좋은 순간을 정확히 담았습니다.',
    A: '발아에서 생육까지의 흐름이 좋습니다. 재료의 향과 조직감이 선명하게 피어났습니다.',
    B: '생육은 안정적이지만 수확 성숙도를 조금 더 살필 필요가 있습니다. 잎의 탄력과 색을 확인해 보세요.',
    C: '생장 조건을 다시 살펴봐야겠습니다. 뿌리의 활착과 잎의 수분 상태부터 확인하세요.'
  }
};

function announcerLineFor(chefKey, grade) {
  return ANNOUNCER_LINES[chefKey]?.[grade] || ANNOUNCER_LINES.fire[grade] || '';
}

function announcerStageLine(chefKey, step, dangerType) {
  const voices = {
    fire: { prep:'화구의 첫 박자를 준비합니다. 재료의 손질부터 리듬을 놓치지 마세요.', clean:'불꽃의 흐름이 흔들리지 않도록 정화 타이밍을 맞춰 주세요.', heat:'화력의 고조 구간입니다. 마지막 박자까지 온도를 통제하세요.' },
    water: { prep:'재료의 결을 따라 손질을 시작합니다. 서두르지 말고 흐름을 읽으세요.', clean:'타호르(טָהוֹר)! 빛이 떠오르는 순간을 놓치지 마세요.', heat:'수분과 온도의 균형을 유지합니다. 잔잔한 흐름을 지켜 주세요.' },
    blade: { prep:'손질 구간 진입. 칼끝의 방향과 재료의 결을 정확히 맞추십시오.', clean:'정화 표식 확인. 불필요한 동작 없이 빛을 정확히 누르십시오.', heat:'마무리 조리 단계입니다. 정확한 온도 제어가 필요합니다.' },
    nature: { prep:'재료 조직을 살피며 손질합니다. 섬유와 잎맥의 방향을 확인하세요.', clean:'정화 단계입니다. 표면의 오염과 수분 상태를 함께 살피세요.', heat:'생육의 온도 균형처럼 화력도 안정적으로 유지해야 합니다.' }
  };
  let line = voices[chefKey]?.[step] || voices.fire[step] || '';
  if (dangerType === 'ballerina' && step === 'prep') line = '거울무용 손질 기믹입니다. 서로 반대로 움직이는 두 표식이 동시에 금빛 구간에 들어올 때 누르세요.';
  if (dangerType === 'joker' && step === 'prep') line = '속임수 주의! 가짜 금빛 구간을 피하고 진짜 손질 구간을 찾아내세요.';
  if (dangerType === 'flower' && step === 'clean') line = '꽃잎 정화가 빠르게 사라집니다. 빛이 나타나면 즉시 눌러 주세요.';
  if (dangerType === 'angel' && step === 'clean') line = '정밀 심판입니다. 정화 표식 여섯 번을 모두 놓치지 마세요.';
  if (dangerType === 'angel' && step === 'heat') line = '적정 화력 구간이 이동합니다. 움직이는 중심을 따라 온도를 조절하세요.';
  return line;
}


const RECIPES = [
  { name: '허브 밀죽', ingredients: { '밀': 2, '허브': 1 }, difficulty: 1, dish_type: '스튜', desc: '밀을 천천히 끓이고 허브 향을 더해 부드럽게 완성한 첫 요리.', art: 3 },
  { name: '불꽃 고추 구이', ingredients: { '붕어': 1, '불꽃 고추': 1 }, difficulty: 2, dish_type: '구이', desc: '불꽃 고추의 매운 향을 입혀 겉면을 바삭하게 구운 생선 요리.', art: 1 },
  { name: '달빛 생선 스튜', ingredients: { '심해어': 1, '달빛 토마토': 1, '허브': 1 }, difficulty: 3, dish_type: '스튜', desc: '심해어와 달빛 토마토를 천천히 끓여 은은한 푸른 국물을 낸 스튜.', art: 2 },
  { name: '황금 버섯 리조또', ingredients: { '황금 버섯': 1, '밀': 1, '허브': 1 }, difficulty: 4, dish_type: '스튜', desc: '황금 버섯과 곡물을 졸여 부드럽고 진한 풍미를 낸 리조또.', art: 3 },
  { name: '화산꿀 불꽃구이', ingredients: { '불꽃뱀 고기': 1, '불꽃꽃': 1, '불꽃꿀': 1 }, difficulty: 5, dish_type: '구이', desc: '불꽃뱀 고기에 불꽃꽃과 불꽃꿀을 입혀 구운 화산 요리.', art: 4 },
  { name: '심해의 푸른 만찬', ingredients: { '붕어': 1, '심해어': 2 }, difficulty: 5, dish_type: '스튜', desc: '붕어와 심해어의 풍미를 한데 끓여 낸 푸른 바다의 만찬.', art: 5 },
  { name: '강철새 날개구이', ingredients: { '강철새 고기': 1, '허브': 1 }, difficulty: 5, dish_type: '구이', desc: '강철새 고기에 허브 향을 더해 겉은 바삭하고 속은 촉촉하게 구운 요리.', art: 6 },
  { name: '불꽃꿀 용암구이', ingredients: { '불꽃꿀': 1, '용암멧돼지 고기': 1 }, difficulty: 5, dish_type: '구이', desc: '용암멧돼지 고기를 발라내고 불꽃꿀을 입혀 구운 요리.', art: 7 },
  { name: '산호보석게 수프', ingredients: { '산호보석게': 1, '심해의 정수': 1 }, difficulty: 5, dish_type: '스튜', desc: '산호보석게 살과 심해의 정수를 더해 끓인 푸른 수프.', art: 8 },
  { name: '황야의 철갑 스테이크', ingredients: { '황야들소 고기': 1, '철갑멧돼지 고기': 1 }, difficulty: 5, dish_type: '구이', desc: '황야들소와 철갑멧돼지의 살을 발라 두툼하게 구워 낸 스테이크.', art: 9 },
  { name: '심홍화밀 유약구이', ingredients: { '용암멧돼지 고기': 1, '불꽃꽃': 1, '심홍화밀': 1 }, difficulty: 5, dish_type: '구이', desc: '위험한 꽃 손님에게서 얻은 심홍화밀을 불꽃꽃과 함께 졸여 용암멧돼지 고기에 입힌 특별 요리.', art: 10 }
];

const ITEMS = [
  ['붕어', 'fish', 12, '강에서 자주 만나는 담백한 생선.'], ['은빛송어', 'fish', 26, '맑은 물살을 따라 움직이는 은빛 비늘의 생선.'], ['심해어', 'fish', 48, '깊은 바다에서 드물게 잡히는 생선.'], ['허브', 'herb', 9, '향을 더하는 기본 허브.'], ['불꽃 고추', 'vegetable', 18, '열기를 머금은 매운 고추.'], ['달빛 토마토', 'vegetable', 26, '밤빛을 머금은 과실.'], ['황금 버섯', 'vegetable', 36, '향이 깊은 희귀 버섯.'], ['수정 가지', 'vegetable', 32, '유리 결정처럼 반짝이는 보랏빛 가지.'], ['서리콩', 'vegetable', 24, '서늘한 이슬을 머금은 푸른 콩.'], ['은방울꽃', 'herb', 28, '은빛 종 모양의 꽃잎에서 향이 번지는 식물.'], ['흑진주 당근', 'vegetable', 31, '검은 윤기가 도는 뿌리채소.'], ['밀', 'grain', 5, '스튜와 반죽에 쓰는 곡물.'], ['불꽃뱀 고기', 'regional', 68, '화산 외곽의 육류 재료.'], ['불꽃꽃', 'regional', 42, '열기 속에서 피어나는 꽃.'], ['불꽃꿀', 'regional', 38, '불꽃벌이 모은 따뜻한 꿀.'], ['용암멧돼지 고기', 'regional', 76, '두꺼운 지방층을 지닌 고기.'], ['산호보석게', 'regional', 66, '산호와 보석이 함께 자란 게.'], ['심해의 정수', 'regional', 82, '깊은 바다에 응축된 푸른 정수.'], ['강철새 고기', 'regional', 64, '금속 깃털 강철새의 고기.'], ['강철새의 알', 'regional', 72, '단단한 껍질 속의 진한 풍미.'], ['황야들소 고기', 'regional', 78, '단단하고 풍미 깊은 고기.'], ['철갑멧돼지 고기', 'regional', 74, '철갑 같은 피부를 지닌 멧돼지 고기.'], ['심홍화밀', 'special', 0, '위험한 꽃 손님이 만족했을 때만 얻을 수 있는 희귀한 고유 꿀.']
].map(([name, category, price, desc]) => ({ name, category, price, desc }));

const ITEM_MAP = Object.fromEntries(ITEMS.map(i => [i.name, i]));

const CROPS = {
  허브: { time: 12, seed: 3, icon: '🌿', stages: ['♧', '🌱', '🌿', '🌿'] },
  '불꽃 고추': { time: 20, seed: 8, icon: '🌶️', stages: ['♧', '🌱', '🌿', '🌶️'] },
  '달빛 토마토': { time: 28, seed: 10, icon: '🍅', stages: ['♧', '🌱', '🌿', '🍅'] },
  '황금 버섯': { time: 36, seed: 15, icon: '🍄', stages: ['♧', '·', '🍄', '🍄'] },
  '수정 가지': { time: 31, seed: 13, icon: '🍆', stages: ['♧', '🌱', '🌿', '🍆'] },
  '서리콩': { time: 24, seed: 9, icon: '🫛', stages: ['♧', '🌱', '🌿', '🫛'] },
  '은방울꽃': { time: 34, seed: 14, icon: '🪻', stages: ['♧', '🌱', '🌿', '🪻'] },
  '흑진주 당근': { time: 30, seed: 12, icon: '🥕', stages: ['♧', '🌱', '🌿', '🥕'] }
};

const REGIONAL = ['불꽃뱀 고기', '불꽃꽃', '불꽃꿀', '용암멧돼지 고기', '산호보석게', '심해의 정수', '강철새 고기', '강철새의 알', '황야들소 고기', '철갑멧돼지 고기'];

const ORDER_REQUESTS = {
  '너무 맵지 않게': '매운맛을 약하게 조절해 주세요.',
  '바삭하게': '겉은 바삭하고 속은 촉촉하게 부탁합니다.',
  '오늘 잡은 생선': '가능하면 오늘 잡은 생선을 사용해 주세요.',
  '불꽃 재료 꼭': '불꽃 계열 재료의 향이 느껴지면 좋겠습니다.',
  '향 살리기': '재료 본연의 향을 최대한 살려 주세요.',
  '든든하게': '여행 전에 먹을 수 있게 든든한 한 접시를 원합니다.'
};

function compatibleOrderRequests(recipe) {

  const names = new Set(Object.keys(recipe.ingredients || {}));
  const pool = [];

  if (names.has('불꽃 고추')) pool.push('너무 맵지 않게');

  if (recipe.dish_type === '구이') pool.push('바삭하게');

  if ([...names].some(n => ITEM_MAP[n]?.category === 'fish')) pool.push('오늘 잡은 생선');

  if ([...names].some(n => ['불꽃꽃', '불꽃꿀', '불꽃뱀 고기', '불꽃 고추'].includes(n))) pool.push('불꽃 재료 꼭');

  pool.push('향 살리기');
  if (recipe.dish_type === '스튜') pool.push('든든하게');

  return pool.length ? pool : ['향 살리기'];

}

const CUSTOMERS = [
  ['루카', '멀리서 온 여행자', '오늘은 따뜻하고 든든한 한 접시를 예약했습니다.'], ['세라', '온실 연구자', '재료의 향이 잘 살아 있는 요리를 부탁했습니다.'], ['도안', '외곽 상인', '먼 길을 떠나기 전 특별한 한 끼를 원합니다.'], ['미라', '마을 음악가', '오늘 공연 전에 먹을 수 있는 정성스러운 요리를 예약했습니다.'], ['카엘', '낚시꾼', '오늘 잡은 생선과 잘 어울리는 요리를 기대하고 있습니다.'], ['에린', '여행 기록가', '이 식당에서만 먹을 수 있는 메뉴를 주문했습니다.']
];

const DANGERS = {
  joker: { name: '조커', attack: '카드 결과 · 저글링', art: 'npc_joker.webp', good: '카드가 황금빛으로 뒤집히며 행운을 건넨다.', bad: '웃음이 멎고 카드 한 장이 뒤집힌다.' },
  flower: { name: '꽃', attack: '꽃봉오리 · 입처럼 벌어지는 꽃', art: 'flower.webp', good: '꽃이 천천히 피어나며 달콤한 꿀을 흘린다.', bad: '봉오리가 갈라지고 안쪽이 입처럼 벌어진다.' },
  ballerina: { name: '발레리나', attack: '회전 · 치맛자락 칼날', art: null, good: '발끝으로 한 바퀴 돌고 리본을 남긴 채 인사한다.', bad: '토슈즈의 날카로운 끝이 무대를 꿰뚫고 마지막 동작이 끝난다.' },
  angel: { name: '천사', attack: '눈 달린 칼라꽃 지팡이 · 정신 침식', art: 'npc_angel.webp', good: '눈들이 하나둘 감기고 칼라꽃이 조용히 피어난다.', bad: '칼라꽃 지팡이의 눈들이 동시에 떠오른다.' }
};

const WEATHER = [
  { name: '맑음', icon: '☼', desc: '안정된 날씨. 야외 활동에 특별한 불이익이 없습니다.' },
  { name: '비', icon: '☂', desc: '바다와 온실의 환경이 달라집니다.' },
  { name: '강풍', icon: '〰', desc: '낚시의 흐름을 읽기 어려운 날입니다.' },
  { name: '화산재', icon: '∴', desc: '상인은 화산 재료만 판매하고 온실과 낚시가 둔해집니다.' }
];

// 7일 진행에 맞춰 날씨표는 세이브마다 한 번 생성하고 저장합니다.
const WEATHER_WEIGHTS = Object.freeze({ 맑음: 38, 비: 28, 강풍: 20, 화산재: 14 });
const WEATHER_SEASON_LENGTH = 7;

function createSeededRandom(seed) {
  let value = Number(seed) >>> 0;
  return function nextRandom() {
    value += 0x6D2B79F5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateWeatherSchedule(seed, days = WEATHER_SEASON_LENGTH) {
  const random = createSeededRandom(seed);
  const schedule = [];
  let previous = null;
  let streak = 0;

  for (let day = 0; day < Math.max(1, Math.floor(days)); day += 1) {
    const candidates = Object.entries(WEATHER_WEIGHTS).map(([name, baseWeight]) => {
      let weight = baseWeight;
      if (name === previous) {
        weight = Math.max(1, Math.floor(baseWeight * 0.18));
        if (streak >= 2) weight = 0;
      }
      return { name, weight };
    });

    const totalWeight = candidates.reduce((sum, item) => sum + item.weight, 0);
    let roll = Math.floor(random() * totalWeight);
    let chosen = null;

    for (const candidate of candidates) {
      if (roll < candidate.weight) {
        chosen = candidate.name;
        break;
      }
      roll -= candidate.weight;
    }

    if (!chosen) chosen = candidates.find(item => item.name !== previous)?.name || '맑음';
    schedule.push(chosen);
    streak = chosen === previous ? streak + 1 : 1;
    previous = chosen;
  }

  return schedule;
}

function isValidWeatherSchedule(schedule) {
  return Array.isArray(schedule)
    && schedule.length === WEATHER_SEASON_LENGTH
    && schedule.every(name => Object.prototype.hasOwnProperty.call(WEATHER_WEIGHTS, name));
}

const TUTORIALS = {
  hub: { title: '첫 영업을 시작합니다', steps: [['오늘의 목표', '오늘은 예약된 손님의 주문을 모두 완성하는 것이 목표입니다. 손님을 맞이해 요리를 전달하면 골드와 평판을 얻습니다.'], ['주문부터 확인', '주방의 주문 게시판을 열어 손님의 메뉴와 필수 재료를 확인하세요. 주문 카드의 ‘요리하기’를 누르면 해당 메뉴가 바로 조리대로 이어집니다.'], ['재료 준비', '낚시에서는 생선을 낚고, 온실에서는 씨앗을 심어 재료를 기릅니다. 상인은 일반 가게에서 구하기 어려운 재료를 판매하며, 바에서는 하루 한 번 음료 보너스와 소문을 얻을 수 있습니다.'], ['요리의 세 단계', '손질은 움직이는 표식이 초록 구간에 올 때 작업대를 누릅니다. 정화는 빛이 나타난 순간 누릅니다. 화력은 화면을 한 번씩 탭해 올리고, 손을 떼면 자연스럽게 내려오도록 조절합니다.'], ['하루 마감과 신문', '주문을 모두 마치면 ‘하루 마감 및 정산’을 누르세요. 번 돈·평판 변화·완료 주문을 확인한 뒤 저녁 신문이 자동으로 열립니다. 신문을 덮으면 다음 날로 넘어갑니다.']] },
  orders: { title: '주문 목록 읽기', steps: [['손님 정보', '각 주문에는 손님 이름, 직업, 주문한 메뉴가 표시됩니다.'], ['요청 사항', '필수 재료와 특별 요청을 확인하세요. 요구 조건을 맞추면 요리 결과가 더 안정적입니다.'], ['조리 시작', '주문 카드의 요리하기를 누르면 메뉴가 고정된 채 주방으로 이동합니다. 자유 요리는 레시피 메뉴에서 시작합니다.']] },
  recipes: { title: '레시피 책', steps: [['요리 선택', '레시피를 선택하면 필요한 재료와 조리 방식이 오른쪽에 표시됩니다.'], ['재료 확인', '보유 수량이 필요 수량보다 적으면 부족 표시가 나옵니다. 낚시·온실·상인에서 재료를 준비하세요.'], ['자유 요리', '재료가 충분할 때 조리를 시작할 수 있습니다. 예약 주문의 메뉴는 주문 목록에서만 시작하세요.']] },
  cooking: { title: '요리 실습', steps: [['손질', '움직이는 표식이 초록 구간에 들어왔을 때 작업대를 클릭하세요. 성공하면 점수가 오르고, 빗나가면 감점됩니다.'], ['정화', '빛이 나타나면 바로 클릭하세요. 빛은 잠시 뒤 사라지고 다음 위치에 다시 나타납니다. 순서를 외울 필요가 없습니다.'], ['화력', '화력 구역을 한 번 탭하면 상승 운동량이 생기고, 손을 떼면 중력으로 내려옵니다. 게이지 움직임을 보고 다음 탭을 결정하세요. 너무 잦은 탭은 과열되고, 너무 늦으면 불이 꺼집니다.'], ['스튜', '스튜는 불 조절과 함께 냄비 안을 누른 채 원을 그려 저어야 합니다. 열과 젓기 진행을 모두 채우면 완성됩니다.'], ['결과', '완료 후 손님에게 요리를 전달하세요. 등급에 따라 보상과 평판 변화가 달라집니다.']] },
  fishing: { title: '낚시 연습', steps: [['던지기', '‘낚싯대 던지기’를 한 번 누르면 입질을 기다립니다. 기다리는 동안 다른 입력은 필요하지 않습니다.'], ['입질', '입질이 오면 움직이는 낚싯줄 표식이 나타납니다. 표식이 금빛 목표 구간에 들어왔을 때 ‘낚아채기’를 누르거나 Space 키를 누르세요.'], ['장력과 등급', '빗나가면 낚시 진행도가 줄고 줄의 장력이 올라갑니다. 정확한 타이밍을 이어 가면 높은 등급과 더 귀한 물고기를 얻습니다.']] },
  greenhouse: { title: '온실 관리', steps: [['씨앗 선택', '아래 씨앗 서랍에서 작물을 고르세요. 씨앗이 없다면 그 자리에서 골드를 내고 한 봉지를 살 수 있습니다.'], ['성장', '화분의 성장 표시는 다른 화면에 있어도 계속 진행됩니다. 다음 날로 넘어가면 밤사이 성장도 반영됩니다. 화산재 날에는 성장 속도가 느려집니다.'], ['수확', '작물이 다 자라면 화분 앞의 수확 표시가 켜집니다. 수확한 재료는 자동으로 보관함에 들어가며 씨앗도 일부 되돌려 받습니다.']] },
  merchant: { title: '외곽 상인', steps: [['판매 품목', '상인은 기본 재료보다 화산 외곽·심해·황야의 희귀 재료를 주로 취급합니다.'], ['가격', '가격과 보유 골드를 확인하고 필요한 재료만 구매하세요.'], ['날씨 영향', '화산재가 내리는 날에는 화산 외곽 재료 위주로 품목이 바뀝니다.']] },
  bar: { title: '바 이용 안내', steps: [['소문과 정보', '바의 대화는 공식 신문에 나오지 않는 인물과 포탈에 관한 단서를 제공합니다.'], ['하루 보너스', '음료 보너스는 하루 한 번 이용할 수 있습니다.'], ['미니게임과 판돈', '블랙잭·홀덤·슬롯은 모두 판돈을 직접 조절할 수 있습니다. 홀덤은 카드가 열리는 라운드마다 추가 베팅도 가능합니다.']] },
  newspaper: { title: '신문 읽기', steps: [['공식 소식', '신문은 날짜·날씨·식당과 세계의 공식 정보를 전달합니다.'], ['아침과 저녁', '아침 기사는 하루의 정보를, 저녁 기사는 하루가 지난 뒤의 변화를 다룹니다.'], ['단서', '날짜와 날씨에 관한 문장을 읽어 두면 상인과 포탈 조사에 도움이 됩니다.']] },
  inventory: { title: '재료 보관함', steps: [['보유량', '현재 가진 식재료와 수량을 확인할 수 있습니다.'], ['사용처', '레시피에 필요한 수량과 비교하고, 부족하면 다른 활동으로 보충하세요.']] },
  settlement: { title: '하루 정산', steps: [['오늘 번 돈', '주문 보상과 하루 중 획득한 수입을 합산한 금액입니다.'], ['평판 변화', '오늘 완료한 주문 결과로 오른 값과 내려간 값을 합산합니다.'], ['다음 날', '완료 주문과 미완료 주문을 살핀 뒤 다음 날로 이동하세요. 온실 작물도 날짜가 넘어가면 성장합니다.']] },
  archive: { title: '인물 기록', steps: [['기록 해금', '인물을 직접 만나면 기록이 열립니다.'], ['관계', '요리 등급과 만남에 따라 관계 기록이 달라질 수 있습니다.']] },
  portal: { title: '포탈 조사', steps: [['균열', 'DAY 4 이후 포탈 이상이 본격적으로 드러납니다.'], ['단서', '신문은 공식 기록, 바는 소문과 현장 이야기를 제공합니다.'], ['마지막 날', 'DAY 7에 지금까지의 식당 운영과 셰프와의 관계가 결말에 반영됩니다.']] }
};



/* ===== 01-state.js ===== */
'use strict';

/**
 * 게임 상태와 저장: 새 상태, 세이브/로드, 인벤토리 헬퍼.
 * 일반 스크립트로 순서대로 로드되므로 file:// 환경에서도 실행할 수 있습니다.
 */

function freshState() {
  const weatherSeed = Math.floor(Math.random() * 2147483647);

  return {
    scene: 'title',
    nickname: '',
    contractSigned: false,
    contractSignedAt: null,
    chefKey: 'fire',
    day: 1,
    gold: 120,
    reputation: 3,
    repDelta: 0,
    dayEarned: 0,
    daySpent: 0,
    inventory: { 붕어: 2, 허브: 2, 밀: 4 },
    seeds: { 허브: 3, '불꽃 고추': 2, '달빛 토마토': 1, '황금 버섯': 0, '수정 가지': 1, '서리콩': 1, '은방울꽃': 1, '흑진주 당근': 1 },
    plots: Array(8).fill(null),
    selectedCrop: '허브',
    bjBetDraft: 10,
    holdemBetDraft: 10,
    holdemRaiseDraft: 10,
    slotBetDraft: 10,
    fishTotal: 0,
    todayCaught: [],
    cookedTotal: 0,
    harvestTotal: 0,
    weather: '맑음',
    weatherSeed,
    weatherSchedule: generateWeatherSchedule(weatherSeed),
    dayPhase: 'morning',
    merchantOpen: true,
    orders: [],
    orderRecords: [],
    selectedRecipe: 0,
    cooking: null,
    activeOrder: null,
    lastGrade: '-',
    lastMessage: '주방에 오신 것을 환영합니다.',
    chefTalkIndex: {},
    hubChefDialogue: '',
    chefTouchCount: 0,
    chefTouchDeathAt: 10 + Math.floor(Math.random() * 11),
    chefTouchWarned: false,
    chefTouchCounts: { fire: 0, water: 0, blade: 0, nature: 0 },
    chefTouchDeathAts: { fire: 10 + Math.floor(Math.random() * 11), water: 10 + Math.floor(Math.random() * 11), blade: 10 + Math.floor(Math.random() * 11), nature: 10 + Math.floor(Math.random() * 11) },
    chefTouchWarnedByChef: { fire: false, water: false, blade: false, nature: false },
    dayRecords: [],
    tutorialSeen: {},
    tutorial: null,
    managerInspectionDay: 3 + Math.floor(Math.random() * 5),
    managerInspectionDone: false,
    barBuffUsed: false,
    barBuffs: [],
    merchantAffinity: 0,
    merchantGiftMode: false,
    merchantGiftCount: 0,
    cookedDishes: [],
    visited: {},
    npcRecords: {},
    dangerEvent: null,
    playerHP: 100,
    maxHP: 100,
    deathCustomerKey: null,
    deathCustomerName: '',
    deathGrade: null,
    deathReason: '',
    portalClues: 0,
    endings: {},
    slotMessage: '행운을 시험해 보세요.',
    blackjack: null,
    holdem: null,
    newsRead: false,
    newsPending: false,
    createdAt: Date.now()
  };
}

let state = freshState();

let toastTimer = null;

let saveWarningShown = false;

function saveGame() {

  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('save failed', e);
    if (!saveWarningShown) {
      saveWarningShown = true;
      toast('저장 공간에 접근할 수 없어 현재 세션에서만 진행됩니다.');
    }
  }

}

function loadGame() {

  try {

    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;

    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new Error('저장 데이터 형식이 올바르지 않습니다.');

    const defaults = freshState();

    state = { ...defaults, ...saved };
    // 이전 버전의 남성/여성 주인공 선택값은 더 이상 사용하지 않습니다.
    delete state.playerGender;

    state.inventory = { ...defaults.inventory, ...(saved.inventory && typeof saved.inventory === 'object' ? saved.inventory : {}) };
    state.cookedDishes = Array.isArray(saved.cookedDishes) ? saved.cookedDishes.filter(d => d && Number.isInteger(Number(d.recipeIndex)) && RECIPES[Number(d.recipeIndex)]).slice(-30) : [];
    state.merchantGiftMode = Boolean(saved.merchantGiftMode);
    state.merchantGiftCount = Math.max(0, Number(saved.merchantGiftCount) || 0);

    state.seeds = { ...defaults.seeds, ...(saved.seeds && typeof saved.seeds === 'object' ? saved.seeds : {}) };

    state.plots = Array.isArray(saved.plots) ? saved.plots.slice(0, 8).map(p => p && CROPS[p.crop] ? { crop: p.crop, elapsed: clamp(Number(p.elapsed) || 0, 0, CROPS[p.crop].time), growTime: CROPS[p.crop].time } : null) : defaults.plots;

    while (state.plots.length < 8) state.plots.push(null);

    state.selectedCrop = CROPS[saved.selectedCrop] ? saved.selectedCrop : '허브';
    state.bjBetDraft = Math.max(5, Math.floor(Number(saved.bjBetDraft) || 10));
    state.holdemBetDraft = Math.max(5, Math.floor(Number(saved.holdemBetDraft) || 10));
    state.holdemRaiseDraft = Math.max(5, Math.floor(Number(saved.holdemRaiseDraft) || 10));
    state.slotBetDraft = Math.max(5, Math.floor(Number(saved.slotBetDraft) || 10));

    // 이전 저장 데이터의 홀덤 판돈을 현재 팟 구조로 이관합니다.
    if (state.holdem && typeof state.holdem === 'object') {
      const oldBet = Math.max(5, Math.floor(Number(state.holdem.bet) || 5));
      if (!Number.isFinite(Number(state.holdem.pot)) || Number(state.holdem.pot) <= 0) state.holdem.pot = oldBet * 2;
      if (!Number.isFinite(Number(state.holdem.playerContribution))) state.holdem.playerContribution = oldBet;
      if (!Number.isFinite(Number(state.holdem.dealerContribution))) state.holdem.dealerContribution = oldBet;
      state.holdem.bet = Math.max(oldBet, state.holdem.playerContribution);
    }
    if (state.blackjack && typeof state.blackjack === 'object') {
      state.blackjack.bet = Math.max(5, Math.floor(Number(state.blackjack.bet) || 5));
    }

    state.orders = Array.isArray(saved.orders) ? saved.orders : [];

    state.orderRecords = Array.isArray(saved.orderRecords) ? saved.orderRecords : [];

    state.dayRecords = Array.isArray(saved.dayRecords) ? saved.dayRecords : [];

    state.todayCaught = Array.isArray(saved.todayCaught) ? saved.todayCaught : [];

    state.newsPending = Boolean(saved.newsPending);

    state.barBuffs = Array.isArray(saved.barBuffs) ? saved.barBuffs : [];

    state.tutorialSeen = saved.tutorialSeen && typeof saved.tutorialSeen === 'object' ? saved.tutorialSeen : {};

    state.visited = saved.visited && typeof saved.visited === 'object' ? saved.visited : {};

    state.npcRecords = saved.npcRecords && typeof saved.npcRecords === 'object' ? saved.npcRecords : {};

    state.endings = saved.endings && typeof saved.endings === 'object' ? saved.endings : {};

    if (!CHEFS.some(c => c.key === state.chefKey)) state.chefKey = 'fire';
    if (!state.chefTalkIndex || typeof state.chefTalkIndex !== 'object') state.chefTalkIndex = {};
    if (typeof state.hubChefDialogue !== 'string') state.hubChefDialogue = '';
    state.chefTouchCount = Math.max(0, Math.floor(Number(state.chefTouchCount) || 0));
    state.chefTouchDeathAt = clamp(Math.floor(Number(state.chefTouchDeathAt) || (10 + Math.floor(Math.random() * 11))), 10, 20);
    state.chefTouchWarned = Boolean(state.chefTouchWarned);
    const chefKeys = ['fire', 'water', 'blade', 'nature'];
    state.chefTouchCounts = { ...Object.fromEntries(chefKeys.map(k => [k, 0])), ...(saved.chefTouchCounts && typeof saved.chefTouchCounts === 'object' ? saved.chefTouchCounts : {}) };
    state.chefTouchDeathAts = { ...Object.fromEntries(chefKeys.map(k => [k, 10 + Math.floor(Math.random() * 11)])), ...(saved.chefTouchDeathAts && typeof saved.chefTouchDeathAts === 'object' ? saved.chefTouchDeathAts : {}) };
    state.chefTouchWarnedByChef = { ...Object.fromEntries(chefKeys.map(k => [k, false])), ...(saved.chefTouchWarnedByChef && typeof saved.chefTouchWarnedByChef === 'object' ? saved.chefTouchWarnedByChef : {}) };
    for (const k of chefKeys) {
      state.chefTouchCounts[k] = Math.max(0, Math.floor(Number(state.chefTouchCounts[k]) || 0));
      state.chefTouchDeathAts[k] = clamp(Math.floor(Number(state.chefTouchDeathAts[k]) || 15), 10, 20);
      state.chefTouchWarnedByChef[k] = Boolean(state.chefTouchWarnedByChef[k]);
    }

    if (!['title', 'contract', 'chefSelect', 'hub', 'orders', 'recipes', 'cooking', 'customer', 'fishing', 'greenhouse', 'merchant', 'bar', 'blackjack', 'holdem', 'slot', 'newspaper', 'inventory', 'settlement', 'archive', 'portal', 'ending', 'flowerAttack', 'ballerinaAttack', 'jokerAttack', 'gameover'].includes(state.scene)) state.scene = 'hub';

    // 사망 상태는 어떤 장면으로도 되돌아갈 수 없습니다. 공격 연출이 끝났다면 즉시 게임오버로 복구합니다.
    if (Number(state.playerHP) <= 0) {
      if (state.scene === 'flowerAttack' && Number(state.flowerAttackUntil) > Date.now()) { /* 남은 꽃 공격 연출 재생 */ }
      else if (state.scene === 'ballerinaAttack' && Number(state.ballerinaAttackUntil) > Date.now()) { /* 남은 발레리나 공격 연출 재생 */ }
      else if (state.scene === 'jokerAttack' && Number(state.jokerAttackUntil) > Date.now()) { /* 남은 조커 마리오네트 연출 재생 */ }
      else state.scene = 'gameover';
    }

    state.day = clamp(Math.floor(Number(state.day) || 1), 1, 7);
    const fallbackSeed = Math.floor(Number(saved.createdAt) || Date.now()) % 2147483647;
    state.weatherSeed = Number.isFinite(Number(saved.weatherSeed))
      ? (Number(saved.weatherSeed) >>> 0)
      : fallbackSeed;
    state.weatherSchedule = isValidWeatherSchedule(saved.weatherSchedule)
      ? [...saved.weatherSchedule]
      : generateWeatherSchedule(state.weatherSeed);
    state.weather = currentWeather(state.day);
    state.gold = Math.max(0, Number(state.gold) || 0);
    // 점장 불시점검은 DAY 3~7 사이에 단 한 번만 발생합니다.
    // 완료 기록이 있으면 이전 세이브의 날짜값과 관계없이 다시 등장하지 않습니다.

    state.managerInspectionDone = Boolean(state.managerInspectionDone)
      || state.orderRecords.some(r => r && r.customer === '점장')
      || state.orders.some(o => o && o.manager_inspection && o.completed);

    const inspectionMinDay = Math.max(3, state.day);

    const inspectionDayValid = Number.isInteger(Number(state.managerInspectionDay))
      && Number(state.managerInspectionDay) >= inspectionMinDay
      && Number(state.managerInspectionDay) <= 7;

    if (state.managerInspectionDone) {

      state.managerInspectionDay = null;

    } else if (state.day > 7) {

      // 검사 기간이 끝난 세이브에는 뒤늦은 점장 주문을 만들지 않습니다.
      state.managerInspectionDone = true;

      state.managerInspectionDay = null;

    } else if (!inspectionDayValid) {

      // 3~7일 범위를 벗어난 구버전 예약은 아직 남은 검사 기간 안에서 한 번만 재배정합니다.
      state.managerInspectionDay = inspectionMinDay + Math.floor(Math.random() * (8 - inspectionMinDay));

    } else {

      state.managerInspectionDay = Number(state.managerInspectionDay);

    }

    state.reputation = clamp(Number(state.reputation) || 0, 0, 10);
    state.maxHP = Math.max(1, Number(state.maxHP) || 100);
    state.playerHP = clamp(Number(state.playerHP) || 0, 0, state.maxHP);

    if (!state.orders.length && state.dayPhase === 'morning' && !['title', 'contract', 'chefSelect', 'gameover', 'flowerAttack', 'ballerinaAttack'].includes(state.scene)) makeOrders();

    if (state.cooking && typeof state.cooking === 'object') {

      const c = state.cooking;
      c.recipeIndex = clamp(Math.floor(Number(c.recipeIndex) || 0), 0, RECIPES.length - 1);

      c.step = ['prep', 'clean', 'heat', 'result'].includes(c.step) ? c.step : 'prep';

      c.prepHits = Math.max(0, Number(c.prepHits) || 0);
      c.prepMiss = Math.max(0, Number(c.prepMiss) || 0);
      c.prepSteps = Array.isArray(c.prepSteps) && c.prepSteps.length
        ? c.prepSteps.map(String) : buildPrepSteps(RECIPES[c.recipeIndex]);
      c.prepRequired = c.prepSteps.length;
      c.prepStepIndex = clamp(Math.floor(Number(c.prepStepIndex ?? c.prepHits) || 0), 0, Math.max(0, c.prepRequired - 1));
      c.prepPos = clamp(Number.isFinite(Number(c.prepPos)) ? Number(c.prepPos) : 0, 0, 1);
      c.prepDir = Number(c.prepDir) < 0 ? -1 : 1;
      c.prepTarget = clamp(Number.isFinite(Number(c.prepTarget)) ? Number(c.prepTarget) : rand(.28, .72), .18, .82);
      c.prepWidth = clamp(Number.isFinite(Number(c.prepWidth)) ? Number(c.prepWidth) : .12, .07, .162);
      c.prepQuality = clamp(Number(c.prepQuality) || 0, 0, 100);

      c.cleanHits = Math.max(0, Number(c.cleanHits) || 0);
      c.cleanMiss = Math.max(0, Number(c.cleanMiss) || 0);
      c.cleanRequired = Math.max(1, Number(c.cleanRequired) || 4);

      c.cleanTarget = c.cleanTarget && Number.isFinite(Number(c.cleanTarget.x)) ? { x: clamp(Number(c.cleanTarget.x), 8, 92), y: clamp(Number(c.cleanTarget.y), 8, 92), remaining: clamp(Number(c.cleanTarget.remaining) || 1, .1, 1.5), duration: clamp(Number(c.cleanTarget.duration) || 1, .1, 1.5) } : { x: rand(12, 88), y: rand(13, 87), remaining: 1, duration: 1 };

      for (const k of ['heat', 'heatVelocity', 'elapsed', 'heatGood', 'heatBad', 'stirProgress', 'stirTarget', 'finishHits', 'finishRequired', 'score']) c[k] = Number.isFinite(Number(c[k])) ? Number(c[k]) : ({ heat: 50, score: 100 }[k] ?? 0);

      c.heat = clamp(c.heat, 0, 100);
      c.heatVelocity = clamp(c.heatVelocity, -8, 8);
      c.elapsed = clamp(c.elapsed, 0, 18);
      c.stirProgress = clamp(c.stirProgress, 0, Math.max(0, c.stirTarget));

    }

    return true;

  } catch (e) {
    console.warn('load failed', e);
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch { }
    state = freshState();
    return false;
  }

}

function toast(message) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function chef() {
  return CHEFS.find(c => c.key === state.chefKey) || CHEFS[0];
}

function itemCount(name) {
  return Math.max(0, Number(state.inventory[name] || 0));
}

function addItem(name, n = 1) {
  state.inventory[name] = itemCount(name) + n;
}

function removeIngredients(recipe) {
  for (const [name, count] of Object.entries(recipe.ingredients)) {
    if (itemCount(name) < count) return false;
  }
  for (const [name, count] of Object.entries(recipe.ingredients)) state.inventory[name] = itemCount(name) - count;
  return true;
}

function missingIngredients(recipe) {
  return Object.entries(recipe.ingredients).filter(([name, n]) => itemCount(name) < n).map(([name, n]) => `${name} ×${n - itemCount(name)}`);
}

function hasSave() {
  try {
    return !!localStorage.getItem(SAVE_KEY);
  } catch {
    return false;
  }
}



/* ===== 02-orders.js ===== */
'use strict';

/**
 * 주문 도메인: 일일 주문 생성, 보상, 위험한 손님 판정.
 * 일반 스크립트로 순서대로 로드되므로 file:// 환경에서도 실행할 수 있습니다.
 */

function makeOrders() {

  const maxDiff = Math.min(5, state.day);

  const choices = RECIPES.map((r, i) => ({ r, i })).filter(x => x.r.difficulty <= maxDiff);
  // Day 1 is deliberately scripted so the first order can be cooked from starter supplies.

  // 7일 캠페인은 날짜별로 레시피가 순차적으로 바뀌어 같은 기본 요리만 반복되지 않습니다.
  let selected = [];
  if (state.day <= 7) {
    selected = [choices[Math.min(choices.length - 1, Math.max(0, state.day - 1))]].filter(Boolean);
  } else {
    const shuffled = [...choices].sort((a, b) => ((a.i * 31 + state.day * 17) % 97) - ((b.i * 31 + state.day * 17) % 97));
    selected = shuffled.slice(0, 2);
  }

  const generated = selected.map(({ r, i }, idx) => {

    const customer = CUSTOMERS[(state.day * 2 + idx) % CUSTOMERS.length];
    const ingredientNames = Object.keys(r.ingredients);
    const required = ingredientNames[(state.day + idx * 2) % ingredientNames.length];
    const requestPool = compatibleOrderRequests(r);
    const request = requestPool[(state.day + idx * 2) % requestPool.length];

    return { id: `d${state.day}-o${idx}`, customer: customer[0], role: customer[1], dialogue: customer[2], recipe: r.name, recipeIndex: i, difficulty: r.difficulty, request, requestDetail: ORDER_REQUESTS[request], reward: 35 + r.difficulty * 12, dish_type: r.dish_type, required_ingredient: required, completed: false, dangerous: false, danger_type: null, manager_inspection: false };

  });

  // DAY 1~3은 일반 손님만 등장합니다. DAY 4~7에는 하루에 한 명씩 위험한 손님이 등장합니다.
  if (state.day >= 4 && state.day <= 7 && generated.length) {
    const keys = ['joker', 'flower', 'ballerina', 'angel'];
    const key = keys[state.day - 4];
    const d = DANGERS[key];
    Object.assign(generated[0], { dangerous: true, danger_type: key, customer: d.name, role: '위험한 손님', dialogue: `${d.name} · ${d.attack}` });
  }

  if (state.day >= 3 && state.day <= 7 && !state.managerInspectionDone && state.managerInspectionDay === state.day) {
    const inspection = choices[Math.min(choices.length - 1, (state.day + 1) % choices.length)];
    if (inspection) {
      const inspectionPool = compatibleOrderRequests(inspection.r);
      const inspectionRequest = inspectionPool[(state.day + 3) % inspectionPool.length];
      generated.push({ id: `d${state.day}-manager`, customer: '점장', role: '점장 불시점검', dialogue: '오늘의 조리 기준을 확인하겠습니다. 기본에 충실한 요리를 보여 주세요.', recipe: inspection.r.name, recipeIndex: inspection.i, difficulty: inspection.r.difficulty, request: inspectionRequest, requestDetail: ORDER_REQUESTS[inspectionRequest], reward: 50 + inspection.r.difficulty * 15, dish_type: inspection.r.dish_type, required_ingredient: Object.keys(inspection.r.ingredients)[state.day % Object.keys(inspection.r.ingredients).length], completed: false, dangerous: false, danger_type: null, manager_inspection: true });
    }
  }

  state.orders = generated;
  state.orderRecords = [];

}

function completeOrder(index, grade, requestOk = true) {

  const order = state.orders[index];
  if (!order || order.completed) return;

  order.completed = true;
  const bonus = { S: 60, A: 45, B: 32, C: 22 }[grade] || 22;
  const reward = order.reward + bonus;
  const requestedDelta = requestOk ? 2 : (order.manager_inspection ? -2 : -1);
  const oldReputation = state.reputation;
  state.gold += reward;
  state.dayEarned += reward;
  state.reputation = clamp(state.reputation + requestedDelta, 0, 10);
  const delta = state.reputation - oldReputation;
  state.repDelta += delta;
  state.orderRecords.push({ customer: order.customer, recipe: order.recipe, grade, reward, requestOk, request: order.request, day: state.day });
  state.lastGrade = grade;
  state.activeOrder = order.id;

  state.pendingCustomer = order.manager_inspection ? null : { ...order, grade, reward, reputationDelta: delta, requestOk };
  if (order.manager_inspection) state.managerInspectionDone = true;

  if (order.dangerous) {
    state.dangerEvent = { key: order.danger_type || 'flower', resolved: false };
  }

  state.npcRecords[order.customer] = true;
  saveGame();

}

function chooseJokerCard(el) {
  const p = state.pendingCustomer;
  if (!p || !p.dangerous || p.danger_type !== 'joker' || state.jokerCardPicked) return;
  const picked = Number(el?.dataset?.card);
  if (picked !== 1 && picked !== 2) return;
  state.jokerCardPicked = picked;
  // Each card has an equal 50% chance of being the lucky card.
  state.jokerCardSuccess = Math.random() < 0.5;
  saveGame();
  toast(`카드 ${picked === 1 ? 'I' : 'II'} 선택 · ${state.jokerCardSuccess ? '황금빛 카드가 선택되었습니다.' : '카드의 운이 따르지 않았습니다.'}`);
  resolveDanger();
}

function resolveDanger() {

  // 사망 판정이 끝난 뒤 중복 클릭이나 오래된 이벤트가 허브로 되돌리는 것을 막습니다.
  if (state.scene === 'gameover' || state.playerHP <= 0) {
    state.playerHP = 0;
    state.scene = 'gameover';
    saveGame();
    render();
    return;
  }

  const p = state.pendingCustomer;

  if (!p || !p.dangerous) {
    state.scene = 'hub';
    state.pendingCustomer = null;
    state.activeOrder = null;
    state.cooking = null;
    render();
    return;
  }
  // 위험한 손님은 A/S 등급과 특별 요청을 모두 만족해야 안전하게 응대할 수 있습니다.
  // B/C 등급 또는 특별 요청 미달성은 즉시 사망으로 처리합니다.

  const gradeAndRequestSafe = (p.grade === 'S' || p.grade === 'A') && p.requestOk !== false;
  const safe = p.danger_type === 'joker' ? (gradeAndRequestSafe && state.jokerCardSuccess === true) : gradeAndRequestSafe;

  if (safe) {

    toast('위험한 손님이 진정했습니다. 보너스 재료를 얻었습니다.');

    const key = p.danger_type;

    if (key === 'flower') addItem('심홍화밀', 1);
    else if (key === 'joker') state.barBuffs.push('행운 카드');
    else if (key === 'angel') state.barBuffs.push('정밀 손질');
    else state.barBuffs.push('리본 장식');

    state.deathCustomerKey = null;
    state.deathCustomerName = '';
    state.deathGrade = null;
    state.deathReason = '';

    state.scene = 'hub';

  } else {

    state.playerHP = 0;

    state.deathCustomerKey = p.danger_type || 'flower';

    state.deathCustomerName = p.customer || '위험한 손님';

    state.deathGrade = p.grade || 'C';

    state.deathReason = p.danger_type === 'joker' && state.jokerCardSuccess === false
      ? '선택한 카드에 행운이 없었습니다.'
      : p.requestOk === false
        ? '특별 요청을 충족하지 못한 요리를 내놓았습니다.'
        : `${p.grade || 'C'} 등급의 요리를 내놓아 응대에 실패했습니다.`;

    // 꽃 손님에게 실패하면 먼저 사용자가 제공한 포식 장면을 보여준 뒤 게임 오버로 전환합니다.
    // 다른 위험한 손님은 기존처럼 즉시 게임 오버 화면으로 이동합니다.
    if (state.deathCustomerKey === 'flower') {
      state.flowerAttackUntil = Date.now() + 1850;
      state.scene = 'flowerAttack';
    } else if (state.deathCustomerKey === 'ballerina') {
      // 첫 번째: 수평 날아차기 → 두 번째: 토슈즈 끝으로 내리찍어 짓밟는 장면
      state.ballerinaAttackUntil = Date.now() + 3600;
      state.scene = 'ballerinaAttack';
    } else if (state.deathCustomerKey === 'joker') {
      // 첫 번째 이미지: 조커가 실로 주인공을 조종 → 두 번째 이미지: 주인공이 붉은 파편처럼 폭발.
      // 반드시 첫 번째 이미지를 먼저 보여주고 1.8초 뒤 두 번째 이미지로 전환합니다.
      state.jokerAttackStartedAt = Date.now();
      state.jokerAttackUntil = state.jokerAttackStartedAt + 3600;
      state.scene = 'jokerAttack';
    } else {
      state.flowerAttackUntil = 0;
      state.scene = 'gameover';
    }

    toast('위험한 손님 접대 실패 · 사망');

  }

  state.pendingCustomer = null;
  state.dangerEvent = null;
  state.jokerCardPicked = null;
  state.jokerCardSuccess = null;
  state.activeOrder = null;
  state.cooking = null;
  state.tutorial = null;

  saveGame();
  render();

}



/* ===== 03-cooking.js ===== */
'use strict';

/**
 * 요리 시스템: 손질, 정화, 중력 화력, 스튜, 결과 처리.
 * 일반 스크립트로 순서대로 로드되므로 file:// 환경에서도 실행할 수 있습니다.
 */

const NO_PREP_INGREDIENTS = new Set([
  '불꽃뱀 고기', '강철새 고기', '불꽃꿀', '미혹적인 꽃의 꿀', '심홍화밀',
  '강철새의 알', '심해의 정수'
]);

// 원본 Python의 build_prep_steps()와 동일한 재료별 손질 단계 구성.
function buildPrepSteps(recipe) {
  const steps = [];
  const entries = Object.entries(recipe?.ingredients || {});
  for (const [name, rawAmount] of entries) {
    const amount = Math.max(1, Math.floor(Number(rawAmount) || 1));
    if (NO_PREP_INGREDIENTS.has(name)) continue;
    for (let unit = 0; unit < amount; unit++) {
      if (name === '붕어' || name === '은빛송어' || name === '심해어') {
        steps.push(`${name} 목 분리`, `${name} 배 가르기`, `${name} 내장 제거`);
      } else if (name === '허브') {
        steps.push('허브 세로로 3등분');
      } else if (name === '산호보석게') {
        steps.push('산호보석게 다리 분리', '산호보석게 집게 분리', '산호보석게 잔다리 분리', '산호보석게 몸통 가르기');
      } else if (['용암멧돼지 고기', '황야들소 고기', '철갑멧돼지 고기'].includes(name)) {
        steps.push(`${name} 뼈에 붙은 살 발라내기`);
      } else {
        steps.push(`${name} 손질`);
      }
    }
  }
  return steps.length ? steps : ['재료 상태 확인'];
}

function startCooking(recipeIndex, orderId = null) {

  const recipe = RECIPES[recipeIndex];
  if (!recipe) {
    toast('레시피를 찾을 수 없습니다.');
    return;
  }
  // 요리는 실제 인벤토리에 보유한 재료만 사용합니다.
  // 주문 필수 재료를 자동 지급하거나 부족분을 임의 보충하지 않습니다.
  const orderForStart = orderId ? state.orders.find(o => o.id === orderId) : null;
  if (orderId && !orderForStart) {
    toast('주문 정보를 찾을 수 없습니다.');
    return;
  }

  const missing = missingIngredients(recipe);
  if (missing.length) {
    toast(`재료가 부족합니다: ${missing.join(', ')}`);
    return;
  }

  if (!removeIngredients(recipe)) {
    toast('재료가 부족합니다.');
    return;
  }

  state.activeOrder = orderId;
  state.selectedRecipe = recipeIndex;

  const prepSteps = buildPrepSteps(recipe);
  const prepWidth = 0.15 * (state.barBuffs.some(buff => ['집중력', '정밀 손질'].includes(buff)) ? 1.35 : 1.0);

  const dangerType = orderForStart?.danger_type || null;
  state.cooking = { recipeIndex, step: 'prep', prepHits: 0, prepMiss: 0, prepRequired: prepSteps.length,
    dangerType, prepPos2: 1, prepDir2: -1, prepTarget2: .5, prepDecoy: null,
    prepSteps, prepStepIndex: 0, prepPos: 0, prepDir: 1, prepTarget: rand(.28, .72),
    prepWidth, prepQuality: 0,
    cleanHits: 0, cleanMiss: 0, cleanRequired: dangerType === 'angel' ? 6 : 4,
    cleanTarget: { x: rand(16, 84), y: rand(16, 84), remaining: rand(1.0, 1.65), duration: 0 },
    heat: 50, heatVelocity: 0, heatTime: 0, heatGood: 0, heatBad: 0, stirProgress: 0,
    stirTarget: recipe.dish_type === '스튜' ? 1.6 : 0, finishHits: 0,
    finishRequired: recipe.difficulty >= 4 ? 2 : 0, score: 100 + (state.barBuffs.length ? 5 : 0),
    grade: null, elapsed: 0, quality: 100, stirLastAngle: null, bonusUsed: state.barBuffs.length > 0 };
  if (state.barBuffs.length) state.barBuffs.shift();

  state.cooking.cleanTarget.duration = state.cooking.cleanTarget.remaining;
  state.cooking.prepPos2 = 1 - state.cooking.prepPos;
  state.cooking.prepDir2 = -state.cooking.prepDir;
  state.cooking.prepTarget2 = clamp(1 - state.cooking.prepTarget + rand(-.14,.14), .12, .88);
  if (dangerType === 'joker') {
    state.cooking.prepDecoy = clamp(state.cooking.prepTarget + (state.cooking.prepTarget < .5 ? .28 : -.28), .1, .9);
  }

  state.scene = 'cooking';
  state.tutorial = state.tutorialSeen.cooking ? null : { scene: 'cooking', index: 0 };
  saveGame();
  render();
  startLoop();

}

function spawnCleanTarget() {
  const c = state.cooking;
  if (!c) return;
  const flowerChallenge = c.dangerType === 'flower';
  c.cleanTarget = { x: rand(12, 88), y: rand(13, 87), remaining: flowerChallenge ? rand(.62, .92) : rand(1.0, 1.65), duration: 0 };
  c.cleanTarget.duration = c.cleanTarget.remaining;
}

function finishClean() {
  const c = state.cooking;
  if (!c) return;
  c.step = 'heat';
  c.heat = 50;
  c.heatVelocity = 0;
  c.elapsed = 0;
  c.heatGood = 0;
  c.heatBad = 0;
  saveGame();
  render();
}

function finishCooking() {

  const c = state.cooking;
  if (!c || c.step === 'result') return;

  const recipe = RECIPES[c.recipeIndex];
  let score = c.score - (c.cleanMiss * 6) - (c.prepMiss * 3) + Math.round(((Number(c.prepQuality) || 40) - 100) * 0.25);

  score += Math.round(c.heatGood * 1.5) - Math.round(c.heatBad * .75);

  if (c.stirTarget) score += Math.round((c.stirProgress / c.stirTarget) * 8);

  let requestOk = true;

  const order = state.activeOrder ? state.orders.find(o => o.id === state.activeOrder) : null;

  if (order) {

    const names = new Set(Object.keys(recipe.ingredients));
    const request = order.request;

    if (request === '바삭하게') requestOk = recipe.dish_type === '구이' && c.heat >= 65;
    else if (request === '너무 맵지 않게') requestOk = !names.has('불꽃 고추') || c.heat <= 72;
    else if (request === '불꽃 재료 꼭') requestOk = [...names].some(n => ['불꽃꽃', '불꽃꿀', '불꽃뱀 고기', '불꽃 고추'].includes(n));
    else if (request === '오늘 잡은 생선') requestOk = [...names].some(n => ITEM_MAP[n]?.category === 'fish' && state.todayCaught.includes(n));
    else if (request === '향 살리기') requestOk = score >= 75;
    else if (request === '든든하게') requestOk = recipe.dish_type === '스튜';

    if (!requestOk) score -= 15;

  }

  score = clamp(Math.round(score), 35, 100);
  c.score = score;
  c.requestOk = requestOk;

  c.grade = score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 55 ? 'B' : 'C';
  c.announcerLine = announcerLineFor(state.chefKey, c.grade);

  state.lastGrade = c.grade;
  state.cookedTotal++;
  state.cookedDishes = state.cookedDishes || [];

  state.cookedDishes.push({ recipeIndex: c.recipeIndex, grade: c.grade, score, day: state.day, requestOk, availableForGift: !state.activeOrder && !state.merchantGiftMode, giftedToMerchant: false });

  if (state.cookedDishes.length > 30) state.cookedDishes.shift();
  c.step = 'result';
  c.elapsed = Math.min(c.elapsed, 18);
  saveGame();
  render();

}

function heatTap() {
  const c = state.cooking;
  if (!c || c.step !== 'heat') return;
  c.heatVelocity = clamp(c.heatVelocity + 4.5, -5.5, 6.5);
}

function prepHit() {
  const c = state.cooking;
  if (!c || c.step !== 'prep') return;

  const distance = Math.abs(c.prepPos - c.prepTarget);
  const width = c.prepWidth;
  const secondDistance = c.dangerType === 'ballerina' ? Math.abs(c.prepPos2 - c.prepTarget2) : 0;
  const decoyDistance = c.dangerType === 'joker' && Number.isFinite(c.prepDecoy) ? Math.abs(c.prepPos - c.prepDecoy) : Infinity;
  const effectiveDistance = c.dangerType === 'ballerina' ? Math.max(distance, secondDistance) : distance;
  const hitScore = effectiveDistance <= width / 2 ? 100
    : effectiveDistance <= width ? 80
    : effectiveDistance <= width * 2 ? 55 : 30;

  // 발레리나는 반대 방향으로 움직이는 두 표식이 동시에 판정 구간에 들어와야 합니다.
  // 조커의 가짜 금빛 구간은 성공 판정이 아니라 실수로 처리합니다.
  if (decoyDistance <= width && distance > width / 2) {
    c.prepMiss += 1;
    toast('조커의 가짜 표식입니다. 속임수에 넘어갔습니다.');
  } else if (effectiveDistance <= width * 2) {
    c.prepHits += 1;
    c.prepQuality = Math.max(Number(c.prepQuality) || 0, hitScore);
    c.prepStepIndex = c.prepHits;

    if (c.prepHits < c.prepRequired) {
      c.prepTarget = rand(.18, .82);
      if (c.dangerType === 'ballerina') c.prepTarget2 = clamp(1 - c.prepTarget + rand(-.18,.18), .12, .88);
      if (c.dangerType === 'joker') c.prepDecoy = clamp(c.prepTarget + (c.prepTarget < .5 ? .28 : -.28), .1, .9);
      if (c.prepHits >= 2) c.prepWidth = Math.max(.095, c.prepWidth * .98);
      const next = c.prepSteps[Math.min(c.prepHits, c.prepSteps.length - 1)] || '다음 재료';
      toast(`손질 단계 완료 · 다음: ${next} · ${c.prepHits}/${c.prepRequired}`);
    } else {
      c.step = 'clean';
      c.cleanHits = 0;
      c.cleanMiss = 0;
      spawnCleanTarget();
      toast(`손질 완료 · ${c.prepRequired}회`);
      render();
    }
  } else {
    c.prepMiss += 1;
    toast(`손질 타이밍 실패 · 다시 시도하세요 (${c.prepHits}/${c.prepRequired})`);
  }
  saveGame();
}

function cleanHit(e) {
  const c = state.cooking;
  if (!c || c.step !== 'clean') return;
  const target = $('.clean-target');
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const x = e.clientX, y = e.clientY;
  const dist = Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2));
  if (e.target.closest('.clean-target') || dist < 36) {
    c.cleanHits++;
    toast(`정화 성공 · ${c.cleanHits}/${c.cleanRequired}`);
    if (c.cleanHits >= c.cleanRequired) finishClean(); else {
      spawnCleanTarget();
      render();
    }
  } else {
    toast('빛이 있는 곳을 정확히 눌러 주세요.');
  }
  saveGame();
}

function finishSpecial() {
  const c = state.cooking;
  if (!c || c.step !== 'heat' || !c.finishRequired) return;
  c.finishHits++;
  toast(`마무리 동작 ${c.finishHits}/${c.finishRequired}`);
  saveGame();
  if (c.finishHits >= c.finishRequired && c.heatGood >= 7 && (c.stirTarget === 0 || c.stirProgress >= c.stirTarget)) finishCooking();
}

function startLoop() {
  globalLast = performance.now();
}

let potDragging = false;

function startStir(e, zone) {
  const c = state.cooking;
  if (!c || c.step !== 'heat' || !c.stirTarget || !zone) return;
  const r = zone.getBoundingClientRect();
  const angle = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  c.stirLastAngle = angle;
  potDragging = true;
  zone.setPointerCapture?.(e.pointerId);
  e.preventDefault();
}

function moveStir(e) {
  const c = state.cooking;
  if (!potDragging || !c || c.step !== 'heat') return;
  const zone = $('.pot-zone');
  if (!zone) {
    endStir();
    return;
  }
  const r = zone.getBoundingClientRect();
  const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  if (c.stirLastAngle !== null) {
    let d = a - c.stirLastAngle;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    c.stirProgress = Math.min(c.stirTarget, c.stirProgress + Math.abs(d) / (Math.PI * 2));
    const ladle = $('.ladle');
    if (ladle) ladle.style.transform = `translate(-50%,0) rotate(${a * 180 / Math.PI + 90}deg)`;
  }
  c.stirLastAngle = a;
}

function endStir() {
  potDragging = false;
  if (state.cooking) state.cooking.stirLastAngle = null;
}

function cookingHTML() {
  const c = state.cooking;
  if (!c) return `${pageHead('KITCHEN / COOKING', '조리대를 정돈합니다', '먼저 주문 목록이나 레시피에서 요리를 선택하세요.')}
    <section class="cook-empty"><button class="btn gold" data-action="nav" data-scene="orders">주문 목록에서 요리 시작</button><button class="btn secondary" data-action="nav" data-scene="recipes">레시피 둘러보기</button></section>`;
  const r = RECIPES[c.recipeIndex];
  const steps = [['prep', '손질'], ['clean', '정화'], ['heat', '조리'], ['result', '완성']];
  const activeIdx = steps.findIndex(s => s[0] === c.step);
  let stage = '';
  if (c.step === 'prep') {
    const currentPrep = c.prepSteps?.[Math.min(c.prepStepIndex || 0, (c.prepSteps?.length || 1) - 1)] || '재료 상태 확인';
    stage = `<div class="cook-stage-head"><div><div class="kicker">01 / PREPARATION</div><h2>재료 손질</h2><p>움직이는 표식이 금빛 구간에 들어오면 작업대를 한 번 눌러 주세요.</p></div><span class="badge gold"><b id="prep-count-label">${c.prepHits} / ${c.prepRequired}</b></span></div>
      <div class="prep-interaction-zone" data-prep-zone role="button" tabindex="0" aria-label="손질 작업대. 금빛 구간에 표식이 들어오면 누르세요."><div class="prep-board-label"><span>현재 손질</span><strong id="prep-current-step">${esc(currentPrep)}</strong></div><div class="prep-track"><div class="prep-target" style="left:${(c.prepTarget-c.prepWidth/2)*100}%;width:${c.prepWidth*100}%"></div>${c.dangerType==='joker'?`<div class="prep-decoy" style="left:${(c.prepDecoy-c.prepWidth/2)*100}%;width:${c.prepWidth*100}%"></div>`:''}<div class="prep-marker" style="left:${c.prepPos*100}%"></div></div>${c.dangerType==='ballerina'?`<div class="prep-track prep-track-second"><div class="prep-target prep-target-second" style="left:${(c.prepTarget2-c.prepWidth/2)*100}%;width:${c.prepWidth*100}%"></div><div class="prep-marker prep-marker-second" style="left:${c.prepPos2*100}%"></div></div><div class="prep-special-note">MIRROR STEP · 두 표식은 서로 반대 방향으로 움직입니다. 두 칸이 동시에 맞을 때 탭하세요.</div>`:''}${c.dangerType==='joker'?'<div class="prep-special-note">TRICK · 가짜 금빛 구간을 누르지 마세요.</div>':''}<div class="prep-tap-hint">여기 작업대를 탭하세요 · Space / Enter도 가능</div></div><div class="cook-feedback-row"><span>실수 ${c.prepMiss}회</span><span>현재까지 최고 판정 ${c.prepQuality || '—'}</span></div>`;
  } else if (c.step === 'clean') {
    stage = `<div class="cook-stage-head"><div><div class="kicker">02 / PURIFICATION</div><h2>재료 정화</h2><p>작업대에 빛이 나타나면 그 빛을 바로 눌러 주세요.</p></div><span class="badge gold">${c.cleanHits}/${c.cleanRequired}</span></div><div class="clean-zone clean-zone-large" id="clean-zone"><div class="clean-atmosphere"></div><button class="clean-target" style="left:${c.cleanTarget.x}%;top:${c.cleanTarget.y}%" data-action="clean-hit" aria-label="정화 빛"></button></div><div class="clean-timer"><i id="clean-timer-fill" style="transform:scaleX(${c.cleanTarget.remaining / c.cleanTarget.duration});"></i></div><div class="cook-feedback-row"><span id="clean-miss-count">놓친 빛 ${c.cleanMiss}회</span><span>${c.dangerType==='flower'?'꽃잎 정화 · 표식이 매우 빠르게 사라집니다.':c.dangerType==='angel'?'정밀 심판 · 정화 표식 6회를 모두 맞혀야 합니다.':'빛은 잠시 나타났다가 사라집니다.'}</span></div>`;
  } else if (c.step === 'heat') {
    stage = `<div class="cook-stage-head"><div><div class="kicker">03 / ${r.dish_type === '스튜' ? 'SIMMERING' : 'HEAT CONTROL'}</div><h2>${r.dish_type === '스튜' ? '불을 맞추고 천천히 끓이기' : '불의 세기를 조절하기'}</h2><p>불꽃을 한 번씩 탭해 올리고, 손을 떼어 자연스럽게 내려오게 하세요.</p></div><span class="badge gold">남은 시간 <b id="cook-time">18.0초</b></span></div><div class="heat-grid heat-grid-game"><div class="heat-zone" data-heat-zone="true" aria-label="불 조절 영역"><div class="heat-embers"></div><div class="heat-flame" id="heat-flame"></div><span class="heat-instruction">화면을 탭해 불을 올리세요</span></div><div class="heat-meter"><span class="heat-meter-label" id="heat-label">적정 화력</span><div class="heat-good-band"></div><div class="heat-fill" id="heat-fill" style="height:${c.heat}%"></div><b id="heat-number">${Math.round(c.heat)}%</b></div></div><div class="cook-heat-status"><div><span id="heat-good-time">적정 화력 0.0 / 7.0초</span><strong id="cook-time-secondary">18초</strong></div><div class="bar green"><i id="heat-progress" style="width:0%"></i></div></div>${r.dish_type === '스튜' ? `<div class="stir-workbench"><div class="kicker">STIR THE POT</div><div class="pot-zone" id="pot-zone"><div class="pot"><div class="ladle"></div></div></div><div class="small muted" id="stir-label">냄비 안을 누른 채 원을 그리세요. ${c.stirProgress.toFixed(1)} / ${c.stirTarget.toFixed(1)}바퀴</div><div class="bar gold"><i id="stir-progress" style="width:0%"></i></div></div>` : ''}<div id="finish-panel" ${c.finishRequired && c.heatGood >= 7 ? '' : 'hidden'} class="finish-special-panel"><span>마지막 마무리 동작 ${c.finishHits}/${c.finishRequired}</span><button class="btn gold small" data-action="finish-special">마무리하기</button></div>`;
  } else {
    stage = `<div class="cook-result"><div class="result-plate">${assetUrl(`dish_${r.art}.webp`) ? `<img src="${assetUrl(`dish_${r.art}.webp`)}" alt="${esc(r.name)}"/>` : `<div class="result-art-fallback" role="img" aria-label="${esc(r.name)}">${esc(r.name)}</div>`}</div><div class="kicker">DISH COMPLETE</div><div class="result-grade" style="color:${c.grade === 'S' ? '#c6a15d' : c.grade === 'A' ? '#9eaa78' : c.grade === 'B' ? '#bc916a' : '#a88e83'}">${c.grade}</div><h2>${esc(r.name)}</h2><p>최종 점수 ${c.score} / 100</p><small>손질 실수 ${c.prepMiss} · 정화 실수 ${c.cleanMiss} · 적정 화력 ${c.heatGood.toFixed(1)}초</small><div class="announcer-call"><div class="kicker">KITCHEN ANNOUNCER · ${esc(chef().focus)}</div><p>${esc(c.announcerLine || announcerLineFor(chef().key, c.grade))}</p></div></div>`;
  }
  return `${pageHead('KITCHEN / SERVICE', '한 접시를 완성하세요', `${esc(r.name)} · ${r.dish_type} · 난이도 ${r.difficulty}/5`)}
    <section class="announcer-live" aria-live="polite"><span class="announcer-live-tag">KITCHEN ANNOUNCER</span><strong>${c.step==='result' ? (c.grade+' 판정') : ({prep:'손질 중계',clean:'정화 중계',heat:'화력 중계'}[c.step] || '조리 중계')}</strong><p>${c.step==='result' ? esc(c.announcerLine || announcerLineFor(chef().key,c.grade)) : esc(announcerStageLine(chef().key,c.step,c.dangerType))}</p></section>
    <section class="cook-room"><div class="cook-room-top"><div class="cook-step-ribbon">${steps.map(([id,label],i)=>`<span class="${i===activeIdx?'active':i<activeIdx?'done':''}"><i>${i<activeIdx?'✓':i+1}</i>${label}</span>`).join('')}</div><div class="cook-room-recipe"><b>${esc(r.name)}</b><span>${Object.entries(r.ingredients).map(([n,q])=>`${esc(n)} ×${q}`).join(' · ')}</span></div></div>
    <div class="cook-workbench">${stage}<div class="cook-stage-bottom"><span>${esc(chef().name)} · ${esc(chef().line[Math.min(2, activeIdx < 0 ? 0 : activeIdx)])}</span>${c.step === 'result' ? `<button class="btn gold" data-action="serve">${state.activeOrder ? '손님에게 요리 내기' : state.merchantGiftMode ? '상인에게 요리 주기' : '요리 보관하기'}</button>` : `<span>${activeIdx + 1} / 4 단계</span>`}</div></div>
    <div class="cook-room-foot"><span>재료는 조리 시작 시 사용됩니다.</span><button class="link-btn" data-action="nav" data-scene="inventory">보관함 확인</button></div></section>`;
}

function serveCooking() {

  const c = state.cooking;
  if (!c || c.step !== 'result') return;

  if (state.activeOrder) {
    const index = state.orders.findIndex(o => o.id === state.activeOrder);
    if (index >= 0) completeOrder(index, c.grade, c.requestOk !== false);
    const order = state.orders[index];
    if (order?.manager_inspection) {
      state.managerInspectionDone = true;
      state.scene = 'hub';
      state.pendingCustomer = null;
      state.activeOrder = null;
      state.cooking = null;
      toast('점장 불시점검을 완료했습니다.');
    } else {
      state.scene = 'customer';
    }
  } else if (state.merchantGiftMode) {
    const recipeName = RECIPES[c.recipeIndex].name;
    const gain = merchantAffinityReward(c.grade);
    state.merchantAffinity = Math.min(100, Math.max(0, Number(state.merchantAffinity) || 0) + gain);
    state.merchantGiftCount = (Number(state.merchantGiftCount) || 0) + 1;
    state.merchantGiftMode = false;
    state.scene = 'merchant';
    state.lastMessage = `${recipeName} · ${c.grade} 등급을 상인에게 대접했습니다. 호감도 +${gain}`;
    state.activeOrder = null;
    state.cooking = null;
    state.tutorial = null;
    toast(`상인이 요리에 만족했습니다 · 호감도 +${gain}`);
  } else {
    state.scene = 'hub';
    state.lastMessage = `${RECIPES[c.recipeIndex].name} · ${c.grade} 등급으로 보관했습니다.`;
    state.activeOrder = null;
    state.cooking = null;
    state.tutorial = null;
  }

  saveGame();
  render();

}

let cookingSaveElapsed = 0;

function updateCookingClock(dt) {

  const c = state.cooking;
  if (!c || state.scene !== 'cooking') return;

  cookingSaveElapsed += dt;

  if (c.step === 'prep') {
    c.prepPos = Number(c.prepPos) || 0;
    c.prepDir = Number(c.prepDir) < 0 ? -1 : 1;
    const prepSpeed = c.dangerType === 'ballerina' && c.prepHits >= 2 ? 1.08 : 0.85;
    c.prepPos += c.prepDir * dt * prepSpeed;
    if (c.prepPos >= 1) { c.prepPos = 1; c.prepDir = -1; }
    else if (c.prepPos <= 0) { c.prepPos = 0; c.prepDir = 1; }
    if (c.dangerType === 'ballerina') {
      const mirrorSpeed = c.prepHits >= 2 ? 1.08 : 0.85;
      c.prepPos2 = clamp(c.prepPos2 + c.prepDir2 * dt * mirrorSpeed, 0, 1);
      if (c.prepPos2 >= 1) c.prepDir2 = -1;
      else if (c.prepPos2 <= 0) c.prepDir2 = 1;
      const marker2 = $('.prep-marker-second');
      if (marker2) marker2.style.left = `${c.prepPos2 * 100}%`;
    }
    const marker = $('.prep-marker');
    if (marker) marker.style.left = `${c.prepPos * 100}%`;
    const target = $('.prep-target:not(.prep-target-second)');
    if (target) {
      target.style.left = `${(c.prepTarget - c.prepWidth / 2) * 100}%`;
      target.style.width = `${c.prepWidth * 100}%`;
    }
    const target2 = $('.prep-target-second');
    if (target2) {
      target2.style.left = `${(c.prepTarget2 - c.prepWidth / 2) * 100}%`;
      target2.style.width = `${c.prepWidth * 100}%`;
    }
    const decoy = $('.prep-decoy');
    if (decoy) {
      decoy.style.left = `${(c.prepDecoy - c.prepWidth / 2) * 100}%`;
      decoy.style.width = `${c.prepWidth * 100}%`;
    }
    const stepLabel = $('#prep-current-step');
    if (stepLabel) stepLabel.textContent = c.prepSteps[Math.min(c.prepStepIndex, c.prepSteps.length - 1)] || '재료 상태 확인';
    const countLabel = $('#prep-count-label');
    if (countLabel) countLabel.textContent = `${c.prepHits} / ${c.prepRequired}`;
  }

  if (c.step === 'clean') {

    c.cleanTarget.remaining -= dt;
    if (c.cleanTarget.remaining <= 0) {
      c.cleanMiss++;
      c.score -= 6;
      if (c.cleanHits + c.cleanMiss >= c.cleanRequired) {
        finishClean();
      } else {
        spawnCleanTarget();
      }
      const zone = $('#clean-zone');
      if (zone) {
        const t = c.cleanTarget;
        const b = document.createElement('button');
        b.className = 'clean-target';
        b.dataset.action = 'clean-hit';
        b.style.left = t.x + '%';
        b.style.top = t.y + '%';
        b.setAttribute('aria-label', '정화 빛');
        zone.replaceChildren(b);
      }
      const fill = $('#clean-timer-fill');
      if (fill) fill.style.transform = 'scaleX(1)';
      const miss = $('#clean-miss-count');
      if (miss) miss.textContent = `실수 ${c.cleanMiss}회`;
    }
    else {
      const fill = $('#clean-timer-fill');
      if (fill) fill.style.transform = `scaleX(${clamp(c.cleanTarget.remaining / c.cleanTarget.duration, 0, 1)})`;
    }

  }

  if (c.step === 'heat') {

    c.elapsed += dt;
    c.heatVelocity = clamp(c.heatVelocity - 4.5 * dt, -5.5, 6.5);
    c.heat = clamp(c.heat + c.heatVelocity * dt, 0, 100);
    if (c.heat === 0 || c.heat === 100) c.heatVelocity = 0;

    if (c.dangerType === 'angel') {
      const movingCenter = 53 + Math.sin(c.elapsed * 1.15) * 12;
      if (c.heat >= movingCenter - 14 && c.heat <= movingCenter + 14) c.heatGood += dt; else c.heatBad += dt;
    } else {
      if (c.heat >= 38 && c.heat <= 68) c.heatGood += dt; else c.heatBad += dt;
    }

    const heatFill = $('#heat-fill');
    if (heatFill) heatFill.style.height = `${c.heat}%`;
    const heatBand = $('.heat-good-band');
    if (heatBand && c.dangerType === 'angel') {
      const movingCenter = 53 + Math.sin(c.elapsed * 1.15) * 12;
      heatBand.style.bottom = `${clamp(movingCenter - 14, 0, 72)}%`;
      heatBand.style.height = '28%';
      heatBand.style.background = 'rgba(186,145,82,.28)';
      heatBand.style.borderColor = '#c49b67';
    }

    const heatFlame = $('#heat-flame');
    if (heatFlame) heatFlame.style.height = `${40 + c.heat * .9}px`;

    const heatProgress = $('#heat-progress');
    if (heatProgress) heatProgress.style.width = `${clamp(c.heatGood / 7 * 100, 0, 100)}%`;

    const stirProgress = $('#stir-progress');
    if (stirProgress) stirProgress.style.width = `${c.stirTarget ? clamp(c.stirProgress / c.stirTarget * 100, 0, 100) : 0}%`;

    const num = $('#heat-number');
    if (num) num.textContent = Math.round(c.heat) + '%';
    const lab = $('#heat-label');
    if (lab) lab.textContent = c.heat > 68 ? '과열 주의' : c.heat < 38 ? '화력 부족' : '적정 화력';
    const good = $('#heat-good-time');
    if (good) good.textContent = `적정 화력 ${c.heatGood.toFixed(1)} / 7.0초`;

    const timerText = `${Math.max(0, 18 - c.elapsed).toFixed(1)}초`;
    const tm = $('#cook-time');
    if (tm) tm.textContent = timerText;
    const tm2 = $('#cook-time-secondary');
    if (tm2) tm2.textContent = timerText;
    const sl = $('#stir-label');
    if (sl && c.stirTarget) sl.textContent = `젓기 ${c.stirProgress.toFixed(1)} / ${c.stirTarget.toFixed(1)}바퀴 · 냄비 안을 누른 채 원을 그리세요.`;

    const fp = $('#finish-panel');
    if (fp && c.finishRequired) fp.hidden = !(c.heatGood >= 7 && c.stirProgress >= c.stirTarget);

    if (c.heatGood >= 7 && (c.stirTarget === 0 || c.stirProgress >= c.stirTarget) && (c.finishRequired === 0 || c.finishHits >= c.finishRequired)) {
      finishCooking();
      return;
    }

    if (c.elapsed >= 18) {
      c.score -= Math.max(0, Math.ceil((7 - c.heatGood) * 3));
      if (c.stirTarget && c.stirProgress < c.stirTarget) c.score -= 12;
      if (c.finishRequired && c.finishHits < c.finishRequired) c.score -= 15;
      finishCooking();
      return;
    }

  }

  if (cookingSaveElapsed >= 2) {
    saveGame();
    cookingSaveElapsed = 0;
  }

}



/* ===== 04-activities.js ===== */
'use strict';

/**
 * 생활 활동: 낚시, 온실, 상인, 바의 일일 버프.
 * 일반 스크립트로 순서대로 로드되므로 file:// 환경에서도 실행할 수 있습니다.
 */

function fishingHTML() {
  const f = state.fishing;
  const grades = { S: ['심해의 희귀어', '10%', '#b68c4e'], A: ['은빛 어종', '20%', '#a96a56'], B: ['강의 어종', '30%', '#8b9472'], C: ['흔한 어종', '40%', '#9a8c78'] };
  if (!f) return `${pageHead('RIVERBANK / FISHING', '물가에 서서', '낚싯대를 던지면 입질은 곧 찾아옵니다. 표식이 목표에 닿는 순간 낚아채세요.', `<span class="badge">오늘 ${state.todayCaught?.length || 0}마리</span>`)}
    <section class="river-playfield river-intro"><div class="river-moon"></div><div class="river-reed reed-a"></div><div class="river-reed reed-b"></div><div class="river-intro-copy"><div class="kicker">THE QUIET RIVER</div><h2>물결을 읽어 보세요.</h2><p>낚시대는 한 번 던지면 됩니다. 입질이 오기 전까지 잠시 기다려 주세요.</p><button class="btn gold" data-action="fishing-init">낚싯대 던지기</button></div></section>
    <div class="fishing-footnote"><span>낚시 기록 · ${state.fishTotal}마리</span><span>물결이 잦아들면 주방으로 돌아갈 수 있습니다.</span></div>`;
  let center = '';
  if (f.phase === 'waiting') center = `<div class="river-wait"><div class="water-ripple ripple-one"></div><div class="water-ripple ripple-two"></div><div class="river-float">⌁</div><div class="kicker">WAITING FOR A BITE</div><h2>수면이 움직이기를 기다립니다</h2><p>낚싯줄이 당겨지면 바로 낚아챌 준비를 하세요.</p><div class="river-wait-bar"><i id="fish-wait-progress" style="width:${Math.min(100, f.timer / f.waitTime * 100)}%"></i></div></div>`;
  else if (f.phase === 'bite') center = `<div class="river-bite-head"><span class="badge gold">${f.grade} 등급 입질</span><span class="small">연속 성공 ${f.streak}회 · 최고 ${f.bestStreak || f.streak}회</span></div><div class="fishing-track fishing-track-large"><div class="fishing-current"></div><div class="fishing-target" style="left:${(f.target - f.targetWidth / 2) * 100}%;width:${f.targetWidth * 100}%"></div><div class="fishing-marker" id="fish-marker" style="left:${f.cursor * 100}%;animation:none"></div></div><div class="fishing-bars"><div><div class="kicker">낚아 올리기</div><div class="bar green"><i id="fish-progress" style="width:${f.progress * 100}%"></i></div></div><div><div class="kicker">낚싯줄 장력</div><div class="bar"><i id="fish-tension" style="width:${f.tension * 100}%;background:#a65a48"></i></div></div></div><p class="fishing-prompt">금빛 구간에 표식이 들어오면 누르세요.</p><button class="btn gold fishing-reel-btn" data-action="fishing-reel">지금 낚아채기 <span>SPACE</span></button>`;
  else center = `<div class="river-result"><div class="river-result-mark">${f.lastCatch ? '✦' : '〰'}</div><div class="kicker">${f.lastCatch ? 'CATCH COMPLETE' : 'THE LINE IS QUIET'}</div><h2>${esc(f.resultText)}</h2><p>${f.lastCatch ? `보관함에 ${esc(f.lastCatch)}가 추가되었습니다.` : '다음 입질을 기다리며 줄을 다시 드리웁니다.'}</p><div class="river-wait-bar"><i style="width:${Math.max(0, f.resultTimer / 2.2 * 100)}%"></i></div></div>`;
  return `${pageHead('RIVERBANK / FISHING', '물가의 낚시', '움직이는 표식이 금빛 구간에 들어오는 순간 낚아채세요.', `<span class="badge">오늘 ${state.todayCaught?.length || 0}마리</span>`)}
    <section class="river-playfield">${center}<div class="river-edge"><span>강물의 흐름 · ${state.weather}</span><span>낚시를 마치려면 상단의 주방으로를 누르세요.</span></div></section>
    <div class="fish-codex-strip">${Object.entries(grades).map(([g, [label, pct]]) => `<div class="fish-grade-note"><b>${g}</b><span>${label}</span><small>${pct}</small></div>`).join('')}<p>S는 심해어, A는 은빛송어, B·C는 붕어가 나옵니다. 높은 등급일수록 낚시 구간이 좁아집니다.</p></div>`;
}

function initFishing() {
  state.fishing = { phase: 'waiting', timer: 0, waitTime: rand(1.2, 3.2), cursor: rand(.05, .95), direction: Math.random() < .5 ? -1 : 1, progress: .5, tension: .18, grade: 'C', target: .5, targetWidth: .22, streak: 0, bestStreak: 0, resultText: '', resultTimer: 0, lastCatch: null };
  saveGame();
  render();
  startLoop();
  toast('낚싯대를 던졌습니다. 수면을 살펴보세요.');
}

function castFishing() {
  const f = state.fishing;
  if (f && f.phase === 'cast') {
    f.phase = 'waiting';
    f.timer = 0;
    f.waitTime = rand(1.2, 3.2);
    toast('낚싯대를 던졌습니다. 입질을 기다리세요.');
    saveGame();
    render();
    startLoop();
  }
}

function chooseFishGrade() {
  const x = Math.random();
  return x < .1 ? 'S' : x < .3 ? 'A' : x < .6 ? 'B' : 'C';
}

function fishingReel() {
  const f = state.fishing;
  if (!f || f.phase !== 'bite') return;
  const dist = Math.abs(f.cursor - f.target), half = f.targetWidth / 2;
  const data = { S: { gain: .18, miss: .13 }, A: { gain: .19, miss: .12 }, B: { gain: .21, miss: .11 }, C: { gain: .25, miss: .08 } }[f.grade];
  if (dist <= half * .3) {
    f.progress += data.gain * 1.45;
    f.tension = Math.max(0, f.tension - .16);
    f.streak++;
    f.bestStreak = Math.max(Number(f.bestStreak) || 0, f.streak);
    toast('PERFECT!');
  } else if (dist <= half * .65) {
    f.progress += data.gain;
    f.tension = Math.max(0, f.tension - .09);
    f.streak++;
    f.bestStreak = Math.max(Number(f.bestStreak) || 0, f.streak);
    toast('GOOD!');
  } else if (dist <= half) {
    f.progress += data.gain * .55;
    f.tension += .08;
    f.streak = 0;
    toast('HIT!');
  } else {
    f.progress -= data.miss;
    f.tension += .22;
    f.streak = 0;
    toast('MISS! · 낚싯줄 장력이 상승합니다.');
  }
  f.progress = clamp(f.progress, 0, 1);
  f.tension = clamp(f.tension, 0, 1);
  if (f.progress >= 1) catchFish(); else if (f.progress <= 0 || f.tension >= 1) failFish(f.tension >= 1);
  saveGame();
  render();
  startLoop();
}

function catchFish() {
  const f = state.fishing;
  const fish = f.grade === 'S' ? '심해어' : f.grade === 'A' ? '은빛송어' : '붕어';
  addItem(fish, 1);
  state.todayCaught = state.todayCaught || [];
  state.todayCaught.push(fish);
  const tip = Math.floor(ITEM_MAP[fish].price / 8);
  state.gold += tip;
  state.dayEarned += tip;
  state.fishTotal++;
  f.lastCatch = fish;
  f.phase = 'result';
  f.resultText = `[${f.grade}] ${fish} 1마리를 잡았습니다.`;
  f.resultTimer = 2.2;
  toast(`${fish} 획득 · +${tip}G`);
  saveGame();
}

function failFish(broken = false) {
  const f = state.fishing;
  if (!f) return;
  f.phase = 'result';
  f.resultText = broken ? '낚싯줄이 끊어졌습니다.' : '물고기가 도망갔습니다.';
  f.resultTimer = 2;
}

function resetFishing() {
  const f = state.fishing;
  if (!f) return;
  Object.assign(f, { phase: 'waiting', timer: 0, waitTime: rand(1.2, 3.2), progress: .5, tension: .18, lastCatch: null, resultText: '' });
  saveGame();
  render();
  startLoop();
}

function updateFishing(dt) {

  const f = state.fishing;
  if (!f || state.scene !== 'fishing') return;

  f.timer += dt;
  let transitioned = false;

  if (f.phase === 'waiting' && f.timer >= f.waitTime) {

    if (state.weather === '화산재' && Math.random() > .55) {
      f.phase = 'result';
      f.resultText = '화산재가 수면을 뒤덮어 입질이 오지 않았습니다.';
      f.resultTimer = 1.8;
    }
    else {
      f.grade = chooseFishGrade();
      f.targetWidth = { S: .14, A: .17, B: .20, C: .24 }[f.grade] + (state.weather === '비' ? .025 : 0) - (state.weather === '강풍' ? .025 : 0);
      f.targetWidth = clamp(f.targetWidth, .07, .25);
      f.target = rand(.18, .82);
      f.cursor = rand(.05, .95);
      f.direction = Math.random() < .5 ? -1 : 1;
      f.progress = .5;
      f.tension = .18;
      f.streak = 0;
      f.phase = 'bite';
    }

    transitioned = true;

  } else if (f.phase === 'bite') {

    f.cursor += f.direction * dt * ({ S: .94, A: .86, B: .74, C: .58 }[f.grade]) * (state.weather === '강풍' ? 1.22 : state.weather === '비' ? .9 : 1);

    if (f.cursor >= 1) {
      f.cursor = 1;
      f.direction = -1;
    } else if (f.cursor <= 0) {
      f.cursor = 0;
      f.direction = 1;
    }

    f.progress = Math.max(0, f.progress - dt * .035);
    f.tension = Math.max(.08, f.tension - dt * .045);

    if (f.progress <= 0 || f.tension >= 1) {
      failFish(f.tension >= 1);
      transitioned = true;
    }

  } else if (f.phase === 'result' && f.resultTimer > 0) {
    f.resultTimer -= dt;
    if (f.resultTimer <= 0) {
      resetFishing();
      return;
    }
  }

  if (transitioned) {
    saveGame();
    render();
    return;
  }

  const m = $('#fish-marker');
  if (m) m.style.left = `${f.cursor * 100}%`;

  const p = $('#fish-progress');
  if (p) p.style.width = `${f.progress * 100}%`;

  const t = $('#fish-tension');
  if (t) t.style.width = `${f.tension * 100}%`;

  const w = $('#fish-wait-progress');
  if (w) w.style.width = `${Math.min(100, f.timer / f.waitTime * 100)}%`;

}

function greenhouseHTML() {
  const crops = Object.entries(CROPS);
  const ready = state.plots.filter(p => p && p.elapsed >= p.growTime).length;
  const selected = CROPS[state.selectedCrop] || CROPS['허브'];
  const weather = WEATHER.find(w => w.name === state.weather) || WEATHER[0];
  const beds = state.plots.map((p, i) => {
    if (!p) {
      return `<button class="soil-plot empty" data-action="plant-selected" data-index="${i}" aria-label="${i + 1}번 밭에 ${esc(state.selectedCrop || '선택한 작물')} 심기">
        <span class="bed-number">${String(i + 1).padStart(2, '0')}</span><span class="empty-seed-mark">✧</span>
        <b>비어 있는 흙밭</b><small>${esc(state.selectedCrop || '씨앗')} 씨앗이 있으면 여기에 심기</small>
      </button>`;
    }
    const info = CROPS[p.crop] || CROPS['허브'];
    const progress = clamp(p.elapsed / p.growTime, 0, 1);
    const isReady = progress >= 1;
    const stage = Math.min(3, Math.floor(progress * 4));
    return `<article class="soil-plot planted ${isReady ? 'ripe' : ''}">
      <span class="bed-number">${String(i + 1).padStart(2, '0')}</span>
      <div class="crop-growth crop-stage-${stage}" data-sprout="${i}">${info.stages[stage]}</div>
      <b>${esc(p.crop)}</b>
      <div class="field-growth"><i data-grow-fill="${i}" style="width:${progress * 100}%"></i></div>
      <small data-plot-label="${i}">${isReady ? '수확할 때가 되었습니다' : `${Math.round(progress * 100)}% 자람`}</small>
      <button class="harvest-field" data-action="harvest" data-index="${i}" ${isReady ? '' : 'disabled'}>${isReady ? '수확' : `남은 ${Math.ceil(p.growTime - p.elapsed)}초`}</button>
    </article>`;
  }).join('');
  const seedPackets = crops.map(([name, info]) => {
    const count = state.seeds[name] || 0;
    return `<button class="seed-packet ${state.selectedCrop === name ? 'chosen' : ''}" data-action="select-seed" data-crop="${esc(name)}" aria-pressed="${state.selectedCrop === name}">
      <span class="packet-crop">${info.icon}</span><b>${esc(name)}</b><small>${count > 0 ? `씨앗 ${count}개` : `${info.seed}G · 씨앗 사기`}</small>
    </button>`;
  }).join('');
  return `<section class="glasshouse-scene">
    <div class="glasshouse-sunlight"></div><div class="glasshouse-rib rib-one"></div><div class="glasshouse-rib rib-two"></div><div class="glasshouse-rib rib-three"></div>
    <header class="glasshouse-heading"><div><span class="garden-kicker">VERDAN CONSERVATORY · DAY ${String(state.day).padStart(2, '0')}</span><h1>온실</h1><p>유리 천장 아래, 계절을 잊은 작은 정원.</p></div><div class="greenhouse-weather-mark"><span>${weather.icon}</span><small>${weather.name}</small><b>수확 ${ready} / ${state.plots.length}</b></div></header>
    <div class="greenhouse-atmosphere"><span class="vine vine-left">〰</span><span class="vine vine-right">❧</span><div class="greenhouse-window-glow"></div></div>
    <div class="field-caption"><span>THE GROWING BEDS</span><i></i><small>씨앗 봉투를 누르면 빈 밭에 바로 심어집니다</small></div>
    <div class="greenhouse-fields">${beds}</div>
    <div class="seed-shelf"><div class="seed-shelf-title"><div><span>THE SEED DRAWER</span><h2>씨앗 서랍</h2><p>씨앗 봉투를 누르면 가장 앞의 빈 밭에 바로 심어집니다.</p></div><div class="selected-seed-note"><span>선택한 씨앗</span><b>${selected.icon} ${esc(state.selectedCrop || '허브')}</b></div></div>
      <div class="seed-packets">${seedPackets}</div>
      <div class="greenhouse-footnote"><span>작물은 다른 장소에 있어도 자랍니다.</span><span>화산재가 내리는 날에는 성장 속도가 느려집니다.</span></div>
    </div>
    <div class="greenhouse-exit-note">흙 냄새와 잎사귀 사이로, 유리창을 두드리는 바람 소리가 들립니다.</div>
  </section>`;
}

function selectGreenhouseSeed(crop) {
  const info = CROPS[crop];
  if (!info) return;
  if ((state.seeds[crop] || 0) <= 0) {
    if (state.gold < info.seed) {
      toast(`${crop} 씨앗은 ${info.seed}G입니다. 골드가 부족합니다.`);
      return;
    }
    state.gold -= info.seed;
    state.daySpent += info.seed;
    state.seeds[crop] = (state.seeds[crop] || 0) + 1;
  }
  state.selectedCrop = crop;
  const emptyPlot = state.plots.findIndex(plot => !plot);
  if (emptyPlot >= 0) {
    state.seeds[crop]--;
    state.plots[emptyPlot] = { crop, elapsed: 0, growTime: info.time };
    saveGame();
    render();
    toast(`${crop}을(를) ${emptyPlot + 1}번 밭에 심었습니다.`);
    return;
  }
  saveGame();
  render();
  toast('빈 밭이 없습니다. 다 자란 작물을 수확한 뒤 다시 심으세요.');
}

function plantSelected(i) {
  const crop = state.selectedCrop;
  if (!CROPS[crop]) {
    toast('먼저 씨앗 서랍에서 작물을 선택하세요.');
    return;
  }
  plant(i, crop);
}

function buySeed(crop) {
  const info = CROPS[crop];
  if (!info) return;
  if (state.gold < info.seed) {
    toast('골드가 부족합니다.');
    return;
  }
  state.gold -= info.seed;
  state.daySpent += info.seed;
  state.seeds[crop] = (state.seeds[crop] || 0) + 1;
  state.selectedCrop = crop;
  saveGame();
  render();
  toast(`${crop} 씨앗을 구매했습니다.`);
}

function plant(i, crop) {
  if (!Number.isInteger(i) || i < 0 || i >= state.plots.length) return;
  if (state.plots[i]) {
    toast('이미 작물이 자라고 있는 밭입니다.');
    return;
  }
  if (!CROPS[crop]) {
    toast('온실에서 기를 수 없는 작물입니다.');
    return;
  }
  if ((state.seeds[crop] || 0) <= 0) {
    toast(`${crop} 씨앗이 없습니다. 씨앗 서랍에서 먼저 구매하세요.`);
    return;
  }
  state.seeds[crop]--;
  state.plots[i] = { crop, elapsed: 0, growTime: CROPS[crop].time };
  state.selectedCrop = crop;
  saveGame();
  render();
  toast(`${i + 1}번 밭에 ${crop}을(를) 심었습니다.`);
}

function harvest(i) {
  const p = state.plots[i];
  if (!p || p.elapsed < p.growTime) return;
  const amount = 1 + (Math.random() < .5 ? 1 : 0);
  addItem(p.crop, amount);
  state.seeds[p.crop] = (state.seeds[p.crop] || 0) + 1;
  state.harvestTotal += amount;
  state.plots[i] = null;
  saveGame();
  render();
  toast(`${p.crop} ${amount}개를 수확했습니다.`);
}

let gardenSaveElapsed = 0;

function updateGarden(dt) {
  // 온실을 떠나 있어도 작물의 성장은 이어집니다.
  if (state.weather === '화산재') dt *= .5; else if (state.weather === '비') dt *= 1.12; else if (state.weather === '강풍') dt *= .92;
  let changed = false, completed = false;
  state.plots.forEach((p, i) => {
    if (!p || p.elapsed >= p.growTime) return;
    p.elapsed = Math.min(p.growTime, p.elapsed + dt);
    changed = true;
    const progress = clamp(p.elapsed / p.growTime, 0, 1);
    const info = CROPS[p.crop] || CROPS['허브'];
    const stage = Math.min(3, Math.floor(progress * 4));
    const fill = $(`[data-grow-fill="${i}"]`);
    if (fill) fill.style.width = `${progress * 100}%`;
    const label = $(`[data-plot-label="${i}"]`);
    if (label) label.textContent = progress >= 1 ? '수확할 때가 되었습니다' : `${Math.round(progress * 100)}% 자람`;
    const sprout = $(`[data-sprout="${i}"]`);
    if (sprout) sprout.textContent = info.stages[stage];
    const harvestButton = $(`.harvest-field[data-index="${i}"]`);
    if (harvestButton) {
      harvestButton.disabled = progress < 1;
      harvestButton.textContent = progress >= 1 ? '수확' : `남은 ${Math.ceil(p.growTime - p.elapsed)}초`;
    }
    if (progress >= 1) completed = true;
  });
  if (changed) {
    gardenSaveElapsed += dt;
    if (gardenSaveElapsed >= 2 || completed) { saveGame(); gardenSaveElapsed = 0; }
  }
}

const MERCHANT_PORTRAIT_DATA = 'assets/images/image-20.jpg';

function merchantHTML() {
  if (state.dayPhase !== 'evening') {
    return `${pageHead('OUTER SUPPLY / MERCHANT', '상인은 마감 후 찾아옵니다', '오늘의 영업을 마치고 정산을 마치면 상인이 방문합니다.') }
      <section class="panel panel-pad"><p>상인은 영업 중에는 식당에 머물지 않습니다. 하루 마감 후 다시 찾아와 주세요.</p><button class="btn" data-action="nav" data-scene="hub">주방으로 돌아가기</button></section>`;
  }
  const commonGoods = ['붕어','은빛송어','심해어','허브','불꽃 고추','달빛 토마토','황금 버섯','밀'];
  const merchantStockDay = state.day + (state.dayPhase === 'evening' ? 1 : 0);
  const volcanicGoods = ['불꽃뱀 고기', '불꽃꽃', '불꽃꿀', '용암멧돼지 고기'];
  // 특수 재료는 3일차 영업분(2일차 마감 후)부터 한 번에 입고해 주문 진행이 막히지 않게 합니다.
  const specialGoods = state.weather === '화산재'
    ? volcanicGoods
    : (merchantStockDay >= 3 ? [...REGIONAL] : []);
  const displayedCommonGoods = state.weather === '화산재' ? [] : commonGoods;

  const evening = state.dayPhase === 'evening';
  const renderMerchantItem = n => {
    const item = ITEM_MAP[n];
    if (!item) return '';
    return `<div class="list-row"><div><strong>${esc(n)}</strong><div class="tiny muted">${esc(item.desc)}</div><div class="tiny muted">현재 보유 ${itemCount(n)}</div></div><div style="text-align:right;flex-shrink:0"><strong>${item.price} G</strong><div style="margin-top:6px"><button class="btn small" data-action="buy-item" data-item="${esc(n)}">구매</button></div></div></div>`;
  };
  const affinity = Math.max(0, Math.min(100, Number(state.merchantAffinity) || 0));
  const affinityTier = affinity >= 30 ? '단골' : affinity >= 15 ? '친숙함' : affinity >= 5 ? '안면이 있음' : '초면';
  const cooked = Array.isArray(state.cookedDishes) ? state.cookedDishes : [];
  const giftable = cooked.map((dish, index) => ({ dish, index }))
    .filter(x => x.dish && x.dish.availableForGift === true && RECIPES[x.dish.recipeIndex]);
  const nextDayMissing = state.newsPending && state.day < 7 ? nextDayMissingIngredients(state.day + 1) : [];
  const merchantPrepNotice = nextDayMissing.length ? `<div class="merchant-next-day-note"><b>다음 날 주문에 필요한 재료</b><p>${nextDayMissing.map(x => `${esc(x.name)} ${x.missing}개 부족`).join(' · ')}</p><small>구매할 수 없는 재료는 온실이나 낚시에서 준비한 뒤 저녁 신문으로 돌아가세요.</small></div>` : '';

  return `${pageHead('OUTER SUPPLY / MERCHANT', '외곽 상인', '외곽 지역에서 온 희귀 식재료를 거래하고, 요리를 건네 관계를 쌓을 수 있습니다.', `<span class="badge gold">상인 호감도 ${affinity}</span>`)}
    <div class="merchant-layout grid two">
      <section class="panel panel-pad merchant-stock-panel">
        <div class="section-head"><h2 class="section-title">오늘의 입고</h2><span class="section-meta">STOCK / DAY ${state.day}</span></div>
        ${merchantPrepNotice}
        ${evening ? '<div class="merchant-afterhours">영업 마감 후 거래 시간입니다. 오늘의 재고가 남아 있는 동안 계속 구매할 수 있습니다.</div>' : ''}
        ${displayedCommonGoods.length ? `<div class="merchant-stock-group"><div class="merchant-stock-group-title"><b>기본 보급 재료</b><span>DAILY SUPPLY</span></div>${displayedCommonGoods.map(renderMerchantItem).join('')}</div>` : ''}
        <div class="merchant-stock-group merchant-special-stock">
          <div class="merchant-stock-group-title"><b>외곽 특수 재료</b><span>RARE / REGIONAL</span></div>
          ${specialGoods.length ? specialGoods.map(renderMerchantItem).join('') : '<p class="merchant-stock-note">특수 재료는 3일차 영업분부터 입고됩니다. 첫 입고는 2일차 마감 후 확인할 수 있습니다.</p>'}
          ${state.weather === '화산재' ? '<span class="badge red" style="margin-top:12px">화산재 · 화산 지역 특수 재료만 입고</span>' : ''}
        </div>
        <p class="merchant-stock-note merchant-unique-note">심홍화밀은 위험한 꽃 손님을 만족시켰을 때만 얻는 고유 보상으로, 상인은 판매하지 않습니다.</p>
      </section>
      <aside class="panel merchant-side-panel">
        <div class="merchant-portrait">
          <img class="merchant-portrait-backdrop" src="${MERCHANT_PORTRAIT_DATA}" alt="" aria-hidden="true"/>
          <img class="merchant-portrait-figure" src="${MERCHANT_PORTRAIT_DATA}" alt="흑요석 같은 얼굴의 떠돌이 상인. 검은 후드와 금속 장식, 손에 든 저울이 보인다."/>
        </div>
        <div class="merchant-profile-copy">
          <div class="kicker">THE OUTER DISTRICT · TRAVELLING MERCHANT</div>
          <h2>먼 길의 상인</h2>
          <p>“골드만으로 거래가 끝나는 건 아니지. 좋은 요리는 오래 기억하는 법이거든.”</p>
          <div class="merchant-affinity-label"><span>호감도 · ${affinityTier}</span><strong>${affinity} / 100</strong></div>
          <div class="merchant-affinity-track"><i style="width:${affinity}%"></i></div>
          <div class="merchant-affinity-label"><span>오늘 구매</span><strong>${state.visited.merchantBuys || 0}건</strong></div>
          <div class="merchant-affinity-label"><span>요리 대접</span><strong>${state.merchantGiftCount || 0}회</strong></div>
          <div class="merchant-gift-box">
            <h3>요리로 호감 쌓기</h3>
            <p>직접 만든 요리를 건네면 완성도에 따라 호감도가 올라갑니다. 주문 손님에게 이미 제공한 요리는 선물할 수 없습니다.</p>
            <button class="btn gold" style="width:100%;margin:8px 0 12px" data-action="merchant-gift-start">새 요리 만들어 대접하기</button>
            ${giftable.length ? `<div class="kicker" style="color:#d0b47e;margin:8px 0">보관 중인 요리 · 바로 건네기</div>${giftable.map(({dish,index}) => {
              const recipe = RECIPES[dish.recipeIndex];
              return `<div class="merchant-gift-row"><span>${esc(recipe.name)}<small>${dish.grade} 등급 · ${dish.score}점</small></span><button class="btn small" data-action="merchant-gift-item" data-dish-index="${index}">요리 주기</button></div>`;
            }).join('')}` : '<p class="merchant-closed-note">아직 건넬 수 있는 보관 요리가 없습니다. 새 요리를 만들어 대접하거나, 자유 요리를 완성한 뒤 이곳에서 건넬 수 있습니다.</p>'}
          </div>
          <div class="rule" style="background:rgba(202,171,119,.22)"></div>
          <div class="merchant-affinity-label"><span>날씨</span><strong>${esc(state.weather)}</strong></div>
          <button class="btn secondary" style="width:100%;margin-top:16px" data-action="nav" data-scene="recipes">레시피 확인</button>
          ${evening ? (state.newsPending ? '<button class="btn secondary" style="width:100%;margin-top:8px" data-action="merchant-return-news">저녁 신문으로 돌아가기</button>' : '<button class="btn secondary" style="width:100%;margin-top:8px" data-action="merchant-return-settlement">정산 화면으로 돌아가기</button>') : '<button class="btn secondary" style="width:100%;margin-top:8px" data-action="nav" data-scene="hub">주방으로 돌아가기</button>'}
        </div>
      </aside>
    </div>`;
}
function buyItem(name) {
  if (state.dayPhase !== 'evening') { toast('상인은 하루 마감 후에만 거래합니다.'); return; }
  const it = ITEM_MAP[name];
  if (!it) return;
  if (state.gold < it.price) {
    toast('골드가 부족합니다.');
    return;
  }
  state.gold -= it.price;
  state.daySpent += it.price;
  state.inventory[name] = itemCount(name) + 1;
  state.visited.merchantBuys = (state.visited.merchantBuys || 0) + 1;
  if (state.dayPhase === 'evening') state.visited.lateMerchantBuys = (state.visited.lateMerchantBuys || 0) + 1;
  state.merchantAffinity = Math.min(100, Math.max(0, Number(state.merchantAffinity) || 0) + 1);
  saveGame();
  render();
  toast(`${name} 1개 구매 · ${it.price}G`);
}


function merchantAffinityReward(grade) {
  return ({ S: 4, A: 3, B: 2, C: 1 }[grade] || 1);
}

function giveMerchantStoredDish(index) {
  const dishes = Array.isArray(state.cookedDishes) ? state.cookedDishes : [];
  const dish = dishes[index];
  if (!dish || dish.availableForGift !== true || !RECIPES[dish.recipeIndex]) {
    toast('상인에게 건넬 수 있는 요리를 찾지 못했습니다.');
    return;
  }
  const recipe = RECIPES[dish.recipeIndex];
  const gain = merchantAffinityReward(dish.grade);
  dish.availableForGift = false;
  dish.giftedToMerchant = true;
  state.merchantAffinity = Math.min(100, Math.max(0, Number(state.merchantAffinity) || 0) + gain);
  state.merchantGiftCount = (Number(state.merchantGiftCount) || 0) + 1;
  state.lastMessage = `${recipe.name}을(를) 상인에게 대접했습니다. 호감도 +${gain}`;
  saveGame();
  render();
  toast(`요리 대접 성공 · 상인 호감도 +${gain}`);
}

function barHTML() {
  return `<section class="afterhours-scene"><div class="afterhours-heading"><span>AFTER HOURS · THE MIDNIGHT CLUB</span><h1>불빛이 낮아진 바</h1><p>잔을 기울이고, 소문을 듣고, 테이블에 앉아 운을 시험하세요.</p></div>
    <div class="bar-room-scene"><div class="bar-backbar"><div class="bar-lamp lamp-one"></div><div class="bar-lamp lamp-two"></div><div class="bar-bottles">${['♢','♧','◇','✦','♢','♧','◇'].map((x,i)=>`<i style="--bottle:${i}">${x}</i>`).join('')}</div><div class="bar-counter"><div class="bar-counter-copy"><div class="kicker">THE HOUSE SPECIAL</div><h2>오늘의 음료</h2><p>하루 한 번, 다음 요리에 집중력 보너스 +5를 더합니다.</p><strong>HOUSE BLEND · 10G</strong><button class="btn gold" data-action="bar-buff" ${state.barBuffUsed ? 'disabled' : ''}>${state.barBuffUsed ? '오늘은 이미 마셨습니다' : '한 잔 주문하기'}</button></div><div class="bar-cup">◒</div></div></div>
    <div class="bar-floor"><div class="bar-game-shelf"><button class="bar-game-choice" data-action="nav" data-scene="blackjack"><span class="game-suit">♠</span><span><b>블랙잭</b><small>딜러와 카드 한 판</small></span><i>앉기 →</i></button><button class="bar-game-choice" data-action="nav" data-scene="holdem"><span class="game-suit">♥</span><span><b>텍사스 홀덤</b><small>패를 읽고 판돈을 올리기</small></span><i>앉기 →</i></button><button class="bar-game-choice slot-choice" data-action="nav" data-scene="slot"><span class="game-suit">✦</span><span><b>행운의 슬롯</b><small>판돈을 정하고 레버 당기기</small></span><i>당기기 →</i></button></div>
    <div class="bar-rumor-note"><div class="kicker">A WHISPER BY THE COUNTER</div><p>${state.day < 8 ? '“포탈 근처의 바람이 며칠째 같은 방향으로 분다더군.”' : '“균열은 무작위로 생기는 게 아니야. 누군가의 선택에 반응하는 것 같아.”'}</p><small>“신문에는 적히지 않는 일도 있지. 사람들 입에서 나오는 말이 더 정확할 때가 있어.”</small></div></div></div>
  </section>`;
}

function freshDeck() {
  const suits = ['♠', '♥', '♦', '♣'];
  const deck = [];
  for (const s of suits) for (let v = 2; v <= 14; v++) deck.push({ s, v });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function cardHTML(c) {
  if (!c) return '';
  const red = c.s === '♥' || c.s === '♦';
  const rank = c.v === 14 ? 'A' : c.v === 13 ? 'K' : c.v === 12 ? 'Q' : c.v === 11 ? 'J' : String(c.v);
  return `<span class="playing-card ${red ? 'red' : ''}"><span>${rank}</span><span class="pip">${c.s}</span></span>`;
}

function bjValue(cards) {
  let total = 0, aces = 0;
  for (const c of cards) {
    if (c.v === 14) { total += 11; aces++; }
    else total += Math.min(c.v, 10);
  }
  while (total > 21 && aces) { total -= 10; aces--; }
  return total;
}

function betSlider(kind, value, max, label, disabled = false) {
  const safeMax = Math.max(5, Math.floor(max));
  const safeValue = Math.max(5, Math.min(safeMax, Math.floor(value || 5)));
  return `<div class="wager-slider-wrap"><label for="${kind}-bet-range">${label}</label><output data-bet-output="${kind}">${safeValue}G</output><input id="${kind}-bet-range" type="range" min="5" max="${safeMax}" step="5" value="${safeValue}" data-bet-kind="${kind}" ${disabled || max < 5 ? 'disabled' : ''}><div class="wager-ends"><span>5G</span><span>최대 ${safeMax}G</span></div><div class="bet-chip-rail" aria-label="빠른 판돈 조절">${[5,10,25,50].map(v=>`<button type="button" class="bet-chip" data-bet-chip="${kind}" data-chip-value="${v}" ${disabled || max < 5 ? 'disabled' : ''}>+${v}</button>`).join('')}<button type="button" class="bet-chip all-in" data-bet-chip="${kind}" data-chip-value="all" ${disabled || max < 5 ? 'disabled' : ''}>전부</button></div></div>`;
}

function blackjackHTML() {
  const b = state.blackjack;
  const canStart = state.gold >= 5;
  const maxBet = state.gold;
  const dealerCards = b ? b.dealer.map((c, i) => cardHTML(c) + (b.phase === 'play' && i === 1 ? '<span class="playing-card">▧</span>' : '')).join('') : '';
  const playerCards = b ? b.player.map(cardHTML).join('') : '<span class="card-back-placeholder">카드를 기다리는 중</span>';
  return `<section class="felt-scene"><header class="casino-table-heading"><span>THE MIDNIGHT CLUB · CARD TABLE</span><h1>블랙잭</h1><p>판돈을 정하고 카드를 받으세요. 21에 가까울수록 유리합니다.</p></header><div class="felt-table"><div class="felt-seat"><span class="seat-label">DEALER</span><div class="table-cards">${dealerCards || '<span class="card-back-placeholder">딜러의 카드</span>'}</div><small>${b && b.phase !== 'play' ? `합계 ${bjValue(b.dealer)}` : '딜러'}</small></div><div class="felt-seat you-seat"><span class="seat-label">YOU</span><div class="table-cards">${playerCards}</div><small>${b ? `합계 ${bjValue(b.player)}` : '당신의 자리'}</small></div><div class="felt-pot-mark">♠</div></div><div class="table-rail"><span>${b?.message || '딜러가 카드를 섞고 있습니다.'}</span><b>보유 ${money(state.gold)}</b></div>${!b || b.phase === 'result' ? `<div class="wager-station"><div class="wager-copy"><span>YOUR STAKE</span><b>이번 판에 걸 판돈</b><small>새 판을 시작할 때 선택한 금액이 차감됩니다.</small></div>${betSlider('bj', state.bjBetDraft, maxBet, '베팅 금액')}<button class="casino-action" data-action="bj-start" ${!canStart ? 'disabled' : ''}>판돈 걸고 시작</button></div>` : `<div class="table-actions"><span class="live-stake">걸린 판돈 <b>${money(b.bet)}</b></span><button class="casino-action" data-action="bj-hit">히트 · 카드 받기</button><button class="casino-action secondary" data-action="bj-stand">스탠드 · 멈추기</button>${b.player.length === 2 ? `<button class="casino-action" data-action="bj-double" ${state.gold < b.bet ? 'disabled' : ''}>더블다운 · ${money(b.bet)} 추가</button>` : ''}</div>`}</section>`;
}

function bjStart() {
  const bet = Math.max(5, Math.min(state.gold, Math.floor(Number(state.bjBetDraft) || 5)));
  if (state.gold < bet || bet < 5) { toast('베팅할 골드가 부족합니다.'); return; }
  state.bjBetDraft = bet;
  state.gold -= bet;
  state.daySpent += bet;
  const deck = freshDeck();
  state.blackjack = { deck, player: [deck.pop(), deck.pop()], dealer: [deck.pop(), deck.pop()], bet, phase: 'play', message: '히트 또는 스탠드를 선택하세요.' };
  if (bjValue(state.blackjack.player) === 21) bjStand();
  saveGame();
  render();
}

function bjHit() {
  const b = state.blackjack;
  if (!b || b.phase !== 'play') return;
  b.player.push(b.deck.pop());
  const v = bjValue(b.player);
  if (v > 21) { b.phase = 'result'; b.message = '버스트! 21을 넘었습니다. 이번 판의 판돈을 잃었습니다.'; }
  else if (v === 21) bjStand();
  saveGame(); render();
}

function bjDoubleDown() {
  const b = state.blackjack;
  if (!b || b.phase !== 'play' || b.player.length !== 2) return;
  if (state.gold < b.bet) { toast(`더블다운에는 ${b.bet}G가 더 필요합니다.`); return; }
  state.gold -= b.bet;
  state.daySpent += b.bet;
  b.bet *= 2;
  b.player.push(b.deck.pop());
  b.message = `더블다운! 판돈이 ${b.bet}G가 되었습니다.`;
  if (bjValue(b.player) > 21) {
    b.phase = 'result';
    b.message = `더블다운 버스트! ${b.bet}G를 잃었습니다.`;
    saveGame();
    render();
    return;
  }
  bjStand();
}

function bjStand() {
  const b = state.blackjack;
  if (!b || b.phase !== 'play') return;
  while (bjValue(b.dealer) < 17) b.dealer.push(b.deck.pop());
  const pv = bjValue(b.player), dv = bjValue(b.dealer);
  b.phase = 'result';
  if (dv > 21 || pv > dv) {
    b.message = `승리! ${b.bet * 2}G를 받았습니다.`;
    state.gold += b.bet * 2; state.dayEarned += b.bet * 2;
  } else if (pv === dv) {
    b.message = `무승부. ${b.bet}G를 돌려받았습니다.`;
    state.gold += b.bet; state.dayEarned += b.bet;
  } else b.message = '딜러 승리. 이번 판의 판돈을 잃었습니다.';
  saveGame(); render();
}

function evaluate5(cards) {
  const vals = cards.map(c => c.v).sort((a, b) => b - a), counts = {};
  vals.forEach(v => counts[v] = (counts[v] || 0) + 1);
  const groups = Object.entries(counts).map(([v, n]) => ({ n, v: Number(v) })).sort((a, b) => b.n - a.n || b.v - a.v);
  const flush = cards.every(c => c.s === cards[0].s);
  const unique = [...new Set(vals)];
  let straightHigh = 0;
  if (unique.length === 5) {
    if (unique[0] - unique[4] === 4) straightHigh = unique[0];
    else if (unique.join(',') === '14,5,4,3,2') straightHigh = 5;
  }
  if (flush && straightHigh) return [8, straightHigh];
  if (groups[0].n === 4) return [7, groups[0].v, groups[1].v];
  if (groups[0].n === 3 && groups[1].n === 2) return [6, groups[0].v, groups[1].v];
  if (flush) return [5, ...vals];
  if (straightHigh) return [4, straightHigh];
  if (groups[0].n === 3) return [3, groups[0].v, ...groups.slice(1).map(g => g.v).sort((a, b) => b - a)];
  if (groups[0].n === 2 && groups[1].n === 2) {
    const pairs = groups.filter(g => g.n === 2).map(g => g.v).sort((a, b) => b - a);
    return [2, pairs[0], pairs[1], groups.find(g => g.n === 1).v];
  }
  if (groups[0].n === 2) return [1, groups[0].v, ...groups.filter(g => g.n === 1).map(g => g.v).sort((a, b) => b - a)];
  return [0, ...vals];
}

function evaluate7(cards) {
  if (!Array.isArray(cards) || cards.length < 5) return [0];
  let best = null;
  const n = cards.length;
  for (let a = 0; a < n - 4; a++) for (let b = a + 1; b < n - 3; b++) for (let c = b + 1; c < n - 2; c++) for (let d = c + 1; d < n - 1; d++) for (let e = d + 1; e < n; e++) {
    const score = evaluate5([cards[a], cards[b], cards[c], cards[d], cards[e]]);
    if (!best || cmpScore(score, best) > 0) best = score;
  }
  return best || [0];
}

function cmpScore(x, y) {
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0) ? 1 : -1;
  }
  return 0;
}
function cmpHand(a, b) { return cmpScore(evaluate7(a), evaluate7(b)); }

function holdemHTML() {
  const h = state.holdem;
  const maxBet = state.gold;
  const canStart = state.gold >= 5;
  return `<section class="felt-scene"><header class="casino-table-heading"><span>THE MIDNIGHT CLUB · POKER ROOM</span><h1>텍사스 홀덤</h1><p>판돈을 걸고, 공용 카드가 열릴 때마다 승부를 이어가세요.</p></header><div class="felt-table holdem-felt"><div class="holdem-pot"><small>TABLE POT</small><b>${money(h?.pot || 0)}</b></div><div class="holdem-board"><span class="seat-label">COMMUNITY CARDS</span><div class="table-cards">${h ? h.board.map(cardHTML).join('') : '<span class="card-back-placeholder">공용 카드 다섯 장</span>'}</div></div><div class="holdem-players"><div class="felt-seat"><span class="seat-label">YOU</span><div class="table-cards">${h ? h.player.map(cardHTML).join('') : '<span class="card-back-placeholder">내 패</span>'}</div><small>당신의 패</small></div><div class="felt-seat"><span class="seat-label">OPPONENT</span><div class="table-cards">${h ? (h.phase === 'result' ? h.dealer.map(cardHTML).join('') : '<span class="playing-card">▧</span><span class="playing-card">▧</span>') : '<span class="card-back-placeholder">상대의 패</span>'}</div><small>상대의 패</small></div></div></div><div class="table-rail"><span>${h?.message || '딜러가 패를 나눠줄 준비를 합니다.'}</span><b>보유 ${money(state.gold)}</b></div>${!h || h.phase === 'result' ? `<div class="wager-station"><div class="wager-copy"><span>OPENING BET</span><b>첫 판돈 정하기</b><small>상대도 같은 금액을 걸고 판을 시작합니다.</small></div>${betSlider('holdem', state.holdemBetDraft, maxBet, '첫 베팅')}<button class="casino-action" data-action="holdem-start" ${!canStart ? 'disabled' : ''}>판돈 걸고 시작</button></div>` : `<div class="wager-station"><div class="wager-copy"><span>LIVE RAISE · ${h.phase.toUpperCase()}</span><b>진행 중 추가 베팅</b><small>판이 진행되는 동안 금액을 바꾸고 추가로 걸 수 있습니다. 상대가 같은 금액을 따라옵니다.</small></div>${betSlider('holdemRaise', state.holdemRaiseDraft, maxBet, '추가로 걸 금액')}<button class="casino-action" data-action="holdem-raise" ${state.gold < 5 ? 'disabled' : ''}>추가 베팅</button></div><div class="table-actions"><span class="live-stake">내가 건 금액 <b>${money(h.playerContribution || h.bet || 0)}</b></span><button class="casino-action secondary" data-action="holdem-next">체크 · 다음 카드</button><button class="casino-action fold-action" data-action="holdem-fold">폴드</button></div>`}</section>`;
}

function holdemStart() {
  const bet = Math.max(5, Math.min(state.gold, Math.floor(Number(state.holdemBetDraft) || 5)));
  if (state.gold < bet || bet < 5) { toast('베팅할 골드가 부족합니다.'); return; }
  state.holdemBetDraft = bet;
  state.gold -= bet; state.daySpent += bet;
  const d = freshDeck();
  state.holdem = { deck: d, player: [d.pop(), d.pop()], dealer: [d.pop(), d.pop()], board: [], phase: 'preflop', round: 0, bet, pot: bet * 2, playerContribution: bet, dealerContribution: bet, message: '프리플랍 · 추가 베팅을 하거나 체크하세요.' };
  saveGame(); render();
}

function holdemRaise() {
  const h = state.holdem;
  if (!h || h.phase === 'result') return;
  const amount = Math.max(5, Math.min(state.gold, Math.floor(Number(state.holdemRaiseDraft) || 5)));
  if (state.gold < amount || amount < 5) { toast('추가로 걸 골드가 부족합니다.'); return; }
  state.holdemRaiseDraft = amount;
  state.gold -= amount; state.daySpent += amount;
  h.playerContribution = (h.playerContribution || h.bet || 0) + amount;
  h.dealerContribution = (h.dealerContribution || h.bet || 0) + amount;
  h.pot = (h.pot || 0) + amount * 2;
  h.bet = h.playerContribution;
  h.message = `추가로 ${amount}G를 걸었습니다. 상대도 같은 금액을 따라왔습니다.`;
  saveGame(); render();
}

function holdemNext() {
  const h = state.holdem;
  if (!h || h.phase === 'result') return;
  if (h.round === 0) h.board.push(h.deck.pop(), h.deck.pop(), h.deck.pop());
  else h.board.push(h.deck.pop());
  h.round++;
  if (h.round >= 3) {
    const c = cmpHand([...h.player, ...h.board], [...h.dealer, ...h.board]);
    h.phase = 'result';
    if (c > 0) {
      h.message = `승리! 판돈 ${money(h.pot)}를 가져갑니다.`;
      state.gold += h.pot; state.dayEarned += h.pot;
    } else if (c === 0) {
      const refund = h.playerContribution || h.bet || 0;
      h.message = `무승부. 내가 건 ${money(refund)}를 돌려받습니다.`;
      state.gold += refund; state.dayEarned += refund;
    } else h.message = '상대의 족보가 더 높았습니다. 이번 판의 판돈을 잃었습니다.';
  } else {
    h.phase = ['flop', 'turn', 'river'][h.round - 1];
    h.message = `${h.phase.toUpperCase()} · 추가 베팅을 하거나 다음 카드를 확인하세요.`;
  }
  saveGame(); render();
}

function holdemFold() {
  const h = state.holdem;
  if (!h || h.phase === 'result') return;
  h.phase = 'result';
  h.message = '폴드했습니다. 이번 판의 판돈을 잃었습니다.';
  saveGame(); render();
}

let slotSpinLock = false;
let slotSpinData = null;

function slotHTML() {
  const symbols = state.slotSymbols || ['◇', '7', '♧'];
  const pool = ['♧', '7', '◇', '✦', '♠', '♥'];
  const spinning = !!slotSpinData;
  const reels = [0, 1, 2].map(i => {
    const sequence = spinning ? Array.from({ length: 15 + i * 3 }, () => pick(pool)).concat(slotSpinData.symbols[i]) : [symbols[i] || '◇'];
    const stopY = spinning ? `-${(sequence.length - 1) * 76}px` : '0px';
    return `<div class="slot-reel"><div class="slot-window"><div class="slot-reel-track ${spinning ? 'rolling' : ''}" style="--stop-y:${stopY};--duration:${spinning ? 1450 + i * 360 : 0}ms">${sequence.map((sym, j) => `<span class="slot-symbol ${j === sequence.length - 1 && spinning ? 'slot-symbol-final' : ''}">${esc(sym)}</span>`).join('')}</div></div></div>`;
  }).join('');
  const bet = slotSpinData?.bet || state.slotBetDraft;
  return `<section class="slot-game-scene"><header class="slot-room-title"><span>AFTER HOURS · LUCKY ROOM</span><h1>행운의 슬롯</h1><p>판돈을 직접 정하고, 레버를 당기세요. 릴은 차례로 멈춥니다.</p></header><section class="slot-room"><div class="slot-machine ${spinning ? 'is-spinning' : ''}"><div class="slot-marquee"><span>✦</span><b>LUCKY STAR</b><span>✦</span></div><div class="slot-top-ornament">THE MIDNIGHT CLUB</div><div class="slot-reels">${reels}</div><div class="slot-payline"><i></i><span>WIN LINE</span><i></i></div><div class="slot-machine-bottom"><span>INSERT ${bet} G</span><span>GOOD LUCK</span><span>${bet} G / PLAY</span></div><button class="slot-lever" data-action="slot-spin" aria-label="슬롯머신 레버 당기기" title="레버 당기기" ${spinning ? 'disabled' : ''}><i></i><b></b></button></div><div class="slot-control"><div class="slot-prizes"><span><b>3 MATCH</b> 판돈의 10배</span><span><b>2 MATCH</b> 판돈의 2.5배</span><span>그 외 꽝</span></div>${betSlider('slot', state.slotBetDraft, state.gold, '이번 회차 판돈', spinning)}<button class="casino-action slot-pull-btn" data-action="slot-spin" ${spinning || state.gold < 5 ? 'disabled' : ''}>${spinning ? '릴이 돌아가는 중…' : `레버 당기기 · ${Math.max(5, Math.min(Math.max(5, state.gold), state.slotBetDraft))}G`}</button><p class="slot-result ${spinning ? 'waiting' : ''}">${spinning ? '릴이 차례로 멈추고 있습니다…' : esc(state.lastMessage || '작은 행운이 기다리고 있을지도 모릅니다.')}</p><div class="slot-cash">보유 골드 <strong>${money(state.gold)}</strong></div></div></section></section>`;
}

function slotSpin() {
  if (slotSpinLock) return;
  const bet = Math.max(5, Math.min(state.gold, Math.floor(Number(state.slotBetDraft) || 5)));
  if (state.gold < bet || bet < 5) { toast('베팅할 골드가 부족합니다.'); return; }
  state.slotBetDraft = bet;
  slotSpinLock = true;
  state.gold -= bet; state.daySpent += bet;
  const pool = ['♧', '7', '◇', '✦', '♠', '♥'];
  const symbols = [pick(pool), pick(pool), pick(pool)];
  slotSpinData = { symbols, bet };
  state.lastMessage = `${bet}G를 걸었습니다. 릴이 돌아갑니다…`;
  render();
  const stopAt = 1450 + 2 * 360;
  window.setTimeout(() => {
    const counts = symbols.reduce((acc, sym) => { acc[sym] = (acc[sym] || 0) + 1; return acc; }, {});
    const count = Math.max(...Object.values(counts));
    const prize = count === 3 ? bet * 10 : count === 2 ? Math.floor(bet * 2.5) : 0;
    state.slotSymbols = symbols.slice(); state.slotMessage = symbols.join(' · ');
    state.gold += prize; if (prize) state.dayEarned += prize;
    state.lastMessage = prize ? `당첨! ${symbols.join(' · ')} · +${prize}G` : `아쉽게도 꽝입니다 · ${symbols.join(' · ')} · -${bet}G`;
    slotSpinData = null; slotSpinLock = false; saveGame(); render();
    toast(prize ? `당첨 · ${prize}G를 얻었습니다.` : '다음에는 행운이 따르길!');
  }, stopAt + 180);
}



/* Restored shared view helpers; navigation stays in-world rather than a site sidebar. */
function pageHead(kicker, title, sub, extra = '') {
  return `<div class="eyebrow">${kicker}</div><div class="section-head"><div><h1 class="page-title">${title}</h1><p class="page-subtitle">${sub}</p></div>${extra}</div>`;
}

function cardName(c) {
  return ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[c.v] || c.v) + c.s;
}

function barBuff() {
  if (state.barBuffUsed) { toast('오늘의 음료는 이미 받았습니다.'); return; }
  if (state.gold < 10) { toast('골드가 부족합니다.'); return; }
  state.gold -= 10;
  state.daySpent += 10;
  state.barBuffUsed = true;
  state.barBuffs = Array.isArray(state.barBuffs) ? state.barBuffs : [];
  state.barBuffs.push('HOUSE BLEND');
  saveGame();
  render();
  toast('다음 요리의 집중력 보너스 +5를 얻었습니다.');
}

function topbarHTML() {
  if (['title', 'chefSelect', 'gameover', 'flowerAttack', 'ballerinaAttack', 'jokerAttack'].includes(state.scene)) return '';
  const wx = WEATHER.find(w => w.name === state.weather) || WEATHER[0];
  const backScene = ['blackjack', 'holdem', 'slot'].includes(state.scene) ? 'bar' : 'hub';
  const backLabel = backScene === 'bar' ? '바로 돌아가기' : '주방으로';
  const showBack = !['hub', 'settlement', 'newspaper'].includes(state.scene);
  return `<div class="world-hud-left"><span class="world-day">DAY ${String(state.day).padStart(2, '0')} / 14</span><span class="world-weather"><b>${wx.icon}</b> ${esc(state.weather)}</span></div><div class="world-hud-right"><span class="world-resource">G <b>${money(state.gold)}</b></span><span class="world-resource">평판 <b>${state.reputation}/10</b></span><span class="world-resource">HP <b>${state.playerHP}/100</b></span>${showBack ? `<button class="hud-back" data-action="nav" data-scene="${backScene}">${backLabel}</button>` : ''}</div>`;
}

function shellRender() {
  const immersiveScene = ['title', 'chefSelect', 'gameover', 'flowerAttack', 'ballerinaAttack', 'jokerAttack'].includes(state.scene);
  const topbar = $('#topbar');
  const sidebar = $('#sidebar');
  const mobileNav = $('#mobileNav');
  const main = $('#main');
  const modalRoot = $('#modalRoot');

  if (topbar) {
    topbar.innerHTML = topbarHTML();
    topbar.style.display = immersiveScene ? 'none' : 'flex';
  }
  // 장소 이동은 각 장면의 출입구/명패에서 처리합니다. 웹사이트형 고정 메뉴는 숨깁니다.
  if (sidebar) { sidebar.innerHTML = ''; sidebar.style.display = 'none'; }
  if (mobileNav) { mobileNav.innerHTML = ''; mobileNav.style.display = 'none'; }

  const layout = document.querySelector('.layout');
  if (layout) layout.classList.add('is-immersive');

  if (main) {
    main.classList.add('screen-enter');
    main.innerHTML = sceneHTML();
    window.setTimeout(() => main.classList.remove('screen-enter'), 260);
  }
  if (modalRoot) modalRoot.innerHTML = state.tutorial ? tutorialHTML() : '';
}

function sceneHTML() {

  switch (state.scene) {
    case 'title': return titleHTML(); case 'contract': return contractHTML(); case 'chefSelect': return chefSelectHTML(); case 'hub': return hubHTML(); case 'orders': return ordersHTML(); case 'recipes': return recipesHTML(); case 'cooking': return cookingHTML(); case 'customer': return customerHTML(); case 'fishing': return fishingHTML(); case 'greenhouse': return greenhouseHTML(); case 'merchant': return merchantHTML(); case 'bar': return barHTML(); case 'blackjack': return blackjackHTML(); case 'holdem': return holdemHTML(); case 'slot': return slotHTML(); case 'newspaper': return newspaperHTML(); case 'inventory': return inventoryHTML(); case 'settlement': return settlementHTML(); case 'archive': return archiveHTML(); case 'portal': return portalHTML(); case 'ending': return endingHTML(); case 'flowerAttack': return flowerAttackHTML(); case 'ballerinaAttack': return ballerinaAttackHTML(); case 'jokerAttack': return jokerAttackHTML(); case 'gameover': return gameoverHTML(); default: return hubHTML();
  }

}

function titleHTML() {
  return `<div class="title-screen title-screen-cinematic"><div class="title-grain"></div><div class="title-orbit title-orbit-one"></div><div class="title-orbit title-orbit-two"></div><div class="title-copy"><div class="paper-tag">A RESTAURANT OUTSIDE THE ORDINARY</div><div class="title-eyebrow">THE LAST SERVICE BEGINS</div><h1 class="hero-title">일이 끝날 수 있다면<span style="color:var(--wine)">!</span></h1><p class="hero-description">낯선 세계의 작은 식당. 인간인 당신이 요리하고, 네 명의 인외 셰프가 곁에서 돕습니다. 손님을 맞이하고 재료를 모으며, 이곳에 머무는 이유를 찾아보세요.</p><div class="hero-actions"><button class="btn title-start-button" data-action="new-game">새 게임 시작 <span>↗</span></button>${hasSave() ? `<button class="btn secondary" data-action="continue">이어하기</button>` : ''}</div><div class="title-foot">FOUR CHEFS <i></i> DAILY ORDERS <i></i> COOKING <i></i> STORY</div></div><div class="title-art"><div class="title-art-halo"></div><img src="${assetUrl('chef_fire.webp')}" alt="아르잔"/><div class="art-caption"><span>01 / FIRE</span><strong>불은 마지막 박자까지</strong></div><div class="title-art-stamp">KITCHEN<br>CHRONICLE</div></div><div class="title-bottom-mark">A STRANGE PLACE · AN ORDINARY SHIFT?</div></div>`;
}

function contractHTML() {
  return `<section class="contract-scene">
    <header class="contract-head">
      <div class="contract-kicker">THE RESTAURANT · PERSONNEL OFFICE</div>
      <h1 class="contract-title">근 로 계 약 서</h1>
      <div class="contract-subtitle">EMPLOYMENT AGREEMENT · NO. 001</div>
    </header>
    <div class="contract-body">
      <div class="contract-clause"><b>제 1 조 · 계약 당사자</b><p>고용주: 식당 관리인<br>근로자: 아래 서명란에 기재한 본인</p></div>
      <div class="contract-clause"><b>제 2 조 · 담당 업무</b><p>주문 확인, 식재료 손질, 조리 및 손님 응대. 필요에 따라 온실과 외부 시설의 관리 업무를 수행합니다.</p></div>
      <div class="contract-clause"><b>제 3 조 · 근무 기간</b><p>첫 영업일부터 시작합니다. 근무 일정과 영업 종료 여부는 매일 전달되는 공지에 따릅니다.</p></div>
      <div class="contract-clause"><b>제 4 조 · 보수와 정산</b><p>완료한 주문과 영업 결과에 따라 보수가 정산됩니다. 상세 내역은 매일 마감 기록으로 확인합니다.</p></div>
      <div class="contract-clause"><b>제 5 조 · 업무 협조</b><p>배정된 셰프의 조언과 교육을 받을 수 있습니다. 조리 중에는 안내된 안전 절차를 준수합니다.</p></div>
      <div class="contract-clause"><b>제 6 조 · 특약 사항</b><p>식당 외부에서 발생하는 비정상적인 현상은 즉시 관리자에게 보고합니다. 본 계약은 서명 후 효력이 발생합니다.</p></div>
    </div>
    <div class="contract-sign">
      <label for="contractName">근로자 서명 · EMPLOYEE SIGNATURE</label>
      <input id="contractName" maxlength="12" autocomplete="name" value="${esc(state.nickname || '')}" placeholder="이름을 적고 서명하세요" />
      <p class="contract-note">서명하면 계약이 체결되고 셰프 선택 단계로 이동합니다. 이후 이름은 근무 기록과 인물 대화에 사용됩니다.</p>
    </div>
    <div class="contract-actions"><span class="contract-seal">PERSONNEL RECORD · CONFIDENTIAL</span><div style="display:flex;gap:9px"><button class="btn secondary" data-action="nav" data-scene="title">돌아가기</button><button class="btn" data-action="sign-contract">계약서에 서명하기</button></div></div>
  </section>`;
}

function chefSelectHTML() {
  const fallbackIndex = Math.max(0, CHEFS.findIndex(c => c.key === state.chefKey));
  const index = Math.max(0, Math.min(CHEFS.length - 1, Number(state.chefIntroIndex ?? fallbackIndex) || 0));
  state.chefIntroIndex = index;
  const current = CHEFS[index];
  const profile = CHEF_PROFILES[current.key] || {};
  return `<div class="eyebrow">CHOOSE YOUR PARTNER</div>
    <h1 class="page-title">함께할 셰프를 선택하세요</h1>
    <p class="page-subtitle">소개는 한 명씩 확인할 수 있습니다. 마음에 드는 셰프를 선택해 주세요.</p>
    <section class="chef-intro-single">
      <div class="chef-intro-visual"><img src="${assetUrl(current.art)}" alt="${esc(current.name)}"></div>
      <div class="chef-intro-copy">
        <div class="kicker">${current.element} / ${current.skill}</div>
        <h2>${esc(current.name)}</h2>
        <div class="chef-role">${esc(current.role)} · ${esc(current.focus)}</div>
        <p class="chef-intro-description">${esc(profile.intro || current.desc)}</p>
        <div class="chef-intro-specialty"><span>전문 분야</span><b>${esc(profile.specialty || current.focus)}</b></div>
        <div class="chef-intro-guidance"><span>TEACHING NOTE</span><p>${esc(profile.guidance || current.quote)}</p></div>
        <div class="chef-intro-stats">${Object.entries(current.stats).map(([label,value]) => `<span>${esc(label)} <b>${value}</b></span>`).join('')}</div>
        <div class="chef-intro-controls">
          <button class="btn secondary" data-action="chef-intro-prev" ${index===0?'disabled':''}>이전 셰프</button>
          <span>${String(index+1).padStart(2,'0')} / 04</span>
          <button class="btn secondary" data-action="chef-intro-next" ${index===CHEFS.length-1?'disabled':''}>다음 셰프</button>
        </div>
      </div>
    </section>
    <div class="chef-select-strip">${CHEFS.map((c,i) => `<button type="button" class="chef-select-tile ${i===index?'spotlight selected':'dimmed'} ${state.chefKey===c.key?'chosen':''}" data-action="chef-intro-select" data-index="${i}" aria-label="${esc(c.name)} 선택"><img src="${assetUrl(c.art)}" alt=""><span>${esc(c.name)}</span>${state.chefKey===c.key?'<i>선택됨</i>':''}</button>`).join('')}</div>
    <div class="panel panel-pad chef-start-name"><label class="kicker" for="nicknameInput">YOUR NAME / 요리사 이름</label><input class="input" id="nicknameInput" maxlength="12" value="${esc(state.nickname)}" placeholder="이름을 입력하세요" style="margin-top:8px;max-width:520px"></div>
    <div class="panel panel-pad chef-start-footer"><div><div class="kicker">SELECTED CHEF</div><strong>${esc(chef().name)}</strong><div class="small muted">${esc(CHEF_PROFILES[chef().key]?.specialty || chef().focus)}</div></div><div class="chef-start-actions"><button class="btn secondary" data-action="nav" data-scene="title">돌아가기</button><button class="btn" data-action="begin">이 셰프와 시작하기</button></div></div>`;
}

function hubHTML() {
  const c = chef();
  const order = state.orders.find(o => !o.completed);
  const remaining = state.orders.filter(o => !o.completed).length;
  const completed = state.orders.filter(o => o.completed).length;
  const locations = [
    ['orders','▤','주문 게시판','손님이 남긴 주문'],
    ['recipes','♧','레시피 책','조리법과 재료'],
    ['fishing','⌁','강가','물고기와 재료'],
    ['greenhouse','❀','온실','씨앗과 수확'],
    ['bar','♢','바','소문과 여흥'],
    ['merchant','▣','여행 상인','희귀 재료'],
    ['inventory','▦','보관함','식재료 확인'],
    ['archive','◎','인물 기록','만난 사람들']
  ];
  return `<section class="kitchen-game-scene">
    <div class="kitchen-scene-top"><div><span class="kicker">DAY ${String(state.day).padStart(2,'0')} · THE RESTAURANT</span><h1>오늘도 영업을 시작합니다.</h1><p>${state.weather} · 주문 ${remaining}건 남음 · ${completed}건 완료</p></div><div class="open-sign"><i></i><b>OPEN</b><small>오늘의 영업</small></div></div>
    <div class="kitchen-main-illustration"><div class="kitchen-window"><i></i><i></i><i></i></div><div class="kitchen-shelf shelf-one"></div><div class="kitchen-shelf shelf-two"></div><div class="kitchen-counter-front"></div><div class="kitchen-chef-art" data-action="chef-talk" role="button" tabindex="0" aria-label="${esc(c.name)}와 대화하기"><img src="${assetUrl(c.art)}" alt="${c.name}"/></div><div class="kitchen-dialogue"><div class="dialogue-name"><span>${c.element} CHEF</span><b>${esc(c.name)}</b></div><p>“${esc(state.hubChefDialogue || c.quote)}”</p><small>${esc(c.name)}가 앞치마를 정리하고 당신을 바라봅니다.</small><span class="talk-hint">셰프를 누르면 새로운 대사가 나옵니다 · TAP TO TALK</span></div></div>
    <div class="restaurant-location-title"><span>WHERE TO GO</span><i></i><small>식당 안팎을 둘러보세요</small></div>
    <nav class="restaurant-location-dock">${locations.map(([id,icon,title,desc])=>`<button class="location-door" data-action="nav" data-scene="${id}"><span class="location-icon">${icon}</span><b>${title}</b><small>${desc}</small></button>`).join('')}</nav>
    ${state.dayPhase === 'evening' && state.newsPending ? '<div class="hub-news-return"><span>저녁 신문을 덮지 않았습니다. 재료 준비를 마쳤다면 돌아가 다음 날을 시작하세요.</span><button class="btn small gold" data-action="hub-return-news">저녁 신문으로 돌아가기</button></div>' : ''}
  </section>
  <section class="service-ledger-row">
    <article class="order-ledger"><div class="ledger-stamp">TODAY'S ORDER</div>${order ? `<div class="ledger-customer"><span>다음 손님</span><b>${esc(order.customer)}</b><small>${esc(order.role)}</small></div><div class="ledger-menu"><span>주문 메뉴</span><strong>${esc(order.recipe)}</strong></div><div class="ledger-request"><span>필수 재료 · ${esc(order.required_ingredient)}</span><b>${money(order.reward + 45)}</b></div><div class="ledger-actions"><button class="btn gold" data-action="cook-order" data-id="${order.id}">바로 요리하기</button><button class="link-btn" data-action="nav" data-scene="orders">주문 자세히 보기 →</button></div>` : `<div class="ledger-empty">오늘의 예약 주문을 모두 마쳤습니다.</div>`}</article>
    <article class="shift-ledger"><div class="kicker">SHIFT RECORD</div><div class="shift-counts"><div><b>${completed}</b><span>완료 주문</span></div><div><b>${remaining}</b><span>남은 주문</span></div><div><b>${money(state.dayEarned)}</b><span>오늘 수입</span></div></div><div class="shift-rule"></div><p>모든 예약 주문을 마치면 하루를 정산할 수 있습니다. 정산 후에는 저녁 신문이 도착합니다.</p><button class="btn ${remaining ? 'secondary' : 'gold'}" data-action="settle" ${state.dayPhase !== 'morning' || remaining > 0 ? 'disabled' : ''}>${remaining ? `주문 ${remaining}건을 더 마치기` : '하루 마감 및 정산'}</button></article>
  </section>`;
}

function ordersHTML() {

  const orders = state.orders;
  return `${pageHead('RESERVATION BOARD', '오늘의 주문 목록', '손님이 예약한 메뉴와 필수 재료를 확인하세요. 주문한 메뉴는 조리 중 변경할 수 없습니다.', `<span class="badge">${orders.filter(o => !o.completed).length} OPEN</span>`)}<div class="order-layout"><section class="panel panel-pad"><div class="section-head"><h2 class="section-title">예약 게시판</h2><span class="section-meta">DAY ${state.day} · ${orders.length} ORDERS</span></div>${orders.map((o, i) => `<article class="order-item ${o.completed ? 'done' : ''} ${o.dangerous ? 'danger' : ''}"><div class="order-index">${String(i + 1).padStart(2, '0')}</div><div><div class="kicker">${o.completed ? 'COMPLETED' : o.dangerous ? 'SPECIAL GUEST' : 'RESERVATION'} · ${esc(o.role)}</div><div class="order-name">${esc(o.customer)}</div><div class="small muted" style="margin-top:5px">${esc(o.dialogue)}</div><div class="order-recipe">${esc(o.recipe)} <span class="muted">· ${o.dish_type}</span></div><div class="ingredient-chips"><span class="ingredient-chip">필수 재료: ${esc(o.required_ingredient)}</span><span class="ingredient-chip">난이도 ${o.difficulty}/5</span><span class="ingredient-chip">기본 보상 ${money(o.reward)}</span></div></div><div class="order-action">${o.completed ? '<span class="badge green">완료</span>' : `<button class="btn small" data-action="cook-order" data-id="${o.id}">요리하기</button>`}</div></article>`).join('')}</section><aside><div class="panel panel-pad"><div class="kicker">ORDER CHECKLIST</div><h3 class="section-title" style="margin:8px 0 16px">조리 전 확인</h3><div class="list-row"><span>필수 재료</span><strong>빠짐없이 준비</strong></div><div class="list-row"><span>레시피</span><strong>주문 메뉴 고정</strong></div><div class="list-row"><span>등급 보상</span><strong>S · A · B · C</strong></div><p class="small muted" style="line-height:1.8">재료가 부족하면 요리 시작 전에 낚시, 온실, 상인을 이용하세요. 주문을 시작한 뒤에는 재료가 소모됩니다.</p><button class="btn secondary" style="width:100%" data-action="nav" data-scene="inventory">재료 확인</button></div></aside></div>`;

}

function recipesHTML() {

  const list = RECIPES.filter(r => r.difficulty <= Math.min(5, 1 + Math.floor((state.day - 1) / 2)) || r.difficulty <= 2);
  const giftMode = Boolean(state.merchantGiftMode);
  const extra = giftMode ? '<button class="btn secondary" data-action="merchant-gift-cancel">대접 취소</button>' : '<span class="badge gold">RECIPE BOOK</span>';
  const subtitle = giftMode ? '상인에게 건넬 한 접시를 선택하세요. 요리가 완성되면 바로 상인에게 전달됩니다.' : '식당에서 익힌 요리법입니다. 재료를 모아 자유롭게 조리할 수 있습니다.';

  return `${pageHead('RECIPE BOOK', giftMode ? '상인에게 대접할 요리' : '레시피', subtitle, extra)}<div class="grid two">${RECIPES.map((r, i) => {
    const missing = missingIngredients(r);
    const locked = r.difficulty > Math.min(5, 1 + Math.floor((state.day - 1) / 2));
    return `<article class="recipe-card ${locked ? 'locked' : ''}"><div class="dish-img"><img src="${assetUrl(`dish_${r.art}.webp`)}" alt="${r.name}"/></div><div class="recipe-info"><div class="kicker">${r.dish_type} · 난이도 ${r.difficulty}</div><h3 class="recipe-name">${esc(r.name)}</h3><div class="small muted">${esc(r.desc)}</div><div class="ingredient-chips">${Object.entries(r.ingredients).map(([n, q]) => `<span class="ingredient-chip">${esc(n)} ×${q} · ${itemCount(n)}</span>`).join('')}</div><div class="recipe-foot"><span class="tiny ${missing.length ? 'wine' : 'muted'}">${locked ? '아직 익히지 않은 레시피' : missing.length ? `부족: ${missing.join(', ')}` : '재료 준비 완료'}</span><button class="btn small ${missing.length || locked ? 'secondary' : ''}" data-action="cook-free" data-index="${i}" ${missing.length || locked ? 'disabled' : ''}>${giftMode ? '상인 대접용 조리' : '조리 시작'}</button></div></div></article>`;
  }).join('')}</div>`;

}

function customerHTML() {

  const p = state.pendingCustomer;
  if (!p) return `${pageHead('SERVICE', '손님 응대', '손님에게 요리를 전달했습니다.')}<button class="btn" data-action="back-hub">주방으로</button>`;

  const danger = DANGERS[p.danger_type];

  if (p.dangerous && p.danger_type === 'joker') {
    return `${pageHead('SPECIAL CUSTOMER / THE JOKER', '두 장의 카드', '어느 쪽에 행운이 숨어 있을까요? 한 장만 선택할 수 있습니다.', '<span class="badge red">선택은 되돌릴 수 없습니다</span>')}
      <section class="joker-choice-wrap" aria-label="조커 카드 선택">
        <div class="joker-choice-art">
          <img src="${assetUrl('joker_choice_scene.png')}" alt="검정과 금색 장식의 카드 두 장, I번과 II번" />
          <button type="button" class="joker-choice-hit left" data-action="joker-card-pick" data-card="1" aria-label="첫 번째 카드 선택" title="I 카드 선택"></button>
          <button type="button" class="joker-choice-hit right" data-action="joker-card-pick" data-card="2" aria-label="두 번째 카드 선택" title="II 카드 선택"></button>
        </div>
        <p class="joker-choice-note">CARD I · CARD II — CHOOSE ONE</p>
      </section>
      <div class="panel panel-pad" style="max-width:760px;margin:0 auto 28px;text-align:center">
        <div class="kicker">SPECIAL REQUEST · ${esc(p.request || '요청 없음')}</div>
        <p class="small muted">${esc(p.recipe)} · ${esc(p.grade)} 등급 · 요청 ${p.requestOk ? '달성' : '미달성'}</p>
        <p class="tiny muted">선택한 카드의 운명은 공개 후 확정됩니다. 두 카드는 동일한 확률을 가집니다.</p>
      </div>`;
  }

  return `${pageHead(p.dangerous ? 'SPECIAL CUSTOMER' : 'TABLE SERVICE', p.dangerous ? `${esc(p.customer)}의 반응` : `${esc(p.customer)}에게 요리 전달`, `${esc(p.recipe)} · ${p.grade} 등급`)}<div class="panel panel-pad">${p.dangerous && danger ? `<div class="danger-hero">${danger.art ? `<img src="${assetUrl(danger.art)}" alt="${danger.name}"/>` : `<div style="font:700 100px var(--serif);text-align:center">🩰</div>`}<div><div class="kicker">DANGEROUS GUEST / ${danger.attack}</div><h2 class="page-title" style="font-size:29px;margin:9px 0">${esc(danger.name)}</h2><p class="small muted" style="line-height:1.8">${esc(p.dialogue)}<br/>A/S 등급을 받고 특별 요청까지 충족해야 안전하게 응대할 수 있습니다. B/C 등급 또는 요청 미달성은 즉시 사망으로 이어집니다.</p><span class="badge red">실패 시 즉시 사망</span></div></div>` : `<div class="kicker">CUSTOMER FEEDBACK</div><h2 class="page-title" style="margin:9px 0">“${p.grade === 'S' ? '기대 이상이에요. 다시 찾아오겠습니다.' : p.grade === 'A' ? '정말 만족스러운 식사였어요.' : '정성은 느껴졌어요. 다음에는 더 기대할게요.'}”</h2><p class="small muted">손님이 요리를 맛보고 감사 인사를 전했습니다.</p>`}<div class="rule"></div><div class="panel panel-pad" style="background:#f0e7d8;margin-bottom:16px"><div class="kicker">SPECIAL REQUEST · ${esc(p.request || '요청 없음')}</div><strong class="${p.requestOk ? 'money' : 'wine'}">${p.requestOk ? '요청 달성 · 평판 +2' : '요청 미달성 · 평판 -1'}</strong><p class="tiny muted" style="margin:5px 0 0">${esc(p.requestDetail || '')}</p></div><div class="grid three"><div><div class="kicker">REWARD</div><div class="settlement-total" style="font-size:25px">+${money(p.reward)}</div></div><div><div class="kicker">REPUTATION</div><div class="settlement-total" style="font-size:25px;color:${p.reputationDelta >= 0 ? 'var(--olive)' : 'var(--wine)'}">${p.reputationDelta > 0 ? '+' : ''}${p.reputationDelta}</div></div><div><div class="kicker">GRADE</div><div class="settlement-total" style="font-size:25px">${p.grade}</div></div></div>${p.dangerous ? `<div class="rule"></div><p class="small muted">위험한 손님은 평판과 요리 등급에 따라 추가 반응을 보일 수 있습니다.</p><button class="btn" data-action="danger-resolve">침착하게 응대하기</button>` : `<div style="display:flex;justify-content:flex-end;margin-top:20px"><button class="btn" data-action="back-hub">주방으로 돌아가기</button></div>`}</div>`;

}

function newspaperHTML() {

  const wx = state.weather;
  const headlines = { 맑음: ['식당가에 드는 맑은 볕', '좋은 날씨에 시장의 움직임이 활기를 띠고 있습니다. 상인들은 새 재료의 입고를 준비하고 있으며, 온실 작물도 안정적으로 자랄 전망입니다.'], 비: ['바다 안개가 짙어지는 하루', '비가 내리며 해안가의 시야가 짧아졌습니다. 낚시꾼들은 수면의 변화를 살피고 있고, 온실에는 충분한 수분이 공급되고 있습니다.'], 강풍: ['외곽 지역에 강한 바람', '황야에서 불어온 바람이 식당가까지 도달했습니다. 야외 활동에서는 주변을 살피고, 재료를 보관할 때 바람에 날리지 않도록 주의가 필요합니다.'], 화산재: ['화산 외곽의 재가 남쪽으로', '화산재가 바람을 타고 퍼지고 있습니다. 외곽 상인들은 화산 지역 물품을 우선 취급하고 있으며, 낚시 입질과 온실 성장 속도도 평소보다 둔해질 것으로 보입니다.'] };
  const pair = headlines[wx] || headlines.맑음;
  const article2 = state.day < 8 ? '식당에 새로 도착한 예약이 늘고 있습니다. 셰프들은 손님의 요청을 미리 확인하고, 재료의 상태를 살피며 영업을 준비하고 있습니다.' : '포탈 주변의 작은 균열이 다시 관측되었습니다. 공식 조사단은 원인을 밝히지 못했지만, 밤이 되면 균열의 빛이 더 선명해진다는 제보가 이어지고 있습니다.';
  const nextDayMissing = state.dayPhase === 'evening' && state.newsPending && state.day < 7
    ? nextDayMissingIngredients(state.day + 1)
    : [];
  const nextDayNotice = nextDayMissing.length ? `<section class="next-day-prep-notice" role="status">
    <div class="kicker">NEXT DAY · INGREDIENT CHECK</div>
    <h3>다음 날 주문 재료가 부족합니다</h3>
    <p>재료를 준비하면 이 신문으로 돌아와 날짜를 넘길 수 있습니다. 재료는 자동 지급되지 않습니다.</p>
    <div class="next-day-missing-list">${nextDayMissing.map(x => `<span><b>${esc(x.name)}</b> ${x.missing}개 부족 <small>(보유 ${x.have}/${x.amount})</small></span>`).join('')}</div>
    <div class="next-day-prep-actions">
      <button class="btn small gold" data-action="merchant-from-newspaper">상인에게 가기</button>
      <button class="btn small secondary" data-action="news-prepare">온실·낚시 준비하기</button>
    </div>
  </section>` : '';

  return `${pageHead('DAILY GAZETTE / DAY ' + state.day, '오늘의 신문', '날짜와 날씨, 식당과 바깥 세계의 공식 소식을 확인합니다.', `<span class="badge">${wx}</span>`)}${nextDayNotice}<article class="news-sheet"><div class="news-masthead">THE KITCHEN GAZETTE</div><div style="display:flex;justify-content:space-between;font-size:9px;color:var(--muted);letter-spacing:.14em;margin-top:9px"><span>ISSUE NO. ${String(state.day).padStart(3, '0')}</span><span>DAY ${state.day} · ${wx.toUpperCase()}</span><span>THE OUTER DISTRICT</span></div><div class="news-column"><div><div class="kicker">WEATHER & LOCAL REPORT</div><h2 class="news-headline">${pair[0]}</h2><p class="news-copy">${pair[1]}</p><div class="rule"></div><div class="kicker">RESTAURANT WATCH</div><h3 class="section-title" style="font-size:20px;margin:9px 0">식당가의 소식</h3><p class="news-copy">${article2}</p></div><aside><div class="kicker">TODAY’S WEATHER</div><div style="font:700 50px var(--serif);color:var(--gold);margin:12px 0">${(WEATHER.find(w => w.name === wx) || WEATHER[0]).icon}</div><strong>${wx}</strong><p class="small muted" style="line-height:1.8">${(WEATHER.find(w => w.name === wx) || WEATHER[0]).desc}</p><div class="rule"></div><div class="kicker">EDITOR’S NOTE</div><p class="news-copy">“정확한 소식은 기록에 남고, 중요한 이야기는 사람들 사이에 남는다.”</p><p class="tiny muted">— 편집부</p></aside></div><div class="rule"></div><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><span class="tiny muted">공식 소식은 날짜별로 기록됩니다.</span><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn secondary small" data-action="merchant-from-newspaper">마감 후 상인 들르기</button><button class="btn small" data-action="news-next-day">신문 덮고 다음 날로</button></div></div></article>`;

}

function inventoryHTML() {
  const entries = ITEMS.filter(i => itemCount(i.name) > 0);
  return `${pageHead('PANTRY / INVENTORY', '재료 보관함', '현재 보유 중인 재료와 수량입니다. 레시피에 필요한 양과 비교해 보세요.', `<span class="badge">${entries.length}종 보유</span>`)}<div class="grid three">${ITEMS.map(i => `<div class="inventory-card"><div class="ingredient-symbol">${i.category === 'fish' ? '魚' : i.category === 'herb' ? '葉' : i.category === 'grain' ? '穀' : i.category === 'regional' ? '◆' : '果'}</div><div><div class="inventory-name">${esc(i.name)}</div><div class="tiny muted">${esc(i.category)} · 기준가 ${i.price}G</div></div><div class="inventory-count">× ${itemCount(i.name)}</div></div>`).join('')}</div><div class="panel panel-pad" style="margin-top:18px"><div class="kicker">RECIPE SHORTAGE</div><h2 class="section-title" style="margin:8px 0 12px">기본 레시피 재료 점검</h2>${RECIPES.slice(0, 4).map(r => `<div class="list-row"><span>${esc(r.name)}</span><span class="small ${missingIngredients(r).length ? 'wine' : 'money'}">${missingIngredients(r).length ? `부족 · ${missingIngredients(r).join(', ')}` : '조리 가능'}</span></div>`).join('')}</div>`;
}

function settlementHTML() {
  const completed = state.orderRecords.filter(r => r.day === state.day);
  const isClosed = state.dayPhase === 'evening';
  return `${pageHead(isClosed ? 'DAILY SETTLEMENT / DAY ' + state.day : 'DAILY REPORT / DAY ' + state.day, isClosed ? '오늘의 정산' : '오늘의 영업 현황', isClosed ? '오늘의 영업 기록을 확인하고 다음 날을 준비하세요.' : '영업 중간 기록입니다. 실제 하루 마감은 주방에서 ‘하루 마감 및 정산’을 눌러야 처리됩니다.', `<span class="badge ${isClosed ? 'gold' : 'green'}">${isClosed ? 'DAY ' + state.day + ' CLOSE' : 'LIVE PREVIEW'}</span>`)}<div class="panel panel-pad"><div class="grid four"><div><div class="kicker">TODAY EARNED</div><div class="settlement-total">${state.dayEarned >= 0 ? '+' : ''}${money(state.dayEarned)}</div><div class="tiny muted">주문 보상 · 활동 수입</div></div><div><div class="kicker">TODAY SPENT</div><div class="settlement-total" style="color:var(--wine)">-${money(state.daySpent)}</div><div class="tiny muted">재료 구매 · 바 · 미니게임 지출</div></div><div><div class="kicker">REPUTATION CHANGE</div><div class="settlement-total" style="color:${state.repDelta >= 0 ? 'var(--olive)' : 'var(--wine)'}">${state.repDelta > 0 ? '+' : ''}${state.repDelta}</div><div class="tiny muted">현재 평판 ${state.reputation}/10</div></div><div><div class="kicker">COMPLETED ORDERS</div><div class="settlement-total">${completed.length}<span style="font:400 15px var(--sans);color:var(--muted)"> / ${state.orders.length}</span></div><div class="tiny muted">오늘 완료한 예약 주문</div></div></div><div class="rule"></div><div class="section-head"><h2 class="section-title">완료한 주문</h2><span class="section-meta">ORDER RECORD</span></div>${completed.length ? completed.map(o => `<div class="list-row"><div><strong>${esc(o.customer)}</strong><div class="tiny muted">${esc(o.recipe)}</div></div><div style="text-align:right"><strong>${o.grade}</strong><div class="tiny money">+${money(o.reward)}</div></div></div>`).join('') : '<div class="empty">오늘 완료한 주문이 없습니다.</div>'}<div class="rule"></div><div class="grid two"><div><div class="kicker">REMAINING ORDERS</div><p class="small muted">${state.orders.filter(o => !o.completed).map(o => o.customer + ' · ' + o.recipe).join('<br>') || '미완료 주문이 없습니다.'}</p></div><div><div class="kicker">NEXT DAY NOTE</div><p class="small muted">온실 작물은 계속 자랍니다. 다음 날의 주문 난이도와 날씨를 확인하세요.</p></div></div><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:20px">${isClosed ? '<button class="btn secondary" data-action="merchant-from-settlement">마감 후 상인 들르기</button>' : '<span></span>'}<button class="btn" data-action="settlement-continue">${isClosed ? '정산 확인 · 저녁 신문 펼치기' : '주방으로 돌아가기'}</button></div></div>`;
}

function archiveHTML() {
  const records = Object.keys(state.npcRecords || {});
  return `${pageHead('CHARACTER ARCHIVE', '인물 기록', '직접 만난 인물과 셰프에 관한 기록입니다.', `<span class="badge">${records.length + 4} ENTRIES</span>`)}<div class="grid four chef-card-grid">${CHEFS.map(c => `<article class="chef-card"><div class="chef-art"><img src="${assetUrl(c.art)}" alt="${c.name}"/></div><div class="chef-card-body"><div class="kicker">${c.element}</div><h3 class="chef-name">${c.name}</h3><div class="chef-role">${c.role}</div><p class="small muted" style="line-height:1.7">${c.desc}</p></div></article>`).join('')}</div><div class="divider-label">RESTAURANT VISITORS</div><div class="grid three">${CUSTOMERS.map(c => `<div class="panel panel-pad"><div class="kicker">${c[1]}</div><div class="section-title" style="margin:8px 0">${c[0]}</div><div class="small muted" style="line-height:1.7">${state.npcRecords[c[0]] ? c[2] : '아직 직접 만난 기록이 없습니다.'}</div><span class="badge ${state.npcRecords[c[0]] ? 'green' : ''}" style="margin-top:12px">${state.npcRecords[c[0]] ? '기록 해금' : '잠김'}</span></div>`).join('')}</div>`;
}

function portalHTML() {
  return `${pageHead('DAY 8+ / PORTAL STUDY', '포탈 조사', '식당 밖의 균열과 귀환 가능성을 조사합니다.', `<span class="badge ${state.day >= 4 ? 'red' : ''}">DAY ${state.day}</span>`)}<div class="panel panel-pad" style="max-width:900px;margin:auto"><div style="display:flex;gap:22px;align-items:center"><div style="font:700 80px var(--serif);color:var(--wine)">◉</div><div><div class="kicker">ANOMALY LOG</div><h2 class="page-title" style="font-size:28px;margin:8px 0">균열의 기록</h2><p class="small muted" style="line-height:1.8">${state.day < 4 ? '아직 뚜렷한 이상은 관측되지 않았습니다. 신문과 바에서 관련 소식을 확인하세요.' : '포탈 주변의 균열이 선명해지고 있습니다. 지금까지의 기록을 모아 귀환 경로를 찾아야 합니다.'}</p></div></div><div class="rule"></div><div class="list-row"><span>공식 기록 확인</span><span class="badge ${state.newsRead ? 'green' : ''}">${state.newsRead ? '확인 완료' : '미확인'}</span></div><div class="list-row"><span>바의 소문</span><span class="badge ${state.visited.bar ? 'green' : ''}">${state.visited.bar ? '확인 완료' : '미확인'}</span></div><div class="list-row"><span>셰프와의 관계</span><strong>${Object.keys(state.endings).filter(k => state.endings[k]).length} / 4</strong></div><button class="btn" style="margin-top:18px" data-action="portal-clue" ${state.day < 4 || state.visited.portal ? 'disabled' : ''}>${state.day < 4 ? 'DAY 4부터 조사 가능' : state.visited.portal ? '오늘 조사 완료' : '균열 조사하기'}</button></div>`;
}

function endingHTML() {
  const available = state.day >= 7 || state.reputation >= 8;
  return `${pageHead('FINAL RECORD / DAY 7', '결말 기록', '식당에서 보낸 시간과 선택한 셰프와의 관계가 결말에 반영됩니다.', `<span class="badge ${available ? 'gold' : ''}">${available ? 'ENDING AVAILABLE' : 'LOCKED'}</span>`)}<div class="grid two">${CHEFS.map(c => `<div class="panel panel-pad"><div class="kicker">${c.element} ENDING</div><h2 class="section-title" style="margin:8px 0">${c.name}과 함께한 기록</h2><p class="small muted" style="line-height:1.8">${available ? `${c.name}와 함께 쌓아 온 시간이 하나의 답을 만듭니다.` : '아직 결말을 확인할 시기가 아닙니다. DAY 7까지 식당을 운영하세요.'}</p><span class="badge ${state.chefKey === c.key ? 'gold' : ''}">${state.chefKey === c.key ? '선택한 셰프' : '기록 잠금'}</span></div>`).join('')}</div><div class="panel panel-pad" style="margin-top:16px"><div class="kicker">RETURN / SECRET RECORD</div><h2 class="section-title" style="margin:8px 0">귀환과 숨겨진 기록</h2><p class="small muted">평판, 인물 기록, 포탈 조사 결과를 확인한 뒤 마지막 날에 결말을 선택할 수 있습니다.</p><button class="btn" data-action="show-ending" ${available ? '' : 'disabled'}>마지막 기록 열기</button></div>`;
}

function flowerAttackHTML() {
  return `<section class="flower-attack-scene" role="alert" aria-live="assertive">
    <img class="flower-attack-art" src="assets/images/image-21.webp" alt="꽃 위험한 손님이 거대한 입을 벌려 공격하는 순간" draggable="false"/>
    <div class="flower-attack-flash"></div>
    <div class="flower-attack-copy">
      <div class="flower-attack-kicker">DANGEROUS GUEST / FATAL REACTION</div>
      <h1 class="flower-attack-title">꽃이 입을 벌립니다.</h1>
      <p class="flower-attack-line">잘못 내놓은 요리를 삼키듯, 붉은 꽃잎이 눈앞을 뒤덮습니다.</p>
      <div class="flower-attack-progress"><i></i></div>
    </div>
  </section>`;
}

function updateFlowerAttack() {
  if (state.scene !== 'flowerAttack') return;
  const until = Number(state.flowerAttackUntil || 0);
  if (!until || Date.now() >= until) {
    state.flowerAttackUntil = 0;
    state.scene = 'gameover';
    saveGame();
    render();
  }
}

function ballerinaAttackHTML() {
  return `<section class="ballerina-attack-scene" role="alert" aria-live="assertive">
    <div class="ballerina-attack-frame" aria-hidden="true">
      <img src="assets/images/image-22.webp" alt="발레리나의 첫 번째 날아차기 공격" />
      <img src="assets/images/image-23.webp" alt="토슈즈 끝으로 내리찍는 두 번째 공격" />
    </div>
    <div class="flower-attack-copy">
      <div class="flower-attack-kicker">DANGEROUS GUEST / BALLERINA</div>
      <h2 class="flower-attack-title">마지막 앙코르</h2>
      <p class="flower-attack-line">날아든 토슈즈의 끝이 무대를 꿰뚫고, 그대로 짓밟습니다.</p>
      <div class="flower-attack-progress"><i></i></div>
    </div>
  </section>`;
}

function updateBallerinaAttack() {
  if (state.scene !== 'ballerinaAttack') return;
  const until = Number(state.ballerinaAttackUntil || 0);
  if (!until || Date.now() >= until) {
    state.ballerinaAttackUntil = 0;
    state.scene = 'gameover';
    saveGame();
    render();
  }
}

function jokerAttackHTML() {
  const elapsed = Math.max(0, Date.now() - Number(state.jokerAttackStartedAt || Date.now()));
  const secondFrame = elapsed >= 1800;
  return `<section class="joker-attack-scene" role="alert" aria-live="assertive">
    <div class="joker-attack-stage" aria-hidden="true">
      <img class="joker-frame-one" style="animation:none;opacity:${secondFrame ? 0 : 1}" src="assets/images/image-24.png" alt="조커의 실에 매달린 주인공"/>
      <img class="joker-frame-two" style="animation:none;opacity:${secondFrame ? 1 : 0}" src="assets/images/image-25.png" alt="조커의 실에 매달린 주인공이 산산이 터지는 장면"/>
      <div class="joker-attack-vignette"></div>
    </div>
  </section>`;
}

function updateJokerAttack() {
  if (state.scene !== 'jokerAttack') return;
  const started = Number(state.jokerAttackStartedAt || 0);
  const until = Number(state.jokerAttackUntil || 0);
  if (started && Date.now() - started >= 1800) {
    const stage = document.querySelector('.joker-attack-stage');
    if (stage && !stage.dataset.secondFrame) {
      stage.dataset.secondFrame = '1';
      const frames = stage.querySelectorAll('img');
      if (frames[0]) frames[0].style.opacity = '0';
      if (frames[1]) frames[1].style.opacity = '1';
    }
  }
  if (!until || Date.now() >= until) {
    state.jokerAttackUntil = 0;
    state.jokerAttackStartedAt = 0;
    state.scene = 'gameover';
    saveGame();
    render();
  }
}

function gameoverHTML() {

  const danger = DANGERS[state.deathCustomerKey];

  const isDangerDeath = state.deathReason || state.deathCustomerName;

  const visual = danger?.art ? `<img class="death-portrait" src="${assetUrl(danger.art)}" alt="${esc(state.deathCustomerName || danger.name)}"/>` : `<div class="death-symbol">✦</div>`;

  return `${pageHead('FINAL SERVICE / GAME OVER', isDangerDeath ? '위험한 손님 접대 실패' : '영업을 계속할 수 없습니다', isDangerDeath ? '잘못된 접대는 돌이킬 수 없는 결과로 이어졌습니다.' : '이번 영업이 종료되었습니다.', `<span class="badge red">GAME OVER</span>`)}
 <section class="death-screen panel panel-pad"><div class="death-visual">${visual}</div><div class="death-copy"><div class="kicker">DANGEROUS GUEST / FATAL SERVICE</div><h2 class="page-title" style="margin:10px 0">${esc(state.deathCustomerName || danger?.name || '식당의 마지막 손님')}</h2><p class="death-line">${esc(danger?.bad || '손님의 반응이 차갑게 가라앉았습니다.')}</p><p class="small muted">${esc(state.deathReason || '위험한 손님 응대에 실패했습니다.')}</p><div class="death-result-row"><span>조리 등급</span><strong>${esc(state.deathGrade || state.lastGrade || '-')}</strong><span>남은 체력</span><strong>0 / ${Number(state.maxHP || 100)}</strong></div><p class="tiny muted" style="margin-top:15px">위험한 손님은 A/S 등급과 특별 요청 달성을 모두 요구합니다. B/C 등급 또는 요청 미달성 시 즉시 사망합니다.</p></div><div class="death-actions"><button class="btn gold" data-action="new-game">새 게임 시작</button></div></section>`;

}

function tutorialHTML() {
  const t = state.tutorial;
  if (!t) return '';
  const d = TUTORIALS[t.scene];
  if (!d) return '';
  const [title, body] = d.steps[t.index];
  return `<div class="tutorial-overlay"><section class="tutorial-card"><div class="tutorial-mark">FIELD TUTORIAL / ${t.index + 1} OF ${d.steps.length}</div><h2 class="tutorial-title">${esc(title)}</h2><p class="tutorial-body">${esc(body)}</p><div class="bar" style="margin-top:18px"><i style="width:${(t.index + 1) / d.steps.length * 100}%"></i></div><div class="tutorial-actions"><button class="link-btn" data-action="tutorial-skip">건너뛰기</button><div style="display:flex;gap:8px"><span class="tiny muted" style="align-self:center">${t.index + 1} / ${d.steps.length}</span><button class="btn" data-action="tutorial-next">${t.index === d.steps.length - 1 ? '확인' : '다음'}</button></div></div></section></div>`;
}

function render() {
  shellRender();
  $$('#main img').forEach(img => {
    img.addEventListener('error', () => {
      img.classList.add('asset-missing');
      img.alt = img.alt || '일러스트 준비 중';
      img.removeAttribute('src');
    }, { once: true });
  });
}



/* ===== 07-progression.js ===== */
'use strict';

function talkToChef() {
  if (state.scene === 'gameover' || state.playerHP <= 0) return;
  const c = chef();
  const key = c.key;
  const lines = CHEF_KITCHEN_TALKS[key] || [c.quote];
  if (!state.chefTalkIndex || typeof state.chefTalkIndex !== 'object') state.chefTalkIndex = {};
  state.chefTouchCounts = state.chefTouchCounts || { fire: 0, water: 0, blade: 0, nature: 0 };
  state.chefTouchDeathAts = state.chefTouchDeathAts || {};
  state.chefTouchWarnedByChef = state.chefTouchWarnedByChef || {};
  state.chefTouchCounts[key] = Math.max(0, Number(state.chefTouchCounts[key]) || 0) + 1;
  state.chefTouchCount = Object.values(state.chefTouchCounts).reduce((a, n) => a + (Number(n) || 0), 0);

  if (!Number.isFinite(Number(state.chefTouchDeathAts[key]))) state.chefTouchDeathAts[key] = 10 + Math.floor(Math.random() * 11);
  const deathAt = clamp(Number(state.chefTouchDeathAts[key]), 10, 20);
  const warningAt = Math.max(1, deathAt - 2);
  const count = state.chefTouchCounts[key];

  if (count >= deathAt) {
    const deathLines = {
      fire: '아르잔: 공연은 여기까지다. 더는 내 인내심을 시험하지 마.',
      water: '마엘: 경고를 드렸습니다. 이제 이곳의 물결은 당신을 받아들이지 않겠군요.',
      blade: '아스텔: 마지막 경고를 무시했군요. 판결은 끝났습니다.',
      nature: '베르단: 뿌리까지 상하게 만들었군. 이제 더는 자라날 기회가 없어.'
    };
    state.deathCustomerKey = null;
    state.deathCustomerName = c.name;
    state.deathGrade = '-';
    state.deathReason = `${c.name}의 인내심이 바닥났습니다. 주방에서 셰프를 지나치게 건드린 대가입니다.`;
    state.hubChefDialogue = deathLines[key] || `${c.name}: 이제 그만하라고 했을 텐데.`;
    state.playerHP = 0;
    state.scene = 'gameover';
    saveGame();
    render();
    return;
  }

  if (!state.chefTouchWarnedByChef[key] && count >= warningAt) {
    const warningLines = {
      fire: '아르잔: 앙코르는 없어. 다음에는 정말 마지막이야.',
      water: '마엘: 샬롬은 평온을 뜻합니다. 더는 제 평온을 깨뜨리지 말아 주세요.',
      blade: '아스텔: 경고합니다. 다음 접촉은 용납하지 않겠습니다.',
      nature: '베르단: 어린 가지도 계속 꺾으면 말라 죽어. 이제 손대지 마.'
    };
    state.chefTouchWarnedByChef[key] = true;
    state.chefTouchWarned = true;
    state.hubChefDialogue = warningLines[key] || `${c.name}: 더는 장난치지 마.`;
    toast('셰프의 표정이 싸늘하게 굳었다. 더 건드리지 않는 편이 좋겠다.');
  } else {
    const index = Math.max(0, Number(state.chefTalkIndex[key]) || 0);
    state.hubChefDialogue = lines[index % lines.length];
    state.chefTalkIndex[key] = index + 1;
  }

  saveGame();
  render();
}

/**
 * 진행 관리: 시작, 튜토리얼, 하루 마감, 다음 날, 엔딩.
 * 일반 스크립트로 순서대로 로드되므로 file:// 환경에서도 실행할 수 있습니다.
 */

function currentWeather(day) {
  const targetDay = clamp(Math.floor(Number(day) || 1), 1, WEATHER_SEASON_LENGTH);
  if (!isValidWeatherSchedule(state.weatherSchedule)) {
    state.weatherSchedule = generateWeatherSchedule(state.weatherSeed || 1);
  }
  return state.weatherSchedule[targetDay - 1];
}

function startNewGame() {
  state = freshState();
  state.scene = 'contract';
  state.weather = currentWeather(1);
  saveGame();
  render();
}

function signEmploymentContract() {
  const input = $('#contractName');
  const name = String(input?.value || '').trim().slice(0, 12);
  if (!name) { toast('근로자 이름을 적고 서명해 주세요.'); input?.focus(); return; }
  state.nickname = name;
  state.contractSigned = true;
  state.contractSignedAt = Date.now();
  state.scene = 'chefSelect';
  saveGame();
  render();
}

function beginRun() {
  const input = $('#nicknameInput');
  if (input && typeof input.value === 'string' && input.value.trim()) state.nickname = input.value.trim().slice(0, 12);
  state.scene = 'hub';
  state.day = 1;
  state.weather = currentWeather(1);
  makeOrders();
  state.lastMessage = `${chef().name}와 함께 첫날을 시작합니다.`;
  // DAY 1 진입은 저장된 tutorialSeen 값과 무관하게 첫날 안내를 반드시 표시합니다.
  // 새 게임에서 이전 세이브의 안내 완료 플래그가 섞이는 경우도 방지합니다.
  if (!state.tutorialSeen?.hub) {
    state.tutorialSeen = { ...(state.tutorialSeen || {}), hub: false };
    state.tutorial = { scene: 'hub', index: 0 };
  }
  saveGame();
  render();
}

function enterScene(scene, forceTutorial = false) {

  if (scene === 'cooking' && !state.cooking && state.activeOrder === null) state.selectedRecipe = 0;

  state.scene = scene;

  state.tutorial = null;

  if ((forceTutorial || !state.tutorialSeen[scene]) && TUTORIALS[scene]) state.tutorial = { scene, index: 0 };

  saveGame();
  render();

}

function leaveTutorial() {
  if (state.tutorial) {
    state.tutorialSeen[state.tutorial.scene] = true;
    state.tutorial = null;
    saveGame();
    render();
  }
}

function nextTutorial() {
  if (!state.tutorial) return;
  const data = TUTORIALS[state.tutorial.scene];
  if (state.tutorial.index < data.steps.length - 1) {
    state.tutorial.index++;
    render();
  } else leaveTutorial();
}

function finalizeEnding() {
  const c = chef();
  state.endings[c.key] = true;
  state.scene = 'ending';
  state.lastMessage = `${c.name}의 기록을 남겼습니다.`;
  saveGame();
  render();
  toast('결말 기록을 저장했습니다.');
}

function portalClue() {
  if (state.day < 4) {
    toast('포탈 조사는 DAY 4부터 시작할 수 있습니다.');
    return;
  }
  if (state.visited.portal) {
    toast('오늘 조사할 수 있는 균열 기록은 모두 확인했습니다.');
    return;
  }
  state.portalClues++;
  state.visited.portal = true;
  state.lastMessage = '균열의 방향이 조금 더 선명해졌습니다.';
  saveGame();
  render();
  toast(state.lastMessage);
}

function settleDay() {
  if (state.dayPhase !== 'morning') {
    toast('이미 하루 정산을 마쳤습니다.');
    return;
  }
  const done = state.orders.filter(o => o.completed).length;
  if (done < state.orders.length) {
    toast(`오늘의 주문을 모두 완료해야 마감할 수 있습니다 · ${done}/${state.orders.length}`);
    return;
  }
  if (state.pendingCustomer || state.dangerEvent || state.scene === 'customer') {
    toast('마지막 손님 응대를 먼저 마쳐 주세요.');
    return;
  }
  const bonus = 10 + Math.min(20, state.cookedTotal);
  state.gold += bonus;
  state.dayEarned += bonus;
  state.dayPhase = 'evening';
  state.scene = 'settlement';
  state.tutorial = null;
  state.merchantOpen = false;
  saveGame();
  render();
  if (!state.tutorialSeen.settlement) {
    state.tutorial = { scene: 'settlement', index: 0 };
    render();
  }
}

function continueSettlement() {
  if (state.dayPhase !== 'evening') return;
  state.tutorialSeen.settlement = true;
  state.tutorial = null;
  state.newsPending = true;
  state.scene = 'newspaper';
  state.newsRead = false;
  saveGame();
  render();
}

function nextDayRequiredRecipes(day) {
  const maxDiff = Math.min(5, day);
  const choices = RECIPES.map((r, i) => ({ r, i })).filter(x => x.r.difficulty <= maxDiff);
  let selected = [];
  if (day <= 7) {
    selected = [choices[Math.min(choices.length - 1, Math.max(0, day - 1))]].filter(Boolean);
  } else {
    const shuffled = [...choices].sort((a, b) => ((a.i * 31 + day * 17) % 97) - ((b.i * 31 + day * 17) % 97));
    selected = shuffled.slice(0, 2);
  }
  const list = selected.map(x => x.r);
  if (day >= 3 && day <= 7 && !state.managerInspectionDone && state.managerInspectionDay === day) {
    const inspection = choices[Math.min(choices.length - 1, (day + 1) % choices.length)];
    if (inspection) list.push(inspection.r);
  }
  return list;
}

function nextDayMissingIngredients(day) {
  const required = new Map();
  for (const recipe of nextDayRequiredRecipes(day)) {
    for (const [name, amount] of Object.entries(recipe.ingredients)) {
      required.set(name, (required.get(name) || 0) + amount);
    }
  }
  return [...required.entries()]
    .map(([name, amount]) => ({ name, amount, have: itemCount(name), missing: Math.max(0, amount - itemCount(name)) }))
    .filter(x => x.missing > 0);
}

function nextDay() {
  // 구버전 저장 기록에서 신문은 열렸지만 dayPhase가 아침으로 남은 경우를 복구합니다.
  // 저녁 신문이 대기 중이고 오늘 주문이 모두 완료된 상황에서만 evening으로 보정합니다.
  if (state.dayPhase !== 'evening' && state.scene === 'newspaper' && state.newsPending
      && Array.isArray(state.orders) && state.orders.every(o => o && o.completed === true)) {
    state.dayPhase = 'evening';
  }
  if (state.dayPhase !== 'evening') {
    toast('하루 정산을 마친 뒤 다음 날을 시작할 수 있습니다.');
    return;
  }
  if (state.orders.some(o => !o.completed)) {
    toast('미완료 주문이 남아 있습니다.');
    return;
  }
  if (state.day >= 7) {
    state.scene = 'ending';
    saveGame();
    render();
    return;
  }
  const nextDayNumber = state.day + 1;
  const missingForNextDay = nextDayMissingIngredients(nextDayNumber);
  if (missingForNextDay.length) {
    const detail = missingForNextDay.map(x => `${x.name} ${x.missing}개 부족 (보유 ${x.have}/${x.amount})`).join(' · ');
    // 신문 화면을 유지해야 상인/온실/낚시에서 재료를 구한 뒤 같은 버튼으로 재시도할 수 있습니다.
    state.scene = 'newspaper';
    state.newsPending = true;
    saveGame();
    render();
    toast(`다음 날로 넘어가기 전에 재료를 준비해 주세요: ${detail}`);
    return;
  }
  const closingWeather = state.weather;
  state.day++;
  if (state.day > 7 && !state.managerInspectionDone) {
    state.managerInspectionDone = true;
    state.managerInspectionDay = null;
  }
  state.dayPhase = 'morning';
  state.merchantOpen = true;
  state.weather = currentWeather(state.day);
  state.dayEarned = 0;
  state.daySpent = 0;
  state.repDelta = 0;
  state.orderRecords = [];
  state.todayCaught = [];
  state.barBuffUsed = false;
  state.barBuffs = [];
  state.visited = {};
  state.newsRead = false;
  state.newsPending = false;
  for (const p of state.plots) {
    if (p) {
      p.elapsed = closingWeather === '화산재' ? Math.min(p.growTime, p.elapsed + p.growTime * .5) : p.growTime;
    }
  }
  makeOrders();
  state.scene = 'hub';
  state.tutorial = null;
  state.merchantOpen = true;
  saveGame();
  render();
  toast(`DAY ${state.day} 시작 · ${state.weather}`);
}

function backHub() {

  if (state.pendingCustomer?.dangerous && state.playerHP > 0) {
    toast('위험한 손님의 응대를 먼저 마쳐야 합니다.');
    return;
  }

  state.pendingCustomer = null;
  state.dangerEvent = null;
  state.activeOrder = null;
  state.cooking = null;
  state.scene = state.playerHP <= 0 ? 'gameover' : 'hub';
  saveGame();
  render();

}



/* ===== 08-actions.js ===== */
'use strict';

/**
 * 사용자 명령 라우터: 버튼 액션과 상태 변경.
 * 일반 스크립트로 순서대로 로드되므로 file:// 환경에서도 실행할 수 있습니다.
 */

function mainAction(action, el) {

  if (state.scene === 'flowerAttack' || state.scene === 'ballerinaAttack') return;
  if (state.playerHP <= 0 && !['new-game', 'reset'].includes(action)) {
    if (!['gameover', 'flowerAttack', 'ballerinaAttack'].includes(state.scene)) { state.scene = 'gameover'; saveGame(); render(); }
    return;
  }

  switch (action) {
    case 'new-game': startNewGame(); break;
    case 'sign-contract': signEmploymentContract(); break;
    case 'continue': if (loadGame()) {
      render();
      startLoop();
      toast('저장된 기록을 불러왔습니다.');
    } break;
    case 'select-chef': state.chefKey = el.dataset.key; state.chefIntroIndex = Math.max(0, CHEFS.findIndex(c => c.key === state.chefKey)); render(); saveGame(); break;
    case 'chef-intro-select': { const i = Number(el.dataset.index); if (CHEFS[i]) { state.chefIntroIndex = i; state.chefKey = CHEFS[i].key; saveGame(); render(); } break; }
    case 'chef-intro-prev': state.chefIntroIndex = Math.max(0, Number(state.chefIntroIndex || 0) - 1); state.chefKey = CHEFS[state.chefIntroIndex].key; saveGame(); render(); break;
    case 'chef-intro-next': state.chefIntroIndex = Math.min(CHEFS.length - 1, Number(state.chefIntroIndex || 0) + 1); state.chefKey = CHEFS[state.chefIntroIndex].key; saveGame(); render(); break;
    case 'chef-talk': talkToChef(); break;
    case 'begin': beginRun(); break;
    case 'nav': if (el.dataset.scene === 'merchant' && state.dayPhase !== 'evening') { toast('상인은 하루 마감 후에 찾아옵니다.'); break; } if (slotSpinLock) { toast('릴이 모두 멈출 때까지 기다려 주세요.'); break; } if (el.dataset.scene === 'newspaper' && (!state.newsPending || state.dayPhase !== 'evening')) { toast('신문은 하루 마감 후 저녁에 도착합니다.'); break; } if (state.pendingCustomer?.dangerous && state.scene === 'customer') {
      toast('위험한 손님의 응대를 먼저 마쳐야 합니다.');
      break;
    } if (state.scene === 'gameover') {
      toast('영업 종료 상태에서는 새 게임만 시작할 수 있습니다.');
      break;
    } if (el.dataset.scene === 'settlement') {
      state.scene = 'settlement';
      state.tutorial = null;
      render();
    } else enterScene(el.dataset.scene); break;
    case 'save': saveGame(); toast('현재 진행 상황을 저장했습니다.'); break;
    case 'reset': if (confirm('저장된 게임을 삭제하고 처음부터 시작할까요?')) {
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch { }
      state = freshState();
      render();
    } break;
    case 'tutorial-next': nextTutorial(); break;
    case 'tutorial-skip': leaveTutorial(); break;
    case 'cook-order': {
      const o = state.orders.find(x => x.id === el.dataset.id);
      if (o) startCooking(o.recipeIndex, o.id);
      break;
    }
    case 'cook-free': startCooking(Number(el.dataset.index), null); break;
    case 'prep-hit': /* 손질은 작업 영역 pointerdown에서만 판정 */ break;
    case 'clean-hit': break;
    case 'finish-special': finishSpecial(); break;
    case 'serve': serveCooking(); break;
    case 'back-hub': backHub(); break;
    case 'danger-resolve': resolveDanger(); break;
    case 'joker-card-pick': chooseJokerCard(el); break;
    case 'fishing-init': initFishing(); break;
    case 'fishing-cast': castFishing(); break;
    case 'fishing-reel': fishingReel(); break;
    case 'fishing-reset': resetFishing(); break;
    case 'buy-seed': buySeed(el.dataset.crop); break;
    case 'plant': plant(Number(el.dataset.index), el.dataset.crop); break;
    case 'select-seed': selectGreenhouseSeed(el.dataset.crop); break;
    case 'plant-selected': plantSelected(Number(el.dataset.index)); break;
    case 'harvest': harvest(Number(el.dataset.index)); break;
    case 'buy-item': buyItem(el.dataset.item); break;
    case 'merchant-gift-start': if (state.dayPhase !== 'evening') { toast('상인은 하루 마감 후에만 요리를 받습니다.'); break; } state.merchantGiftMode = true; state.scene = 'recipes'; state.tutorial = null; saveGame(); render(); toast('상인에게 대접할 요리를 선택하세요.'); break;
    case 'merchant-gift-item': giveMerchantStoredDish(Number(el.dataset.dishIndex)); break;
    case 'merchant-gift-cancel': state.merchantGiftMode = false; state.scene = 'merchant'; state.tutorial = null; saveGame(); render(); break;
    case 'merchant-from-settlement': if (state.dayPhase !== 'evening') { toast('상인은 하루 마감 후에 찾아옵니다.'); break; } state.scene = 'merchant'; state.tutorial = null; saveGame(); render(); break;
    case 'merchant-from-newspaper': state.scene = 'merchant'; state.tutorial = null; saveGame(); render(); break;
    case 'news-prepare': if (state.dayPhase === 'evening' && state.newsPending) { state.scene = 'hub'; state.tutorial = null; saveGame(); render(); } break;
    case 'hub-return-news': if (state.dayPhase === 'evening' && state.newsPending) { state.scene = 'newspaper'; state.tutorial = null; saveGame(); render(); } break;
    case 'merchant-return-settlement': state.scene = 'settlement'; state.tutorial = null; saveGame(); render(); break;
    case 'merchant-return-news': state.scene = 'newspaper'; state.tutorial = null; saveGame(); render(); break;
    case 'bar-buff': barBuff(); break;
    case 'bj-start': bjStart(); break;
    case 'bj-hit': bjHit(); break;
    case 'bj-double': bjDoubleDown(); break;
    case 'bj-stand': bjStand(); break;
    case 'holdem-start': holdemStart(); break;
    case 'holdem-next': holdemNext(); break;
    case 'holdem-raise': holdemRaise(); break;
    case 'holdem-fold': holdemFold(); break;
    case 'slot-spin': slotSpin(); break;
    case 'news-read': state.newsRead = true; saveGame(); toast('오늘의 신문을 읽었습니다.'); break;
    case 'news-next-day': if (state.scene === 'newspaper' && state.newsPending) { state.newsRead = true; saveGame(); nextDay(); } break;
    case 'settle': settleDay(); break;
    case 'settlement-continue': continueSettlement(); break;
    case 'next-day': nextDay(); break;
    case 'portal-clue': portalClue(); break;
    case 'show-ending': finalizeEnding(); break;
  }

}



/* ===== 09-events.js ===== */
'use strict';

/**
 * 입력 이벤트: 마우스, 터치/포인터, 키보드.
 * 일반 스크립트로 순서대로 로드되므로 file:// 환경에서도 실행할 수 있습니다.
 */

document.addEventListener('input', e => {
  const control = e.target.closest('[data-bet-kind]');
  if (!control) return;
  const kind = control.dataset.betKind;
  const value = Math.max(5, Math.floor(Number(control.value) || 5));
  const stateKey = ({ bj: 'bjBetDraft', holdem: 'holdemBetDraft', holdemRaise: 'holdemRaiseDraft', slot: 'slotBetDraft' })[kind];
  if (stateKey) state[stateKey] = value;
  const output = document.querySelector(`[data-bet-output="${kind}"]`);
  if (output) output.textContent = `${value}G`;
  if (kind === 'slot') {
    const pull = document.querySelector('.slot-pull-btn');
    if (pull && !slotSpinLock) pull.textContent = `레버 당기기 · ${value}G`;
    document.querySelectorAll('.slot-machine-bottom span').forEach((node, i) => {
      if (i === 0) node.textContent = `INSERT ${value} G`;
      if (i === 2) node.textContent = `${value} G / PLAY`;
    });
  }
});

document.addEventListener('change', e => {
  if (e.target.closest('[data-bet-kind]')) saveGame();
});

document.addEventListener('click', e => {

  const chip = e.target.closest('[data-bet-chip]');
  if (chip) {
    const kind = chip.dataset.betChip;
    const key = ({ bj: 'bjBetDraft', holdem: 'holdemBetDraft', holdemRaise: 'holdemRaiseDraft', slot: 'slotBetDraft' })[kind];
    if (!key) return;
    const current = Math.max(5, Math.floor(Number(state[key]) || 5));
    const max = Math.max(5, Math.floor(Number(state.gold) || 0));
    const add = chip.dataset.chipValue === 'all' ? max : Math.max(5, Number(chip.dataset.chipValue) || 5);
    state[key] = chip.dataset.chipValue === 'all' ? max : Math.min(max, current + add);
    const slider = document.getElementById(`${kind}-bet-range`);
    if (slider) slider.value = String(state[key]);
    const output = document.querySelector(`[data-bet-output="${kind}"]`);
    if (output) output.textContent = `${state[key]}G`;
    if (kind === 'slot') {
      const pull = document.querySelector('.slot-pull-btn');
      if (pull && !slotSpinLock) pull.textContent = `레버 당기기 · ${state[key]}G`;
      document.querySelectorAll('.slot-machine-bottom span').forEach((node, i) => {
        if (i === 0) node.textContent = `INSERT ${state[key]} G`;
        if (i === 2) node.textContent = `${state[key]} G / PLAY`;
      });
    }
    saveGame();
    return;
  }

  const clean = e.target.closest('[data-action="clean-hit"]');
  const cleanZone = e.target.closest('#clean-zone');
  if (clean || cleanZone) {
    const z = $('#clean-zone');
    if (z) cleanHit(e);
    return;
  }

  const el = e.target.closest('[data-action]');
  if (!el) return;

  if (el.dataset.action === 'nav' && state.tutorial) {
    toast('먼저 튜토리얼을 마치거나 건너뛰세요.');
    return;
  }

  mainAction(el.dataset.action, el);

});

document.addEventListener('pointerdown', e => {

  const prepZone = e.target.closest('[data-prep-zone]');
  if (prepZone && state.scene === 'cooking' && state.cooking?.step === 'prep') {
    e.preventDefault();
    e.stopPropagation();
    prepHit();
    return;
  }

  const heat = e.target.closest('[data-heat-zone]');
  if (heat && state.scene === 'cooking') {
    e.preventDefault();
    heatTap();
    return;
  }

  const pot = e.target.closest('#pot-zone');
  if (pot) {
    startStir(e, pot);
  }

});

document.addEventListener('pointermove', e => {
  if (potDragging) moveStir(e);
});

document.addEventListener('pointerup', endStir);

document.addEventListener('pointercancel', endStir);

document.addEventListener('keydown', e => {

  const chefTalkTarget = e.target.closest?.('[data-action="chef-talk"]');
  if (chefTalkTarget && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    talkToChef();
    return;
  }

  if (state.tutorial) {
    if (e.key === 'Escape') {
      leaveTutorial();
    } else if (e.key === 'Enter') {
      nextTutorial();
    }
    return;
  }

  if (state.scene === 'fishing' && state.fishing?.phase === 'bite' && (e.code === 'Space' || e.key === 'Enter')) {
    e.preventDefault();
    fishingReel();
  }

  if (state.scene === 'cooking' && state.cooking?.step === 'prep' && (e.code === 'Space' || e.key === 'Enter')) {
    e.preventDefault();
    prepHit();
  }

  if (state.scene === 'cooking' && state.cooking?.step === 'heat' && e.code === 'Space') {
    e.preventDefault();
    heatTap();
  }

});



/* ===== 10-runtime.js ===== */
/* Prep input: Python-parity bounce, randomized target, pointerdown touch/mouse. */
'use strict';

/**
 * 실행 루프: 렌더링, 시간 업데이트, 자동 저장, 부팅.
 * 일반 스크립트로 순서대로 로드되므로 file:// 환경에서도 실행할 수 있습니다.
 */

let globalLast = performance.now();

setInterval(() => {

  const now = performance.now();
  const dt = Math.min(.06, (now - globalLast) / 1000);
  globalLast = now;

  updateCookingClock(dt);
  updateFishing(dt);
  updateGarden(dt);
  updateFlowerAttack();
  updateBallerinaAttack();
  updateJokerAttack();

}, 16);

function playIrisOpening() {
  if (document.querySelector('.iris-opening')) return;
  const layer = document.createElement('div');
  layer.className = 'iris-opening';
  layer.setAttribute('role', 'presentation');
  layer.innerHTML = `
    <div class="iris-opening__eye" aria-hidden="true">
      <svg viewBox="0 0 900 560" role="img" aria-label="칼이 홍채를 관통하는 오프닝">
        <defs>
          <radialGradient id="irisCore"><stop offset="0" stop-color="#080609"/><stop offset=".22" stop-color="#21101b"/><stop offset=".48" stop-color="#7e2949"/><stop offset=".72" stop-color="#c15b72"/><stop offset=".9" stop-color="#572033"/><stop offset="1" stop-color="#160d14"/></radialGradient>
          <radialGradient id="irisLight"><stop offset="0" stop-color="#f4c4b0" stop-opacity=".85"/><stop offset=".55" stop-color="#a64b67" stop-opacity=".18"/><stop offset="1" stop-color="#180b13" stop-opacity="0"/></radialGradient>
          <clipPath id="eyeClip"><path d="M45 280 Q450 -85 855 280 Q450 645 45 280Z"/></clipPath>
        </defs>
        <path d="M45 280 Q450 -85 855 280 Q450 645 45 280Z" fill="#09070a" stroke="#9b5361" stroke-width="5"/>
        <g clip-path="url(#eyeClip)">
          <rect width="900" height="560" fill="#160b12"/>
          <circle cx="450" cy="280" r="230" fill="url(#irisCore)"/>
          <circle cx="450" cy="280" r="190" fill="none" stroke="#d48a8a" stroke-opacity=".7" stroke-width="3"/>
          <circle cx="450" cy="280" r="158" fill="none" stroke="#f0b0a5" stroke-opacity=".55" stroke-width="2" stroke-dasharray="3 8"/>
          <circle cx="450" cy="280" r="125" fill="url(#irisLight)"/>
          <g stroke="#e5a0a2" stroke-opacity=".65" stroke-width="3">
            ${Array.from({length:48},(_,i)=>{const a=i*Math.PI/24;const x1=450+Math.cos(a)*118,y1=280+Math.sin(a)*118,x2=450+Math.cos(a+.025)*205,y2=280+Math.sin(a+.025)*205;return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`}).join('')}
          </g>
          <ellipse cx="450" cy="280" rx="48" ry="86" fill="#050407"/>
          <ellipse cx="425" cy="235" rx="22" ry="34" fill="#fff0df" opacity=".7"/>
        </g>
        <path d="M45 280 Q450 -85 855 280" fill="none" stroke="#d5a0a0" stroke-opacity=".65" stroke-width="5"/>
      </svg>
      <div class="iris-opening__blade"></div>
      <div class="iris-opening__shards">${Array.from({length:18},(_,i)=>`<i class="iris-opening__shard" style="--r:${i*20}deg;--w:${5+(i%4)*3}px;--h:${24+(i%5)*13}px;--d:${140+(i%6)*38}px"></i>`).join('')}</div>
    </div>
    <div class="iris-opening__vignette"></div>
    <button class="iris-opening__skip" type="button">건너뛰기</button>`;
  document.body.appendChild(layer);
  const remove=()=>{if(layer.isConnected)layer.remove()};
  layer.querySelector('button').addEventListener('click',remove,{once:true});
  window.setTimeout(remove,3150);
}

function init() {

  const hadSave = loadGame();

  $('#bootScreen').style.display = 'none';
  $('#gameRoot').hidden = false;

  if (hadSave && state.scene === 'title') state.scene = state.contractSigned ? 'hub' : 'title';
  if (hadSave && state.scene === 'hub' && !state.tutorialSeen?.hub && state.day === 1) state.tutorial = { scene: 'hub', index: 0 };
  // 저장 도중 날짜 단계가 어긋난 구버전 기록은, 저녁 신문과 모든 완료 주문이 확인될 때만 복구합니다.
  if (state.scene === 'newspaper' && state.newsPending && state.dayPhase !== 'evening'
      && Array.isArray(state.orders) && state.orders.every(o => o && o.completed === true)) {
    state.dayPhase = 'evening';
    saveGame();
  }
  if (state.scene === 'newspaper' && (!state.newsPending || state.dayPhase !== 'evening')) state.scene = 'hub';

  if (hadSave && state.scene === 'cooking' && state.cooking) {/* resume saved cooking state */ }

  render();
  if (state.scene === 'title') playIrisOpening();

}

window.addEventListener('beforeunload', saveGame);

init();
