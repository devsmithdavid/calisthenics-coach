# 캘리 코치 (calisthenics-coach)

개인용 캘리스데닉스(맨몸 운동) 트레이닝 앱입니다. 휴대폰 홈 화면에 설치해서 오프라인으로 쓰는 웹앱(PWA)이고, 결제나 계정이 없습니다.

## 기능

- **수준 진단**: 처음 실행할 때 목표, 운동 요일, 장비, 푸시업·턱걸이·스쿼트·플랭크 실력을 물어보고 시작 단계를 정합니다.
- **단계별 운동 사전**: 푸시, 풀, 딥스, 하체, 코어, 물구나무 6개 계열, 35개 동작. 동작마다 하는 방법, 자세 포인트, 흔한 실수, 쓰는 근육, 영상 검색 링크가 있습니다.
- **자동 진행 (더블 프로그레션)**: 모든 세트에서 목표 범위의 최댓값을 채우면 다음 단계로 올라가고, 두 번 연속 최솟값에 못 미치면 한 단계 내려갑니다. 장비가 없는 동작은 건너뜁니다.
- **운동 진행 화면**: 워밍업 체크리스트, 세트별 횟수 기록, 버티기 타이머, 휴식 타이머(소리·진동), 화면 꺼짐 방지, 새로고침해도 이어하기.
- **기록**: 주간 운동 횟수와 단계 변화 그래프, 지난 운동 목록.
- **AI 코치 (Claude)**: 본인 Anthropic API 키를 넣으면 기록을 보고 조언하고, 원하면 단계와 일정을 직접 바꿔 줍니다. 키는 기기에만 저장되고 Anthropic API로만 전송됩니다.
- **백업**: 기록을 JSON으로 내보내고 불러올 수 있습니다.

## 개발

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 에 빌드
npm run preview  # 빌드 결과 미리보기
```

기술 스택: React 19, TypeScript, Vite, MUI (Material 3 스타일 테마), vite-plugin-pwa, Recharts, Anthropic TypeScript SDK.

데이터는 모두 브라우저 localStorage(`cc.state.v1`)에 저장됩니다.

## 배포

`main`에 푸시하면 GitHub Actions가 빌드해서 `gh-pages` 브랜치에 올리고, GitHub Pages(Source: Deploy from a branch → gh-pages / root)가 https://devsmithdavid.github.io/calisthenics-coach/ 로 서빙합니다. 빌드 결과는 상대 경로(`base: './'`)와 해시 라우팅을 써서 어느 경로에 올려도 동작합니다.

## 휴대폰에 설치

- **안드로이드 (Chrome)**: 배포 주소를 열고 메뉴 → "홈 화면에 추가" 또는 "앱 설치".
- **아이폰 (Safari)**: 공유 버튼 → "홈 화면에 추가".

## 주의

운동 중 관절에 날카로운 통증, 어지러움, 가슴 통증이 있으면 바로 멈추고 전문가와 상담하세요.
