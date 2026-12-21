# 웹 및 Figma 화면 제작 절차

"이 화면을 디자인해 줘", "Figma 화면을 웹으로 만들어 줘", "업무 화면 예시를 만들어 줘" 같은 요청을 받았을 때 이 저장소를 어떻게 참조하고 무엇을 만드는지 정리한 문서입니다. 이 저장소 안에서 만들 때와, 이 라이브러리를 설치한 다른 프로젝트(Vue·React, 디자이너 템플릿)에서 만들 때를 모두 다룹니다.

[AGENTS.md](AGENTS.md)의 공통 지침과 [CLAUDE.md](CLAUDE.md)의 기존 규칙이 이 문서보다 우선합니다. 이 문서는 그 규칙을 화면 작업 순서로 풀어 쓴 것입니다.

## 0. 한눈에 보기

1. **읽기**: `AGENTS.md` → `WORKLOG.md` → `CLAUDE.md` → `README.md`(클래스 규칙) → 쓸 컴포넌트의 README → `designQA/patterns.md`
2. **입력 확인**: Figma 링크인지, 캡처·설명인지. 화면 폭(데스크톱 1200~1920 인지). 사용자 승인이 필요한 것은 만들기 전에 묻는다 (3절)
3. **뼈대**: Screen 틀(Header · LNB · Page Header · 본문 · Footer)부터 놓는다 (4절)
4. **부품**: 라이브러리 클래스만 쓴다. 없으면 정해진 순서로 만든다 (5·6절)
5. **검증**: `npm run build`, `npm run qa`, 브라우저 확인 (8절)
6. **전달**: 미리보기 페이지, 필요한 경우 standalone과 아티팩트, 작업 브랜치 → PR, `npm run security`, `WORKLOG.md` (9절)

## 1. 먼저 읽을 것

| 순서 | 파일 | 왜 |
|---|---|---|
| 1 | [AGENTS.md](AGENTS.md) | 공통 작업 기준, 자체 QA, 교차 검토 |
| 2 | `WORKLOG.md` | 이미 내린 결정. 뒤집으려면 사용자에게 먼저 묻는다 |
| 3 | `CLAUDE.md` | 빌드와 토큰 사용 규칙 |
| 4 | `README.md` "클래스 규칙" | 색·글자·간격·반경·그림자 클래스 이름 짓는 법 |
| 5 | `tailwind/<컴포넌트>/README.md` | 화면 틀 컴포넌트의 구조, 마크업, 승인 사항 |
| 6 | `designQA/patterns.md` | 한글 줄바꿈·넘침·높이 어긋남 같은 실제로 났던 문제와 처방 |
| 7 | `reports/figma-token-diff.md` | Figma 와 토큰이 다른 곳. 화면에서 같은 차이를 만나면 여기 기준을 따른다 |
| 8 | `docs/screens/screen-dense/index.html`, `docs/patterns/screen.html` | 공통 화면 조립 예시 |

### HANDOFF 기준 구성

구성과 변형을 나누는 참고 기준은 2026-11-19 HANDOFF 생성본([`docs/handoff.html` @ `ae7e48c`](https://github.com/lorenzinisignal/DS_design/blob/ae7e48c9041aa9fe4d55a07eec708b8f5cc54399/docs/handoff.html))이다. 화면을 만들 때 쓰는 값과 동작은 main에 병합된 현행 라이브러리를 따른다. 그 뒤 승인된 변경(예: 페이지네이션 현재 항목 색, Breadcrumb 자동 구분자, compact 표 버튼)이 반영돼 있다. 9절의 `docs/handoff.html`은 현행 라이브러리로 다시 만든 전달용 산출물이다. 라이브러리에 없는 자산은 6절 절차와 사용자 승인을 거친다. 위 층은 아래 층만 조립하고, 값은 토큰에서만 가져온다.

| 층 | 구성 | 위치 |
|---|---|---|
| 1. 토큰 | 색·글자·그림자·모서리, 그리드 A·B, 컨트롤 높이 20/24/28 | `tokens/`, `tailwind/theme.css`, `tailwind/components/layout.css` |
| 2. 컴포넌트 | 버튼, 입력 7종, 표시 6종(DataTable 포함), 알림·겹침 6종, 배치 4종 | `tailwind/components/` |
| 3. 패턴 | Header, LNB, Page Header, Filter Zone, PageTabs, Footer, Form, Screen | `tailwind/<패턴>/`, [패턴 색인](docs/patterns/README.md) |
| 4. 템플릿 | 조회, 등록 폼 | [조회 템플릿](docs/templates/query/README.md), [등록 폼 템플릿](docs/templates/form/README.md) |
| 샘플 화면 | 고밀도 업무 화면(주문 조회), 설비 점검 등록 두 구현(블라인드 비교, 공통 명세 `docs/screens/equipment-inspection/screen.yaml`) | `docs/screens/screen-dense/`, `docs/screens/equipment-inspection-claude/`, `docs/screens/equipment-inspection-chatgpt/` |

| 템플릿 | 상태 | QA |
|---|---|---|
| 조회 | 있음. HANDOFF 고밀도 샘플 수준으로 보완(LNB·경로, 빠른 기간·상세 조건, 정렬·행 선택·일괄 작업, 결과 상태, 상세, 번호형 페이지 이동) | [HTTP 데이터 화면 검사](designQA/README.md#데이터-화면과-http-검사) |
| 등록 폼 | 있음. 거래처 등록 예시(필수·형식 검사, 오류 요약, 저장 중·완료, 변경 후 취소 확인) | 레이아웃 QA, `?state=invalid·saving·saved` 브라우저 확인 |
| 상세, 대시보드 | 보류. HANDOFF에 근거가 없어 실제 PRD가 생길 때 정한다 | — |

## 2. 입력 받기

**Figma 링크를 받으면**

- Figma 토큰이 네트워크 시크릿으로 등록된 클라우드 환경("Figma")에서 작업한다. 기본 환경이면 프록시 403 이 난다. 방법은 `WORKLOG.md` 「2026-12-12 이전 요약」의 2026-11-18 "Figma 읽는 방법".
- 노드 JSON(`/v1/files/{key}/nodes?ids=…`)으로 실측값을 읽고, 그림(`/v1/images/{key}?ids=…`)으로 전체 모양을 본다.
- 받은 JSON·그림은 저장소 밖(예: 홈 아래 권한 700 폴더)에 두고 작업 뒤 지운다. **Figma 주소·파일 키·토큰은 저장소·커밋·PR·아티팩트에 남기지 않는다.**

**캡처·말로 된 설명을 받으면**

- 화면에 보이는 영역을 Screen 틀(4절)에 대응시키고, 비어 있는 값은 라이브러리 기본값을 쓴다. 추측한 값은 결과 보고에 "추정"으로 적는다.

**어느 쪽이든**

- 메뉴·시스템·사용자·회사 이름, 사내 데이터는 일반 용어로 바꾼다 (System Name, Menu 1, 항목 1, User Name, Company). 예시 데이터는 지어낸 값으로.
- 데스크톱 업무 화면이 기본이다(최소 1200, 최대 제한 없음·선택 1920). 모바일 대응이 필요하면 먼저 묻는다.

## 3. 만들기 전에 사용자에게 물을 것

다음은 혼자 정하지 않는다. 화면을 만들기 전에 한 번에 묶어서 묻고, 권장안을 첫 번째로 둔다.

| 상황 | 예 |
|---|---|
| 명암비 미달 (글자 4.5:1, 아이콘·테두리·포커스 3:1) | 라이브러리 값 그대로면 미달. 이 화면에만 수정값을 쓸지 |
| 토큰·팔레트에 없는 색이 꼭 필요 | Figma 의 팔레트 밖 색. 가장 가까운 토큰으로 맞출지, 디자이너 확인으로 남길지 |
| Figma 안에서 값이 서로 다름 | 설명 문구와 실제 컴포넌트가 다름 (예: Page Header 배경) |
| 이미 확정된 화면·컴포넌트를 바꿔야 함 | `docs/screens/screen-dense/index.html`, 병합된 컴포넌트의 값 |
| 화면 전용으로 만든 부품을 라이브러리에 올릴지 | 두 화면 이상에서 같은 것이 필요해진 경우 |
| 결과물 위치·브랜치 방식이 불분명 | 새 페이지인지, 기존 페이지 수정인지, 브랜치 하나인지 |

이미 정해진 것(`WORKLOG.md`, 각 README "사용자 승인" 항목)은 다시 묻지 않고 따른다.

## 4. 화면 뼈대: Screen

화면 틀 컴포넌트는 기본 묶음(`tailwind/index.css`)에 들어 있지 않다. 필요한 것만 불러온다.

```css
@import "@lorenzinisignal/design/tailwind";
@import "@lorenzinisignal/design/tailwind/screen";
@import "@lorenzinisignal/design/tailwind/header";
@import "@lorenzinisignal/design/tailwind/lnb";
@import "@lorenzinisignal/design/tailwind/pageheader";
@import "@lorenzinisignal/design/tailwind/footer";
@import "@lorenzinisignal/design/tailwind/form";
```

이 저장소의 `docs/docs.css`는 화면 틀 CSS를 모두 불러온다. 미리보기에서 `docs/ds.css`의 상대 경로를 사용한다. 예를 들어 `docs/templates/query/index.html`에서는 `../../ds.css`다.

```html
<div class="scr">                                   <!-- 최소 1200. 최대 1920 이 필요하면 .is-capped -->
  <header class="hd">…</header>                     <!-- tailwind/header/README.md. 2단은 class="hd is-2row" (README 9절) -->
  <div class="scr-body">
    <aside class="lnb">…</aside>                     <!-- 선택. tailwind/lnb/README.md -->
    <div class="scr-page">
      <header class="ph has-filter">…</header>       <!-- 스크롤해도 위에 고정. tailwind/pageheader/README.md -->
      <div class="scr-contents">
        <div class="ds-container-fluid">             <!-- 그리드 A: 왼쪽 정렬, 가변폭 -->
          <div class="ds-grid">                      <!-- 12칸. col-span-* 으로 나눈다 -->
            <section class="col-span-8 panel">…</section>
            <aside class="col-span-4 panel">…</aside>
          </div>
        </div>
      </div>
      <nav class="pt">…</nav>                        <!-- 선택. 열린 화면 탭, Page 맨 아래에 고정. tailwind/pagetabs/README.md -->
    </div>
  </div>
  <footer class="ft is-cozy">…</footer>             <!-- tailwind/footer/README.md -->
</div>
```

- 그리드 B(가운데 정렬, 고정폭 1180)는 `.ds-container-fixed`. 한 화면에는 한 가지만 쓴다.
- 각 컴포넌트의 전체 마크업은 `docs/patterns/<컴포넌트>.html` 을 본뜬다. 실제 업무 화면으로 조립한 예시는 `docs/screens/screen-dense/index.html`(조회 조건·결과 표·대화상자·알림까지), 틀만 조립한 예시는 `docs/patterns/screen.html`.
- Header 가 없는 팝업·단독 페이지는 `.scr` 없이 `.ds-container-*` 부터 시작해도 된다.

## 5. 부품 고르기

필요한 것이 있으면 아래 클래스를 쓴다. 새로 만들기 전에 여기에 있는지 먼저 본다.

| 필요 | 클래스 | 어디 |
|---|---|---|
| 버튼 | `btn` + `btn-brand` · `-secondary` · `-danger` · `-warning` · `-ghost` · `-ghost-link` · `-success` · `-info`, 크기 `btn-sm`(20) / 기본(24) / `btn-lg`(28), 아이콘만 `btn-icon` | `components/button.css` |
| 입력 | `input`, `textarea`, `search-field`, `select` (각 `-ghost`, `-sm`, `-lg`) | `components/field.css` |
| 선택 컨트롤 | `choice`(체크박스·라디오), `switch`(`-sm`, `-lg`) | `components/field.css` |
| 입력 아래 문구 | `field-message` (`is-invalid`, `is-valid`, `is-emphasized`) | `components/field.css` |
| 제목 + 내용 배치 | `fm`, `fm-group`, `fm-title`, `fm-content` (수평 `fm is-horizontal is-sm·is-lg`, 제목 칸 고정 `is-label-fixed`, 선택 줄 `fm-row is-choices`) | `form/` |
| 표 | `datatable` (고밀도 `is-compact`, `is-bordered`, `is-striped`). 선택 열 `datatable-select`, 정렬 `th[aria-sort] > .datatable-sort`, 숫자 `is-num`, 합계 `tfoot`, 고정 머리글·열 `is-sticky` + `is-pinned`(`--dt-pin-left`)·`is-pinned-edge` | `components/display.css` |
| 탭 · 경로 · 쪽 이동 | `tabs` + `tab`, `breadcrumb`, `pagination` + `pagination-item` | `components/display.css` |
| 표시 | `badge`(`-brand` · `-success` · `-info` · `-warning` · `-danger`), `tag` | `components/display.css` |
| 알림 | `alert`(색 변형), `toast`(`-success` · `-fail` · `-warning`), `popover`, `tooltip` | `components/overlay.css` |
| 아이콘 | `icon`(`icon-sm`·`icon-xs`) + 페이지에 복사한 `<symbol>`. 원본과 목록은 [`tailwind/icons/`](tailwind/icons/README.md) | `components/icon.css` |
| 대화상자 | `backdrop` + `modal`(`-xs` · `-sm` · `-md`) + `modal-header` · `-body` · `-footer` | `components/overlay.css` |
| 진행 | `spinner`(`-xs` ~ `-xl`) | `components/overlay.css` |
| 틀 · 구분 | `panel` + `panel-header` · `-body` · `-footer`, `divider`, `divider-vertical` | `components/layout.css` |
| 결과 머리줄 | `panel-header` 안 `panel-heading`(`panel-title` + `panel-meta`) + `panel-actions`. 상태 배지는 의미로 고른다([결과 영역 패턴](docs/patterns/result.html)) | `components/layout.css` |
| 결과 상태 | 표 자리에 `result-state`(+ `-icon`·`-title`·`-desc`·`-actions`, 오류 `is-error`) | `components/layout.css` |
| 상세 이름/값 | `dl.desc-list` (+ `is-table`, `is-cols-2`) | `components/display.css` |
| 열린 화면 탭 | `pt` + `pt-list` > `pt-tab`(`pt-tab-btn` + `pt-close`) + `pt-controls` > `pt-btn`, 목록 `pt-menu`. 저밀도는 `is-lg` | `pagetabs/` |
| 조회 조건 | Page Header 의 `ph-filters` + `ph-field`. 넓은 상자 `is-wide`, 빠른 기간 `ph-presets`, 상세 조건 `is-detail` + `ph-detail-toggle` | `pageheader/` |
| 조회 조건 유형 | `fz` 안에 블록을 쌓는다: 필드 1~4개 단일 행(`fz-row` + `ph-actions`, 즉시 실행형은 `fz-chips`), 5개 이상 다행 격자(`fz-row.is-more` + `fz-actions`), 좌측 레이블 섹션(`fz-section`), 쿼리 빌더(`fz-builder` > `fz-rule`), 스코프 리스트(`fz-scope` > `fz-pane`, 맨 아래). 미지정은 「전체」, "선택하세요" 금지 | `filterzone/` |

**값은 토큰 클래스로만** 쓴다 (`README.md` "클래스 규칙").

- 색: `text-primary`, `bg-surface-primary`, `border-line-quaternary` 처럼 이름 있는 토큰. Tailwind 기본 색(`text-gray-500`의 Tailwind 값)은 지워져 있다. `bg-[#…]` 같은 임의 값 금지.
- 글자: `text-label-*`, `text-body-*`, `text-heading-*` (크기·줄 높이·굵기 한 번에). `text-sm` 같은 Tailwind 기본은 동작하지 않는다.
- 간격: Tailwind 기본 규칙(1단위 = 4px). 8px → `p-2`, 6px → `p-1.5`. `p-[7px]` 같은 임의 값 금지.
- 반경 `rounded-xs ~ xl`, 그림자 `shadow-xs ~ xl`, 쌓임 `z-dropdown` · `z-sticky` · `z-modal` 등.

## 6. 라이브러리에 없을 때

1. **라이브러리에 같은 용도의 값·컴포넌트가 있으면 그것** (Figma 와 달라도). 밝은 배경용 값을 어두운 배경에 옮기지는 않는다.
2. **없으면 Figma 실측으로 새로** 정한다. 색은 팔레트 단계(`--color-gray-750` 등)를 참조하고, 반투명이 필요하면 `color-mix(…)` 로 투명도만 더한다. 새 hex 금지.
3. **한 화면에서만 필요하면** 그 페이지의 유틸리티 클래스로 처리한다 (예: 표 고정 열 `[&_th]:sticky`). 라이브러리 CSS 는 고치지 않는다.
4. **여러 화면에서 필요해지면** 라이브러리에 올릴지 사용자에게 묻는다. 올린다면 기존 컴포넌트는 `tailwind/components/`, 화면 틀은 `tailwind/<이름>/` 에 Header·LNB 와 같은 형식(CSS · `<이름>.tokens.json` · README · `docs/patterns/<이름>.html`)으로 만든다.
5. Figma 와 토큰이 달라 결정한 것은 `reports/figma-token-diff.md` 에, 화면별 결정은 결과 보고와 `WORKLOG.md` 에 남긴다.

## 7. 글자와 배치 규칙 (한글 업무 화면)

`designQA/patterns.md` 의 원칙을 그대로 따른다.

- **글자는 줄바꿈하지 않고 묶음이 줄바꿈한다.** 버튼·배지·라벨·제목·건수는 `whitespace-nowrap`. 한글은 음절마다 줄이 바뀌어 세로로 쌓인다.
- **줄어드는 글자는 말줄임 + 전체 값.** 메뉴명·경로·사용자명은 `min-w-0 truncate` 와 `title`.
- **고정 높이 대신 최소 높이.** 내용이 줄바꿈될 수 있는 막대는 `min-h-*`.
- 필드 묶음은 `flex-wrap` 이나 자동 채움 그리드로. 12칸 고정 `col-span` 은 1440 에서만 맞기 쉽다.
- 표는 기준 열 고정, 행 높이 통일, 긴 값은 말줄임.

## 8. 검증

| 순서 | 명령·방법 | 통과 기준 |
|---|---|---|
| 1 | `npm run build` | 빌드가 완료되고 등록된 standalone이 생성됨. 입력·미리보기·컴포넌트 변경 시 handoff도 재생성 |
| 2 | `node designQA/qa-layout.cjs docs/patterns/<화면>.html 1200,1280,1366,1440,1600,1920` | 넘침·말줄임 없는 잘림·영역 벗어남·줄바꿈·높이 어긋남·겹침(고정 요소·메뉴·대화상자) 0건. 화면에 `data-qa-expand`, `data-qa-grid`, `data-pin`, `data-qa-open`, `data-qa-modal` 을 붙여 둔다 (`designQA/README.md`) |
| 2a | `node designQA/qa-layout.cjs http://localhost:8080/templates/query/ 1200,1920` | `npm run preview` 실행 후 ES 모듈 화면을 검사한다. 초기 데이터와 `?state=empty`를 별도로 확인한다 |
| 3 | `npm run qa` | 기존 고밀도 화면(`docs/screens/screen-dense/index.html`)이 깨지지 않음 (라이브러리 CSS 를 고쳤을 때 필수) |
| 4 | 브라우저(Playwright)로 열기 | 1920 · 1440 · 1200 에서 눈으로 확인, 열고 닫는 동작, 콘솔 오류 0 |
| 5 | 명암비 | 쓴 글자·배경 조합을 `theme.css` 값으로 계산. 미달은 3절대로 승인받은 것만 남는다 |

**지적이 나오면 정리까지 마치고 끝낸다** (사용자 지시). "남은 일"로 넘기지 않는다.

1. 지적마다 원인을 찾는다: 실제 문제인지(화면·컴포넌트), 점검 스크립트의 오탐인지.
2. 실제 문제는 고친다. 컴포넌트 CSS 를 고쳤으면 `npm run qa` 와 다른 화면도 다시 돌린다.
3. 오탐은 `designQA/qa-layout.cjs` 를 고치거나(모든 화면에 해당하는 계산 실수) 마크업을 바로잡는다(`sr-only`, 표 구조 등). 지적을 무시하거나 점검 항목을 끄지 않는다.
4. 0건이 될 때까지 다시 돌린다. Figma 값이라 디자이너 결정 없이 못 바꾸는 것만 결과 보고에 "디자이너 확인"으로 남긴다.
5. `designQA/history.md` 에 계기·찾은 것·처방·결과를 적는다.

점검이 살아 있는지도 본다: 0건이 나오면 일부러 깨뜨린 버전으로 한 번 돌려 잡히는지 확인한다.

- 컴포넌트 미리보기(`docs/patterns/<컴포넌트>.html`)도 0건으로 맞춘다. 설명용 표는 칸을 줄바꿈하지 않고 표 안에서 가로로 넘기고(`white-space: nowrap`, 행 높이 고정), 상태표의 이름표는 컴포넌트 칸 밖의 별도 칸에 둔다.
- 화면에 보이지 않는 이름표는 인라인 스타일이 아니라 `sr-only` 클래스로 숨긴다. 점검 스크립트가 `.sr-only` 만 건너뛴다.
- 넓은 글꼴(Windows 맑은 고딕 흉내) 조건에서 잘리는 것도 실제 문제다. 상자 폭이 Figma 값이라 못 늘리면 결과 보고에 남긴다.

## 9. 결과물과 전달

**이 저장소에서 만들 때**

- 업무 화면은 `docs/screens/<화면 ID>/`에 두고 화면 전용 자산과 `screen.yaml`을 함께 관리한다. 단일 파일용 생성기는 등록한 미리보기에 CSS를 내장한다. 외부 JS를 쓰는 조회 템플릿과 LOT 화면은 로컬 HTTP로 확인한다.
- 아티팩트로 보여 줄 때는 standalone 사본에서 **전용 글꼴 이름을 지운** 파일을 게시한다 (회사를 짐작할 수 있는 말). 아티팩트는 본인만 보이는 상태로 시작한다.
- 브랜치: 작성 AI가 사용하는 작업 브랜치에 올리고 `main` 에는 직접 올리지 않는다. 사용자가 PR 로 병합한다.
- 올리기 전 `npm run security`, 결과를 한 줄로 알린다.
- `WORKLOG.md` 맨 위에 항목을 추가하고, 화면에서 정한 것을 사용자에게 리포트한다: 라이브러리 값으로 바꾼 것 / 새로 만든 것 / 승인 사항 / 디자이너 확인이 필요한 것 / 검증 결과.

**다른 프로젝트(Vue·React, 디자이너 템플릿)에서 만들 때**

그 프로젝트의 Claude 는 이 저장소의 `CLAUDE.md` 를 읽지 못한다. 그 프로젝트 `CLAUDE.md` 에 아래를 넣어 두면 같은 기준으로 동작한다.

```markdown
## 화면을 만들 때 (디자인 시스템)

- 스타일은 `@lorenzinisignal/design` 만 쓴다. `src/main.css`:
  `@import "@lorenzinisignal/design/tailwind";` 와 필요한 화면 틀
  (`/tailwind/screen`, `/header`, `/lnb`, `/pageheader`, `/filterzone`, `/pagetabs`, `/footer`, `/form`).
- 클래스·구조는 `node_modules/@lorenzinisignal/design/` 의 `README.md` "클래스 규칙",
  `tailwind/<컴포넌트>/README.md`, 절차는 `SCREENS.md` 를 따른다.
- 토큰 클래스만 쓴다. 임의 색(`bg-[#…]`)·임의 px(`p-[7px]`)·Tailwind 기본 글자 크기(`text-sm`) 금지.
- 라이브러리에 같은 용도의 클래스가 있으면 그것, 없으면 이 화면 안에서 유틸리티로 처리하고
  라이브러리 추가가 필요하면 사용자에게 묻는다. 라이브러리 패키지 파일은 고치지 않는다.
- 한글 글자는 줄바꿈하지 않는다(`whitespace-nowrap`), 줄어드는 글자는 `truncate` + `title`.
- 명암비 미달, 토큰에 없는 색, Figma 안의 불일치는 만들기 전에 사용자에게 묻는다.
- 메뉴·회사·사용자 이름과 사내 데이터는 예시 문구로 바꾸고, 토큰·Figma 주소를 커밋하지 않는다.
```

- 패키지에는 `tailwind/`(컴포넌트별 README 포함), `tokens/`, `README.md`, `SCREENS.md` 가 들어 있어 설치한 프로젝트에서도 읽을 수 있다. `designQA/`, `docs/`, `reports/` 는 들어 있지 않으니 필요하면 GitHub 저장소를 본다.
- 개발 이관(Vue·React)은 마크업의 클래스를 그대로 옮기고, 열고 닫기 같은 동작만 컴포넌트로 감싼다.
- Figma Make 처럼 HTML 을 받아 React 로 바꾸는 도구에는 현행 라이브러리로 생성한 `docs/handoff.html` 하나를 넘긴다(1절의 `ae7e48c` 참고본이 아니다). 토큰·컴포넌트·레이아웃·동작이 모두 들어 있고, 요소마다 `data-component` 로 React 이름이 붙어 있다.

## 10. PRD에서 Figma 화면 제작

1. PRD에서 업무, 사용할 템플릿, 주요 사용자 행동, 정보 우선순위와 기본·로딩·빈 결과·오류 상태를 확인한다. 밀도는 HANDOFF에 있는 변형(표 `is-compact`, Footer Compact·Cozy) 안에서 고른다. 예시 데이터에는 가상 값을 사용한다.
2. GitHub의 승인 커밋에서 토큰 카탈로그, 컴포넌트 정의, 화면 틀 README와 핸드오프를 찾는다. Figma에서 같은 역할의 Variables, Styles, Components, Patterns, Templates를 확인한다. 차이는 `reports/figma-token-diff.md`에 기록하고 임의 보정하지 않는다.
3. 기존 Templates·Patterns와 실제 Instances를 조립하고 Auto Layout을 적용한다. 가능한 속성에는 Variables와 Styles를 연결한다. 기존 자산으로 해소할 수 없는 갭만 외부 공식 문서에서 조사한다. 검색에 내부 정보를 넣거나 외부 시각 스타일을 그대로 가져오지 않는다.
4. 화면과 신규 후보의 담당 영역을 확인한다. 아래 착수 조건을 모두 충족한 뒤 Figma를 편집하고, 작업 영역과 승인 자산을 구분한다. Figma 변경 및 복구 기록은 권한 있는 비공개 공간에서 별도로 관리한다.
5. 신규 후보는 Design Lab에서 자체 QA 및 독립 검토를 거친 뒤 사용자가 승인한 항목만 정식 라이브러리에 반영한다. Figma 배포와 GitHub PR 병합은 각각 승인 여부를 확인한다. Figma 공유 권한은 임의로 바꾸지 않는다.

### 후속 구축 순서 및 수용 기준

DS-02를 포함한 Figma 편집 단계의 착수 조건은 다음과 같다.

- 사용자가 승인된 비공개 채널에서 대상 DSDS 파일을 확정한다.
- 확정한 파일의 기존 페이지와 역할을 목록화한다.
- 편집 전 이름을 붙인 버전이나 승인된 복구 지점을 확보한다.

조건이 하나라도 미확인이면 편집을 보류하고 사용자 결정을 받는다. 파일 링크와 키는 승인된 비공개 채널에서만 다룬다.

HANDOFF 페이지는 착수 조건이 아니다. 그 내용은 승인된 토큰(Foundations), 컴포넌트, 패턴, 템플릿으로 옮겨 관리한다. 네 영역이 모두 승인되어 준비되면 복구 지점을 확보한 뒤 HANDOFF 페이지를 삭제할 수 있으며, 그 전까지 있으면 수정하지 않는다. GEMINI 페이지는 참고 자료이며 관리·보존 대상이나 착수 조건으로 다루지 않는다(2026-12-12 사용자 결정).

단계별로 기존 페이지의 이름과 실제 역할을 대조한다. 같은 역할의 페이지를 재사용하고, 부족한 역할만 Foundations, Components, Patterns, Templates, Design Lab, Product Design, QA & Review 순서로 보완한다. 라이브러리 대상과 작업 후보는 승인 상태로 구분한다.

| 단계 | 대상 및 실행 | 수용 기준 |
| --- | --- | --- |
| DS-02 Foundations | 원본·승인 확장 토큰, 카탈로그와 Figma 로컬 자산 인벤토리를 고정한다. Primitive와 Semantic 컬렉션으로 매핑하고 Typography·Effect Styles를 연결한다. | 착수 조건을 충족하고 Light 모드의 승인 대상마다 이름·값·타입·Alias를 대조한다. 미승인 명암비 제안은 Variables에 넣지 않으며, 대표 노드에서 실제 Binding을 확인한다. 중복 및 누락을 식별하고 미승인 차이는 별도 기록한다. |
| DS-03 Components | 기본 컴포넌트 CSS와 별도 화면 틀 정의를 전수 목록화한다. 기존 자산을 재사용하고 Component Set·Variant·Properties와 상태 예시를 구성한다. | 목록의 각 항목에 구현 위치 또는 미해결 사유가 있다. 실제 Instance에서 속성, 기본·상호작용·비활성 등 해당 상태, Auto Layout, Variable·Style 연결 및 20/24/28px 컨트롤을 확인한다. |
| DS-04 Patterns & Templates | HANDOFF의 Header, LNB, Page Header, Footer, Form, Screen과 고밀도 샘플에서 정의한 패턴을 조립한다. 템플릿은 조회와 등록 폼을 만든다. 상세·대시보드는 PRD가 생길 때 정한다. | 조회·등록 폼 템플릿으로 대표 업무를 수행할 수 있다. 재사용 Instance, 밀도, 크기 변경 및 해당 상태를 검증한다. |
| DS-05 LOT 이력 조회 PoC | 조회 조건, LOT 이력 표와 상세 진입, 결과 상태가 있는 PRD로 화면을 제작한다. 가상 데이터를 쓰고, 부족한 자산만 Design Lab 후보로 기록한다. | PRD의 핵심 행동과 기본·로딩·빈 결과·오류를 재현한다. 재사용 자산, 후보, 불일치와 검증 근거를 추적할 수 있으며 독립 검토 후 사용자가 승인 여부를 결정한다. |
