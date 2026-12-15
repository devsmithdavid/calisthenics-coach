// 운동 라이브러리. 모든 설명은 이 앱을 위해 직접 작성했습니다.

export type ProgressionId = 'push' | 'pull' | 'dip' | 'legs' | 'core' | 'handstand';
export type Equipment = 'none' | 'bar' | 'parallel';

export interface Exercise {
  id: string;
  name: string;
  nameEn: string;
  progression: ProgressionId;
  level: number; // 1부터 시작
  kind: 'reps' | 'hold';
  perSide?: boolean;
  equipment: Equipment;
  range: [number, number]; // 횟수 또는 초
  restSec: number;
  summary: string;
  steps: string[];
  cues: string[];
  mistakes: string[];
  muscles: string[];
}

export interface Progression {
  id: ProgressionId;
  name: string;
  short: string;
  description: string;
}

export const PROGRESSIONS: Progression[] = [
  { id: 'push', name: '푸시 (가슴·어깨·삼두)', short: '푸시', description: '푸시업 계열로 미는 힘을 기릅니다.' },
  { id: 'pull', name: '풀 (등·이두)', short: '풀', description: '로우와 풀업 계열로 당기는 힘을 기릅니다.' },
  { id: 'dip', name: '딥스 (가슴 아래·삼두)', short: '딥스', description: '체중을 아래로 밀어내는 힘을 기릅니다.' },
  { id: 'legs', name: '하체 (허벅지·엉덩이)', short: '하체', description: '스쿼트에서 피스톨 스쿼트까지 한 다리 근력을 기릅니다.' },
  { id: 'core', name: '코어 (복근·허리)', short: '코어', description: '몸통을 단단하게 고정하는 힘을 기릅니다.' },
  { id: 'handstand', name: '물구나무 (어깨)', short: '물구나무', description: '머리 위로 미는 힘과 물구나무 기술을 익힙니다.' },
];

export const EXERCISES: Exercise[] = [
  // ───────── PUSH ─────────
  {
    id: 'wall-pushup', name: '벽 푸시업', nameEn: 'wall push-up', progression: 'push', level: 1, kind: 'reps',
    equipment: 'none', range: [10, 20], restSec: 60,
    summary: '벽에 손을 짚고 하는 가장 쉬운 푸시업입니다. 미는 동작의 기본 패턴을 익힙니다.',
    steps: [
      '벽에서 한 걸음 반 정도 떨어져 서서 어깨 높이에 손바닥을 어깨너비로 짚습니다.',
      '발뒤꿈치부터 머리까지 일직선을 유지한 채 팔꿈치를 굽혀 가슴을 벽 가까이 가져갑니다.',
      '손바닥으로 벽을 밀어 시작 자세로 돌아옵니다.',
    ],
    cues: ['팔꿈치는 몸통에서 약 45도로', '배와 엉덩이에 살짝 힘', '내려갈 때 2초, 올라올 때 1초'],
    mistakes: ['엉덩이가 뒤로 빠짐', '목만 앞으로 내미는 동작', '팔꿈치를 옆으로 활짝 벌림'],
    muscles: ['가슴', '어깨 앞', '삼두'],
  },
  {
    id: 'incline-pushup', name: '인클라인 푸시업', nameEn: 'incline push-up', progression: 'push', level: 2, kind: 'reps',
    equipment: 'none', range: [8, 15], restSec: 60,
    summary: '책상이나 소파 팔걸이처럼 높은 곳에 손을 짚고 하는 푸시업입니다. 높이가 낮을수록 어려워집니다.',
    steps: [
      '허리 높이의 튼튼한 받침에 손을 어깨너비보다 조금 넓게 짚습니다.',
      '다리를 뒤로 뻗어 몸을 일직선으로 만듭니다.',
      '가슴이 받침 끝에 닿을 듯이 내려갔다가 밀어 올라옵니다.',
    ],
    cues: ['몸 전체가 한 덩어리로 움직이기', '견갑골을 내려 귀와 어깨 멀어지게', '쉬워지면 받침 높이를 낮추기'],
    mistakes: ['허리가 처짐', '반만 내려가는 짧은 반복', '받침이 미끄러지는 곳 사용'],
    muscles: ['가슴', '어깨 앞', '삼두', '코어'],
  },
  {
    id: 'knee-pushup', name: '무릎 푸시업', nameEn: 'knee push-up', progression: 'push', level: 3, kind: 'reps',
    equipment: 'none', range: [8, 15], restSec: 75,
    summary: '무릎을 바닥에 대고 하는 푸시업입니다. 바닥 푸시업으로 넘어가기 직전 단계입니다.',
    steps: [
      '바닥에 무릎을 대고 손은 어깨 바로 아래보다 조금 넓게 짚습니다.',
      '무릎부터 머리까지 일직선을 만들고 엉덩이를 앞으로 밀어 넣습니다.',
      '가슴이 바닥 가까이 갈 때까지 내려갔다가 밀어 올라옵니다.',
    ],
    cues: ['엉덩이를 접지 말고 무릎-어깨 일직선', '가슴부터 바닥으로', '맨 위에서 등을 살짝 둥글게 밀어내기'],
    mistakes: ['엉덩이를 하늘로 들어 올림', '가동 범위 부족', '손목이 아프면 주먹이나 푸시업 바 사용'],
    muscles: ['가슴', '어깨 앞', '삼두'],
  },
  {
    id: 'pushup', name: '푸시업', nameEn: 'push-up', progression: 'push', level: 4, kind: 'reps',
    equipment: 'none', range: [8, 15], restSec: 90,
    summary: '기본 푸시업입니다. 상체 미는 힘의 기준이 되는 동작입니다.',
    steps: [
      '손을 어깨너비보다 조금 넓게 짚고 다리를 뒤로 뻗어 플랭크 자세를 만듭니다.',
      '팔꿈치를 몸통 쪽으로 45도 정도 모으며 가슴이 바닥에 거의 닿을 때까지 내려갑니다.',
      '바닥을 밀어내며 팔을 끝까지 폅니다.',
    ],
    cues: ['엉덩이·배·허벅지에 힘을 줘서 일직선', '내려갈 때 2초', '맨 아래에서 반동 없이'],
    mistakes: ['허리 처짐', '고개를 숙여 이마부터 내려감', '팔꿈치가 90도로 벌어짐'],
    muscles: ['가슴', '어깨 앞', '삼두', '코어'],
  },
  {
    id: 'diamond-pushup', name: '다이아몬드 푸시업', nameEn: 'diamond push-up', progression: 'push', level: 5, kind: 'reps',
    equipment: 'none', range: [6, 12], restSec: 90,
    summary: '양손을 모아 엄지와 검지로 다이아몬드 모양을 만들고 하는 푸시업입니다. 삼두 부담이 커집니다.',
    steps: [
      '가슴 아래에 양손을 모아 엄지와 검지 끝을 맞대 다이아몬드 모양을 만듭니다.',
      '플랭크 자세에서 팔꿈치를 몸통에 붙이며 가슴을 손등 가까이 내립니다.',
      '팔을 끝까지 펴며 올라옵니다.',
    ],
    cues: ['팔꿈치는 뒤쪽으로', '어깨가 손보다 앞으로 나가게', '손목이 불편하면 손 간격을 조금 벌리기'],
    mistakes: ['팔꿈치가 옆으로 벌어짐', '엉덩이가 먼저 올라옴'],
    muscles: ['삼두', '가슴 안쪽', '어깨 앞'],
  },
  {
    id: 'archer-pushup', name: '아처 푸시업', nameEn: 'archer push-up', progression: 'push', level: 6, kind: 'reps', perSide: true,
    equipment: 'none', range: [4, 8], restSec: 120,
    summary: '한쪽 팔에 체중을 싣고 다른 팔은 곧게 편 채 보조로 쓰는 푸시업입니다. 한 팔 푸시업으로 가는 다리입니다.',
    steps: [
      '손을 어깨너비의 두 배 정도로 넓게 짚습니다.',
      '한쪽 팔꿈치만 굽히며 몸을 그쪽 손 위로 옮기고, 반대쪽 팔은 곧게 편 채 바닥을 짚습니다.',
      '굽힌 팔로 밀어 가운데로 돌아온 뒤 반대쪽도 같은 방법으로 합니다.',
    ],
    cues: ['편 팔은 최대한 힘을 빼고 보조만', '몸통이 비틀리지 않게', '양쪽 횟수 같게'],
    mistakes: ['편 팔에 체중을 많이 실음', '엉덩이가 돌아감'],
    muscles: ['가슴', '삼두', '어깨', '코어'],
  },
  {
    id: 'pseudo-planche-pushup', name: '슈도 플란체 푸시업', nameEn: 'pseudo planche push-up', progression: 'push', level: 7, kind: 'reps',
    equipment: 'none', range: [5, 10], restSec: 120,
    summary: '손을 허리 옆에 두고 손가락을 바깥 또는 뒤로 향해 어깨를 손보다 앞으로 기울여 하는 푸시업입니다.',
    steps: [
      '손을 허리 높이 옆에 짚고 손가락을 옆이나 뒤로 돌립니다.',
      '어깨를 손보다 앞으로 기울인 상태를 유지합니다.',
      '앞으로 기울인 자세 그대로 내려갔다가 밀어 올라옵니다.',
    ],
    cues: ['맨 위에서 어깨를 앞으로 밀고 등을 둥글게', '손목 워밍업 필수', '기울기를 조금씩 늘리기'],
    mistakes: ['내려가면서 몸이 뒤로 빠짐', '손목 준비 없이 바로 시작'],
    muscles: ['어깨 앞', '가슴', '이두(긴장 유지)', '손목'],
  },
  {
    id: 'one-arm-pushup', name: '한 팔 푸시업', nameEn: 'one arm push-up', progression: 'push', level: 8, kind: 'reps', perSide: true,
    equipment: 'none', range: [3, 6], restSec: 150,
    summary: '다리를 넓게 벌리고 한 팔로만 하는 푸시업입니다. 푸시 계열의 최종 목표입니다.',
    steps: [
      '다리를 어깨너비보다 넓게 벌려 균형을 잡고 한 손을 가슴 아래에 짚습니다.',
      '반대 손은 등 뒤나 허벅지에 둡니다.',
      '몸통이 돌아가지 않게 버티며 내려갔다가 밀어 올라옵니다.',
    ],
    cues: ['다리를 넓게 벌릴수록 쉬움', '엉덩이와 옆구리에 힘', '어렵다면 높은 받침에서 먼저 연습'],
    mistakes: ['몸통이 크게 비틀림', '가동 범위가 짧아짐'],
    muscles: ['가슴', '삼두', '어깨', '코어 전체'],
  },

  // ───────── PULL ─────────
  {
    id: 'prone-ytw', name: '엎드려 Y-T-W 레이즈', nameEn: 'prone YTW raise', progression: 'pull', level: 1, kind: 'reps',
    equipment: 'none', range: [8, 15], restSec: 60,
    summary: '엎드린 채로 팔을 Y, T, W 모양으로 들어 올리는 등 상부 운동입니다. 장비 없이 견갑골 근육을 깨웁니다.',
    steps: [
      '바닥에 엎드려 이마를 수건 위에 둡니다.',
      '엄지를 위로 향한 채 팔을 Y자로 들어 2초 버티고 내립니다.',
      '같은 방법으로 T자, W자(팔꿈치 굽혀 뒤로 당기기)를 이어서 합니다. Y-T-W 한 번이 1회입니다.',
    ],
    cues: ['어깨를 귀에서 멀리', '허리를 꺾지 말고 팔만 들기', '견갑골을 모으는 느낌'],
    mistakes: ['반동으로 팔을 휘두름', '고개를 과하게 들어 목이 꺾임'],
    muscles: ['등 상부', '능형근', '후면 어깨'],
  },
  {
    id: 'table-row', name: '테이블 로우', nameEn: 'inverted row', progression: 'pull', level: 2, kind: 'reps',
    equipment: 'none', range: [6, 12], restSec: 75,
    summary: '튼튼한 식탁 아래에 누워 가장자리를 잡고 몸을 끌어올리는 로우입니다. 낮은 철봉이 있다면 철봉에서 해도 됩니다.',
    steps: [
      '무게를 충분히 버티는 식탁 아래에 누워 가장자리를 어깨너비로 잡습니다.',
      '발뒤꿈치를 바닥에 대고 몸을 일직선으로 만든 채 매달립니다.',
      '가슴이 식탁 가장자리에 닿도록 끌어올렸다가 천천히 내려갑니다.',
    ],
    cues: ['시작 전에 식탁이 들리지 않는지 꼭 확인', '팔꿈치를 옆구리 쪽으로', '맨 위에서 견갑골 모으고 1초 정지'],
    mistakes: ['엉덩이가 먼저 처짐', '가벼운 탁자 사용(위험)'],
    muscles: ['광배', '등 중부', '이두', '후면 어깨'],
  },
  {
    id: 'dead-hang', name: '데드 행', nameEn: 'dead hang', progression: 'pull', level: 3, kind: 'hold',
    equipment: 'bar', range: [20, 45], restSec: 75,
    summary: '철봉에 매달려 버티는 동작입니다. 악력과 어깨 안정성을 만듭니다.',
    steps: [
      '철봉을 어깨너비로 엄지까지 감싸 잡습니다.',
      '발을 떼고 팔을 편 채 매달립니다.',
      '정해진 시간 동안 호흡하며 버팁니다.',
    ],
    cues: ['어깨를 살짝 끌어내려 귀와 멀어지게(액티브 행)', '몸이 흔들리지 않게 배에 힘'],
    mistakes: ['어깨가 귀까지 올라감', '숨을 참음'],
    muscles: ['악력', '광배', '어깨 안정근'],
  },
  {
    id: 'scap-pull', name: '스캐풀라 풀업', nameEn: 'scapular pull-up', progression: 'pull', level: 4, kind: 'reps',
    equipment: 'bar', range: [8, 12], restSec: 75,
    summary: '팔을 편 채 견갑골만 내리고 모아 몸을 살짝 들어 올리는 동작입니다. 풀업의 시작 동작을 익힙니다.',
    steps: [
      '철봉에 매달려 팔을 완전히 폅니다.',
      '팔꿈치를 굽히지 않고 견갑골을 아래로 끌어내려 몸을 몇 센티미터 들어 올립니다.',
      '천천히 다시 완전히 매달린 자세로 돌아옵니다.',
    ],
    cues: ['가슴을 살짝 위로', '맨 위에서 1초 정지'],
    mistakes: ['팔꿈치를 굽혀 당김', '반동 사용'],
    muscles: ['하부 승모', '광배', '능형근'],
  },
  {
    id: 'negative-pullup', name: '네거티브 풀업', nameEn: 'negative pull-up', progression: 'pull', level: 5, kind: 'reps',
    equipment: 'bar', range: [3, 6], restSec: 120,
    summary: '점프나 받침으로 턱을 철봉 위에 올린 뒤 5초 이상 천천히 내려오는 동작입니다.',
    steps: [
      '의자를 밟거나 점프해 턱이 철봉 위로 올라간 자세를 만듭니다.',
      '5초 이상 천천히 팔을 펴며 내려옵니다.',
      '완전히 매달린 자세까지 내려오면 1회입니다.',
    ],
    cues: ['내려오는 속도를 끝까지 일정하게', '맨 아래까지 통제'],
    mistakes: ['중간부터 뚝 떨어짐', '피로한 상태에서 무리하게 반복'],
    muscles: ['광배', '이두', '등 중부'],
  },
  {
    id: 'chinup', name: '친업', nameEn: 'chin-up', progression: 'pull', level: 6, kind: 'reps',
    equipment: 'bar', range: [3, 8], restSec: 120,
    summary: '손바닥이 얼굴을 향하게 잡고 하는 턱걸이입니다. 이두가 많이 도와서 풀업보다 쉽습니다.',
    steps: [
      '손바닥이 나를 향하게 어깨너비로 철봉을 잡고 매달립니다.',
      '견갑골을 먼저 내린 뒤 턱이 철봉 위로 올라갈 때까지 당깁니다.',
      '천천히 팔을 끝까지 펴며 내려옵니다.',
    ],
    cues: ['가슴을 철봉 쪽으로', '다리를 모으고 흔들지 않기'],
    mistakes: ['턱만 내밀어 철봉을 넘김', '반만 내려옴'],
    muscles: ['광배', '이두', '등 중부'],
  },
  {
    id: 'pullup', name: '풀업', nameEn: 'pull-up', progression: 'pull', level: 7, kind: 'reps',
    equipment: 'bar', range: [5, 10], restSec: 120,
    summary: '손등이 얼굴을 향하게 잡고 하는 기본 턱걸이입니다.',
    steps: [
      '손등이 나를 향하게 어깨너비보다 조금 넓게 철봉을 잡습니다.',
      '견갑골을 내리고 모으면서 팔꿈치를 옆구리로 당겨 턱을 철봉 위로 올립니다.',
      '천천히 완전히 매달린 자세로 내려옵니다.',
    ],
    cues: ['팔꿈치를 주머니에 넣는 느낌', '몸을 살짝 할로우 자세로'],
    mistakes: ['다리 반동(키핑)', '가동 범위 짧음'],
    muscles: ['광배', '등 중부', '이두', '전완'],
  },
  {
    id: 'archer-pullup', name: '아처 풀업', nameEn: 'archer pull-up', progression: 'pull', level: 8, kind: 'reps', perSide: true,
    equipment: 'bar', range: [3, 6], restSec: 150,
    summary: '넓게 잡고 한쪽 팔 쪽으로 몸을 당기며 반대 팔은 펴서 보조하는 풀업입니다. 한 팔 턱걸이로 가는 단계입니다.',
    steps: [
      '어깨너비의 두 배 정도로 넓게 철봉을 잡습니다.',
      '한쪽 손 쪽으로 몸을 당기며 반대 팔은 최대한 곧게 폅니다.',
      '천천히 내려와 반대쪽도 합니다.',
    ],
    cues: ['편 팔은 보조만', '당기는 쪽 견갑골 먼저 내리기'],
    mistakes: ['양팔을 똑같이 굽힘', '몸이 크게 흔들림'],
    muscles: ['광배', '이두', '등 중부', '코어'],
  },

  // ───────── DIP ─────────
  {
    id: 'bench-dip', name: '벤치 딥스', nameEn: 'bench dip', progression: 'dip', level: 1, kind: 'reps',
    equipment: 'none', range: [8, 15], restSec: 60,
    summary: '의자나 소파 끝에 손을 짚고 엉덩이를 내렸다 올리는 딥스입니다.',
    steps: [
      '튼튼한 의자 끝에 손가락이 앞을 향하게 짚고 엉덩이를 의자 앞으로 뺍니다.',
      '무릎을 굽혀 발을 바닥에 둡니다(다리를 펼수록 어려움).',
      '팔꿈치를 뒤로 굽혀 엉덩이를 내렸다가 팔을 펴 올라옵니다.',
    ],
    cues: ['팔꿈치가 90도 정도까지만', '등을 의자 가까이', '어깨가 앞으로 말리지 않게'],
    mistakes: ['너무 깊이 내려가 어깨 앞이 아픔', '다리 힘으로 올라옴'],
    muscles: ['삼두', '어깨 앞', '가슴 아래'],
  },
  {
    id: 'support-hold', name: '서포트 홀드', nameEn: 'parallel bar support hold', progression: 'dip', level: 2, kind: 'hold',
    equipment: 'parallel', range: [20, 40], restSec: 75,
    summary: '평행봉 위에서 팔을 펴고 몸을 지탱하는 동작입니다. 딥스의 시작 자세를 버티는 힘을 만듭니다.',
    steps: [
      '평행봉(또는 아주 튼튼한 의자 두 개)을 잡고 팔을 펴서 몸을 들어 올립니다.',
      '어깨를 끌어내리고 팔꿈치를 잠근 채 버팁니다.',
    ],
    cues: ['어깨와 귀 사이를 멀리', '다리는 모으고 살짝 앞으로'],
    mistakes: ['어깨가 올라가 목이 짧아짐', '팔꿈치가 굽음'],
    muscles: ['삼두', '하부 승모', '가슴'],
  },
  {
    id: 'negative-dip', name: '네거티브 딥스', nameEn: 'negative dip', progression: 'dip', level: 3, kind: 'reps',
    equipment: 'parallel', range: [3, 6], restSec: 120,
    summary: '서포트 자세에서 5초 동안 천천히 내려오는 딥스입니다.',
    steps: [
      '서포트 홀드 자세에서 시작합니다.',
      '상체를 살짝 앞으로 기울이며 5초 동안 팔꿈치를 굽혀 내려갑니다.',
      '어깨가 팔꿈치 높이 정도에 오면 발로 내려와 다시 시작합니다.',
    ],
    cues: ['끝까지 일정한 속도', '팔꿈치는 뒤로'],
    mistakes: ['어깨에 통증이 있는데 깊이 내려감'],
    muscles: ['삼두', '가슴 아래', '어깨 앞'],
  },
  {
    id: 'dip', name: '딥스', nameEn: 'parallel bar dip', progression: 'dip', level: 4, kind: 'reps',
    equipment: 'parallel', range: [5, 12], restSec: 120,
    summary: '평행봉에서 몸을 내렸다가 밀어 올리는 기본 딥스입니다.',
    steps: [
      '서포트 자세에서 시작합니다.',
      '상체를 약간 앞으로 기울이며 어깨가 팔꿈치 높이에 올 때까지 내려갑니다.',
      '팔을 끝까지 펴며 밀어 올라옵니다.',
    ],
    cues: ['맨 위에서 어깨 끌어내리기', '내려갈 때 2초'],
    mistakes: ['너무 깊이 내려감', '반동으로 튕겨 올라옴'],
    muscles: ['삼두', '가슴 아래', '어깨 앞'],
  },

  // ───────── LEGS ─────────
  {
    id: 'assisted-squat', name: '보조 스쿼트', nameEn: 'assisted squat', progression: 'legs', level: 1, kind: 'reps',
    equipment: 'none', range: [10, 20], restSec: 60,
    summary: '문틀이나 의자 등받이를 잡고 균형을 보조받으며 하는 스쿼트입니다.',
    steps: [
      '문틀을 양손으로 잡고 발을 어깨너비로 벌립니다.',
      '엉덩이를 뒤로 빼며 허벅지가 바닥과 평행해질 때까지 앉습니다.',
      '발바닥 전체로 밀어 일어납니다. 손은 균형만 잡습니다.',
    ],
    cues: ['무릎은 발끝 방향', '가슴을 세우기', '뒤꿈치가 떨어지지 않게'],
    mistakes: ['팔로 당겨 일어남', '무릎이 안쪽으로 모임'],
    muscles: ['대퇴사두', '둔근', '햄스트링'],
  },
  {
    id: 'squat', name: '맨몸 스쿼트', nameEn: 'bodyweight squat', progression: 'legs', level: 2, kind: 'reps',
    equipment: 'none', range: [15, 25], restSec: 60,
    summary: '기본 스쿼트입니다. 하체 근지구력과 가동성을 만듭니다.',
    steps: [
      '발을 어깨너비로 벌리고 발끝을 살짝 바깥으로 둡니다.',
      '팔을 앞으로 뻗어 균형을 잡으며 최대한 깊이 앉습니다.',
      '바닥을 밀어 일어나며 엉덩이를 조입니다.',
    ],
    cues: ['내려갈 때 2초', '무릎과 발끝 같은 방향', '허리 중립 유지'],
    mistakes: ['상체가 과하게 숙여짐', '얕게 앉기'],
    muscles: ['대퇴사두', '둔근', '햄스트링'],
  },
  {
    id: 'split-squat', name: '스플릿 스쿼트', nameEn: 'split squat', progression: 'legs', level: 3, kind: 'reps', perSide: true,
    equipment: 'none', range: [8, 15], restSec: 75,
    summary: '앞뒤로 발을 벌린 자세에서 제자리로 앉았다 일어나는 런지 동작입니다.',
    steps: [
      '한 발을 크게 앞으로, 다른 발은 뒤로 두고 뒤꿈치를 듭니다.',
      '뒷무릎이 바닥에 거의 닿을 때까지 수직으로 내려갑니다.',
      '앞발 뒤꿈치로 밀어 올라옵니다. 한쪽을 다 하고 반대쪽을 합니다.',
    ],
    cues: ['상체 곧게', '앞무릎은 두 번째 발가락 방향'],
    mistakes: ['앞무릎이 안쪽으로 무너짐', '보폭이 너무 좁음'],
    muscles: ['대퇴사두', '둔근', '내전근'],
  },
  {
    id: 'bulgarian-split-squat', name: '불가리안 스플릿 스쿼트', nameEn: 'bulgarian split squat', progression: 'legs', level: 4, kind: 'reps', perSide: true,
    equipment: 'none', range: [8, 12], restSec: 90,
    summary: '뒷발을 의자에 올리고 하는 스플릿 스쿼트입니다. 앞다리에 체중이 집중됩니다.',
    steps: [
      '의자에서 한 걸음 반 떨어져 서서 한 발등을 의자에 올립니다.',
      '앞다리 무릎을 굽혀 뒷무릎이 바닥 가까이 갈 때까지 내려갑니다.',
      '앞발로 밀어 올라옵니다.',
    ],
    cues: ['체중의 대부분을 앞발에', '균형이 어려우면 벽을 살짝 짚기'],
    mistakes: ['뒷다리로 밀어 올라옴', '앞발이 의자에 너무 가까움'],
    muscles: ['대퇴사두', '둔근'],
  },
  {
    id: 'box-pistol', name: '박스 피스톨', nameEn: 'box pistol squat', progression: 'legs', level: 5, kind: 'reps', perSide: true,
    equipment: 'none', range: [5, 10], restSec: 90,
    summary: '의자나 침대 끝에 한 다리로 천천히 앉았다가 한 다리로 일어나는 동작입니다.',
    steps: [
      '의자 앞에 서서 한 다리를 앞으로 들어 올립니다.',
      '선 다리로 천천히 엉덩이가 의자에 닿을 때까지 앉습니다.',
      '반동 없이 선 다리로 일어납니다. 쉬워지면 받침을 낮춥니다.',
    ],
    cues: ['팔을 앞으로 뻗어 균형', '앉을 때 털썩 떨어지지 않기'],
    mistakes: ['상체를 휘둘러 반동', '무릎이 안쪽으로 무너짐'],
    muscles: ['대퇴사두', '둔근', '발목 안정근'],
  },
  {
    id: 'pistol-squat', name: '피스톨 스쿼트', nameEn: 'pistol squat', progression: 'legs', level: 6, kind: 'reps', perSide: true,
    equipment: 'none', range: [3, 8], restSec: 120,
    summary: '한 다리로 끝까지 앉았다 일어나는 스쿼트입니다. 하체 근력과 균형의 최종 목표입니다.',
    steps: [
      '한 다리로 서서 반대 다리를 앞으로 곧게 뻗습니다.',
      '팔을 앞으로 뻗고 엉덩이가 뒤꿈치 가까이 갈 때까지 앉습니다.',
      '선 다리로 밀어 일어납니다.',
    ],
    cues: ['발바닥 전체로 바닥 누르기', '뒤꿈치가 들리면 얇은 책을 받치기'],
    mistakes: ['맨 아래에서 허리가 풀림', '들어 올린 다리가 바닥에 닿음'],
    muscles: ['대퇴사두', '둔근', '고관절 굴곡근', '코어'],
  },

  // ───────── CORE ─────────
  {
    id: 'dead-bug', name: '데드 버그', nameEn: 'dead bug', progression: 'core', level: 1, kind: 'reps', perSide: true,
    equipment: 'none', range: [8, 12], restSec: 45,
    summary: '누워서 팔다리를 교차로 뻗는 코어 안정화 운동입니다.',
    steps: [
      '등을 대고 누워 팔은 천장으로, 무릎은 90도로 들어 올립니다.',
      '허리를 바닥에 붙인 채 한쪽 팔과 반대쪽 다리를 천천히 뻗습니다.',
      '돌아와서 반대쪽을 합니다.',
    ],
    cues: ['허리와 바닥 사이에 틈이 생기지 않게', '숨을 내쉬며 뻗기'],
    mistakes: ['허리가 뜸', '빠르게 휘두름'],
    muscles: ['복직근', '복횡근'],
  },
  {
    id: 'plank', name: '플랭크', nameEn: 'plank', progression: 'core', level: 2, kind: 'hold',
    equipment: 'none', range: [30, 60], restSec: 45,
    summary: '팔꿈치와 발끝으로 몸을 일직선으로 버티는 기본 코어 운동입니다.',
    steps: [
      '팔꿈치를 어깨 바로 아래에 두고 엎드립니다.',
      '발끝으로 몸을 들어 머리부터 발뒤꿈치까지 일직선을 만듭니다.',
      '엉덩이와 배에 힘을 주고 버팁니다.',
    ],
    cues: ['골반을 살짝 말아 허리 평평하게', '바닥을 밀어 등 위쪽 채우기'],
    mistakes: ['허리 처짐', '엉덩이를 너무 높이 듦'],
    muscles: ['복횡근', '복직근', '둔근'],
  },
  {
    id: 'hollow-hold', name: '할로우 바디 홀드', nameEn: 'hollow body hold', progression: 'core', level: 3, kind: 'hold',
    equipment: 'none', range: [20, 40], restSec: 60,
    summary: '허리를 바닥에 붙이고 팔다리를 들어 바나나 모양으로 버티는 체조 기본 자세입니다.',
    steps: [
      '누워서 허리를 바닥에 붙입니다.',
      '어깨와 다리를 바닥에서 살짝 들고 팔은 머리 위로 뻗습니다.',
      '허리가 뜨지 않는 범위에서 버팁니다. 어려우면 무릎을 굽힙니다.',
    ],
    cues: ['허리를 바닥에 눌러 붙이기', '다리를 낮출수록 어려움'],
    mistakes: ['허리가 뜸', '목에 힘을 줌'],
    muscles: ['복직근', '고관절 굴곡근'],
  },
  {
    id: 'lying-leg-raise', name: '라잉 레그 레이즈', nameEn: 'lying leg raise', progression: 'core', level: 4, kind: 'reps',
    equipment: 'none', range: [8, 15], restSec: 60,
    summary: '누워서 곧게 편 다리를 들어 올렸다 내리는 하복부 운동입니다.',
    steps: [
      '누워서 손을 엉덩이 옆에 둡니다.',
      '다리를 곧게 편 채 수직까지 들어 올립니다.',
      '허리가 뜨기 직전까지 천천히 내립니다.',
    ],
    cues: ['맨 위에서 엉덩이를 살짝 들기', '내릴 때 3초'],
    mistakes: ['허리가 아치형으로 뜸', '반동'],
    muscles: ['하복부', '고관절 굴곡근'],
  },
  {
    id: 'hanging-knee-raise', name: '행잉 니 레이즈', nameEn: 'hanging knee raise', progression: 'core', level: 5, kind: 'reps',
    equipment: 'bar', range: [8, 15], restSec: 60,
    summary: '철봉에 매달려 무릎을 가슴 쪽으로 끌어올리는 운동입니다.',
    steps: ['철봉에 매달려 어깨를 끌어내립니다.', '골반을 말아 무릎을 가슴 쪽으로 올립니다.', '흔들리지 않게 천천히 내립니다.'],
    cues: ['무릎만 드는 게 아니라 골반을 말기', '흔들림 멈추고 다음 반복'],
    mistakes: ['반동으로 휘두름', '어깨가 귀까지 올라감'],
    muscles: ['하복부', '고관절 굴곡근', '악력'],
  },
  {
    id: 'hanging-leg-raise', name: '행잉 레그 레이즈', nameEn: 'hanging leg raise', progression: 'core', level: 6, kind: 'reps',
    equipment: 'bar', range: [6, 12], restSec: 75,
    summary: '철봉에 매달려 곧게 편 다리를 수평 이상으로 들어 올리는 운동입니다.',
    steps: ['철봉에 매달립니다.', '다리를 곧게 편 채 수평 이상으로 들어 올립니다.', '천천히 내립니다.'],
    cues: ['골반을 말아 올리기', '내릴 때 3초'],
    mistakes: ['무릎이 굽음', '반동'],
    muscles: ['복직근', '고관절 굴곡근', '악력'],
  },
  {
    id: 'l-sit', name: 'L-싯', nameEn: 'L-sit', progression: 'core', level: 7, kind: 'hold',
    equipment: 'none', range: [10, 20], restSec: 90,
    summary: '양손으로 바닥(또는 평행봉, 책 두 권)을 짚고 엉덩이와 다리를 띄워 L자로 버티는 동작입니다.',
    steps: [
      '앉아서 엉덩이 옆에 손을 짚습니다. 책이나 푸시업 바를 쓰면 쉬워집니다.',
      '팔을 펴고 어깨를 끌어내려 엉덩이를 띄웁니다.',
      '다리를 곧게 펴 바닥과 평행하게 유지합니다. 어려우면 무릎을 굽힌 턱 L-싯부터 합니다.',
    ],
    cues: ['어깨를 아래로 누르기', '허벅지 앞에 힘을 줘서 다리 펴기'],
    mistakes: ['어깨가 올라감', '무릎이 굽어짐'],
    muscles: ['복근', '고관절 굴곡근', '삼두', '하부 승모'],
  },

  // ───────── HANDSTAND ─────────
  {
    id: 'pike-pushup', name: '파이크 푸시업', nameEn: 'pike push-up', progression: 'handstand', level: 1, kind: 'reps',
    equipment: 'none', range: [6, 12], restSec: 90,
    summary: '엉덩이를 높이 들어 ㅅ자를 만들고 머리를 바닥으로 내리는 푸시업입니다. 어깨 위로 미는 힘을 기릅니다.',
    steps: [
      '푸시업 자세에서 발을 손 쪽으로 걸어와 엉덩이를 높이 듭니다.',
      '팔꿈치를 굽혀 정수리가 손 앞쪽 바닥으로 향하게 내려갑니다.',
      '밀어 올라옵니다.',
    ],
    cues: ['머리와 양손이 삼각형', '팔꿈치는 뒤쪽으로'],
    mistakes: ['머리를 손 사이로 내림', '엉덩이가 내려가 일반 푸시업이 됨'],
    muscles: ['어깨', '삼두', '상부 가슴'],
  },
  {
    id: 'elevated-pike-pushup', name: '엘리베이티드 파이크 푸시업', nameEn: 'elevated pike push-up', progression: 'handstand', level: 2, kind: 'reps',
    equipment: 'none', range: [5, 10], restSec: 90,
    summary: '발을 의자에 올리고 하는 파이크 푸시업입니다. 물구나무 푸시업에 가까워집니다.',
    steps: ['발을 의자에 올리고 손을 바닥에 짚어 상체를 최대한 수직으로 만듭니다.', '정수리를 손 앞으로 내립니다.', '밀어 올라옵니다.'],
    cues: ['엉덩이를 어깨 위로', '천천히 내려가기'],
    mistakes: ['상체가 기울어 가슴 운동이 됨'],
    muscles: ['어깨', '삼두'],
  },
  {
    id: 'wall-handstand', name: '벽 물구나무 버티기', nameEn: 'wall handstand hold', progression: 'handstand', level: 3, kind: 'hold',
    equipment: 'none', range: [20, 45], restSec: 90,
    summary: '벽을 보고 걸어 올라가 배가 벽을 향한 물구나무로 버팁니다.',
    steps: [
      '벽에 등을 대고 엎드려 손을 짚은 뒤 발을 벽에 대고 걸어 올라갑니다.',
      '손을 벽 쪽으로 옮기며 몸이 최대한 수직이 되게 합니다.',
      '버틴 뒤 같은 방법으로 걸어 내려옵니다.',
    ],
    cues: ['바닥을 밀어 어깨를 귀 옆으로', '배와 엉덩이에 힘', '내려오는 방법부터 연습'],
    mistakes: ['허리가 바나나처럼 휨', '어깨가 무너짐'],
    muscles: ['어깨', '삼두', '코어'],
  },
  {
    id: 'wall-hspu', name: '벽 물구나무 푸시업', nameEn: 'wall handstand push-up', progression: 'handstand', level: 4, kind: 'reps',
    equipment: 'none', range: [2, 6], restSec: 150,
    summary: '벽 물구나무 자세에서 머리를 바닥 가까이 내렸다가 밀어 올리는 동작입니다.',
    steps: ['벽 물구나무 자세를 만듭니다.', '팔꿈치를 굽혀 정수리가 바닥 쿠션에 살짝 닿게 내려갑니다.', '밀어 올라옵니다.'],
    cues: ['머리 밑에 쿠션', '처음엔 내려가는 동작만 천천히'],
    mistakes: ['머리를 쿵 부딪힘', '팔꿈치가 옆으로 벌어짐'],
    muscles: ['어깨', '삼두', '상부 승모'],
  },
];

export const WARMUP: { name: string; detail: string }[] = [
  { name: '팔 돌리기', detail: '앞뒤로 각 10회' },
  { name: '손목 풀기', detail: '손바닥·손등 짚고 앞뒤로 흔들기 30초' },
  { name: '고양이-소 자세', detail: '네발 자세에서 등을 둥글게·오목하게 10회' },
  { name: '스캐풀라 푸시업', detail: '팔 편 채 견갑골만 모았다 벌리기 10회' },
  { name: '맨몸 스쿼트', detail: '천천히 10회' },
  { name: '레그 스윙', detail: '앞뒤·좌우 각 다리 10회' },
];

export const byId = (id: string) => EXERCISES.find((e) => e.id === id);

export const progressionExercises = (p: ProgressionId) =>
  EXERCISES.filter((e) => e.progression === p).sort((a, b) => a.level - b.level);

export const progressionName = (p: ProgressionId) => PROGRESSIONS.find((x) => x.id === p)!.short;

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  none: '장비 없음',
  bar: '철봉',
  parallel: '평행봉',
};
