# 우리 가족 삿포로 여행 안내서

2026년 8월 10일~13일, 부모님·오빠·나 총 4명의 삿포로 3박 4일 여행을 위한 모바일 우선 정적 웹사이트입니다.

## GitHub Pages 배포

1. 이 폴더의 **내용 전체**를 GitHub 저장소 루트에 올립니다. `index.html`이 저장소 최상단에 있어야 합니다.
2. GitHub 저장소의 **Settings → Pages**로 이동합니다.
3. **Build and deployment**에서 `Deploy from a branch`를 선택합니다.
4. 브랜치는 `main`, 폴더는 `/(root)`를 선택하고 저장합니다.
5. 배포가 완료되면 GitHub가 제공하는 Pages 주소로 접속합니다.

별도 빌드 도구나 npm 설치가 필요하지 않습니다. 모든 내부 링크는 저장소 하위 경로에서도 작동하도록 상대경로로 작성했습니다.

## 파일 구조

- `index.html` — 여행 개요, 삿포로 시내 행동반경 지도 및 항공편
- `day1.html` — 8월 10일 삿포로 도착
- `day2.html` — 8월 11일 오타루 및 일본 산의 날 안내
- `day3.html` — 8월 12일 비에이·후라노 프리미엄 투어와 지도
- `day4.html` — 8월 13일 귀국 및 자료 출처
- `404.html` — 잘못된 주소 접근 시 개요 페이지 안내
- `assets/css/style.css` — 공통 디자인
- `assets/js/app.js` — 글자 크기, 메모, 체크리스트, 프리미엄 투어 지도 기능
- `assets/images/` — 여행지 사진
- `.nojekyll` — GitHub Pages에서 정적 파일을 그대로 배포

## 8월 11일 공휴일 표기

2026년 8월 11일은 화요일이지만 일본의 법정 공휴일인 **산의 날(山の日)**입니다. 산의 날은 요일제가 아니라 매년 8월 11일로 정해진 공휴일입니다.

공식 출처: 일본 내각부 「国民の祝日」について  
https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html

## 기능과 유의사항

- 개요 페이지에는 삿포로역–오도리역–스스키노역과 삿포로 그랜드 호텔 위치를 표시합니다.
- 모바일 하단 메뉴로 개요와 일자별 페이지를 이동합니다.
- A− / A＋로 글자 크기를 조절할 수 있습니다.
- 체크리스트와 메모는 같은 브라우저의 로컬 저장소에 보관됩니다.
- 8월 12일 페이지에는 예약이 확정된 프리미엄 일정만 표시됩니다.
- 개요의 시내 행동반경은 정적 지도 이미지(`assets/images/sapporo-city-map.jpg`)로 표시되어 인터넷 없이도 보입니다. 8월 12일 투어 지도는 Leaflet과 OpenStreetMap을 사용하고, 연결되지 않으면 간이 노선도가 표시됩니다.
- 일정, 영업시간, 교통편은 현지 사정에 따라 달라질 수 있으므로 출발 직전에 재확인하세요.

## 사진 출처와 라이선스

- Blue Pond — Choi2451, CC BY-SA 3.0
- Shirahige Falls / Farm Tomita — RJD, CC BY 3.0
- Shikisai-no-Oka — yoppy, CC BY 2.0
- Otaru Canal — Sho Horiuchi, CC BY-SA 3.0
- Odori Park — redlegsfan21, CC BY-SA 2.0
- New Chitose Airport — Hykw-a4, CC BY-SA 3.0
- Otaru Canal (day2 스팟 카드) — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_10040.html
- Otaru Music Box Museum — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_10110.html
- LeTAO 본점 — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_10018.html
- 스스키노 거리 (day1) — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_10009.html
- 오도리 공원 (day1 스팟 카드) — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_10004.html
- 삿포로 TV 타워 (day1) — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_10011.html
- 홋카이도청 구 본청사 (day1) — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_11185.html
- 홋카이도 대학 (day1) — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_10013.html
- 삿포로 맥주 박물관 (day1) — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_10025.html
- 나카지마 공원 (day1) — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_10058.html
- 니조시장 (day1) — 비지트 홋카이도 https://www.visit-hokkaido.jp/kr/spot/detail_10002.html

상세 원본 링크는 기존 안내서의 자료 출처 섹션과 각 사진 설명을 참고하세요.
