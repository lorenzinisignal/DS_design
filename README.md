# design

2026 디자인 시스템 토큰과 Tailwind CSS v4 라이브러리입니다. Figma에서 variable2json으로 내보낸 토큰을 한 번 정리해서 Tailwind 테마와 컴포넌트 클래스를 만듭니다.

- 기준: Tailwind CSS 4.3.5, light 모드만 (다크 모드 제외)
- 원본 토큰 값은 그대로 씁니다. 명암비 수정 제안은 라이브러리에 반영하지 않고 [리포트](reports/contrast.md)와 스프레드시트에만 표시합니다.
- 토큰 목록과 검토 표: Google 스프레드시트 "2026 DS 토큰 갭 분석 (Bootstrap 5.3 · Tailwind v4.3)"의 `토큰 전체` 탭

## 구성

값이 흐르는 방향은 한 줄입니다. `tokens/` → `scripts/` → `tailwind/`.

```
tokens/     값의 출처 (사람이 고치는 곳)
scripts/    변환기
tailwind/   라이브러리 결과물 (자동 생성 + 손으로 쓴 CSS)
            header/ lnb/ pageheader/ filterzone/ pagetabs/ footer/ form/ screen/ 는 기본 묶음과 따로 불러오는 화면 틀 컴포넌트
docs/       미리보기 페이지
reports/    검증 리포트와 토큰 차이 기록
designQA/   화면 디자인 QA 가이드·점검표·기록·자동 점검 (npm run qa)
            보안 점검은 scripts/security-check.sh (npm run security)
```

### tokens/ — 값의 출처

| 파일 | 내용 | 고치는 주체 |
|---|---|---|
| `2026_ds.json` | Figma에서 variable2json으로 내보낸 원본. 4,570줄 | Figma에서 다시 내보내 통째로 교체 |
| `extensions.json` | 원본에 없어 새로 만든 토큰(`new` 68개)과 명암비 수정 제안(`proposals` 16개) | 사람이 직접 |
| `catalog.json` | 토큰 458개 전체 목록. 구분·값·참조·CSS 변수·클래스·근거가 한 행씩 | 자동 생성 (고치지 말 것) |

새 토큰을 원본에 섞지 않고 `extensions.json`에 따로 두는 이유는, Figma에서 원본을 다시 내보내도 새 토큰이 지워지지 않게 하기 위해서입니다.

### scripts/ — 변환기

| 파일 | 하는 일 |
|---|---|
| `build-tokens.mjs` | 원본 + 확장 → `tailwind/theme.css`, `tokens/catalog.json`, `reports/contrast.md`. alias를 끝까지 따라가고, 이름을 정리하고, px를 rem으로 바꾸고, 명암비를 계산합니다. 깨진 alias·이름 충돌·기준 미달 제안값이 있으면 빌드를 멈춥니다 |
| `export-sheet.py` | `catalog.json` → 스프레드시트용 xlsx |

이름 변환 규칙은 `build-tokens.mjs` 위쪽의 `NS`(네임스페이스 매핑), `RENAMES`(중복 단어 정리), `NAME_FIXES`(오타 보정), `EXCLUDE`(제외 변수)에 모여 있습니다.

### tailwind/ — 라이브러리 결과물

**이 폴더에 Tailwind 자체 코드는 없습니다.** Tailwind 위에 얹는 설정과 컴포넌트 CSS만 있고, 값은 모두 DS 토큰입니다. Tailwind 본체는 쓰는 쪽 프로젝트에서 `npm install tailwindcss`로 따로 설치합니다.

| 파일 | 내용 | 자동 생성 |
|---|---|---|
| `index.css` | 진입점. Tailwind 본체, `theme.css`, `base.css`, `components/index.css` 를 불러옵니다 | 아니오 |
| `theme.css` | `@theme` 토큰 CSS 500줄. 원본과 확장 입력을 사용해 생성합니다 | **예** |
| `base.css` | 본문 글자(14px), 기본 테두리색, 포커스 표시, 링크 색, z-index 유틸리티 | 아니오 |
| `components/button.css` | `btn` (brand·secondary·danger·warning·ghost, 크기 `btn-sm`/기본/`btn-lg` = 20/24/28px), `btn-icon` | 아니오 |
| `components/field.css` | `input`, `textarea`, `select`, `search-field`(각 `-ghost`), `choice`(체크박스·라디오), `switch`, `field-message` | 아니오 |
| `components/display.css` | `datatable`(고밀도용 `is-compact`, 업무 표 변형 `datatable-select`·`datatable-sort`·`is-num`·`is-sticky`·`is-pinned` 포함), `badge`, `tag`, `tabs`, `pagination`, `breadcrumb` | 아니오 |
| `components/overlay.css` | `toast`, `modal`, `backdrop`, `popover`, `tooltip`, `alert`, `spinner` | 아니오 |
| `components/icon.css` | `icon`(`icon-sm`·`icon-xs`). 아이콘 원본은 `icons/icons.svg`, 목록은 `icons/README.md` | 아니오 |
| `components/layout.css` | 그리드, `panel`(머리말·본문·꼬리말, 결과 머리줄 `panel-heading`·`panel-title`·`panel-meta`·`panel-actions`, 결과 상태 `result-state`), `divider` | 아니오 |
| `header/header.css` | **Header** (`hd-*`): 로고 · GNB · 유틸리티 · 드롭다운, 1200~1920px. `index.css` 에 넣지 않은 별도 묶음이라 따로 불러온다 | 아니오 |
| `header/header.tokens.json` | 헤더 토큰 목록(DTCG). 참조 토큰·Figma 실측·상태(일치·라이브러리 값 적용·신규·접근성 적용) | 아니오 |
| `header/README.md` | 헤더 구조, 토큰 매핑, Figma 와 다른 점, 남은 일 | 아니오 |
| `lnb/lnb.css` | **LNB** (`lnb-*`): LNB_Header(일반·탭그룹·검색) · 대그룹 Accordion · 중그룹 Tree · 항목 Item · 접기·폭 조정(200~240px). 별도 묶음 | 아니오 |
| `lnb/lnb.tokens.json` | LNB 토큰 목록(DTCG) | 아니오 |
| `lnb/README.md` | LNB 구조, 들여쓰기·조합 규칙, 토큰 매핑, 승인 사항, 남은 일 | 아니오 |
| `pageheader/` | **Page Header** (`ph-*`): 제목 줄, 조회 조건(줄바꿈), 접기 손잡이, 상단 고정. CSS · 토큰 목록 · README | 아니오 |
| `filterzone/` | **Filter Zone** (`fz-*`): Page Header 안 조회 조건 영역. 유형 블록(단일 행 · 즉시 실행형 칩 · 다행 격자 · 좌측 레이블 섹션 · 쿼리 빌더 · 스코프 리스트)을 쌓고, 필드는 `ph-field` 를 쓴다. pageheader 다음에 불러온다. CSS · 토큰 목록 · README | 아니오 |
| `pagetabs/` | **PageTabs** (`pt-*`): Page 맨 아래(Footer 위) 열린 화면 탭 줄. 기본 24 · `is-lg` 28, 탭 목록 · 빈 영역 · Tab Control(이전·다음·더보기·전체 닫기). CSS · 토큰 목록 · README | 아니오 |
| `footer/` | **Footer** (`ft-*`): Compact 20 · Cozy 28, 오른쪽·가운데 정렬. CSS · 토큰 목록 · README | 아니오 |
| `form/` | **Form** (`fm-*`): 제목과 내용 사이 간격 (수직, 수평, 박스 S/M/L). CSS · 토큰 목록 · README | 아니오 |
| `screen/` | **Screen** (`scr-*`): Header · LNB · Page Header · 본문 · Footer 배치, 최소 1200 · 최대 1920(선택), 그리드 A/B. CSS · 토큰 목록 · README | 아니오 |

컴포넌트 값은 모두 토큰 변수를 참조합니다. 크기·여백·상태는 Figma `DS Design System - UI Library` 를 따랐고, 색은 토큰을 씁니다. 둘의 차이는 `reports/figma-token-diff.md` 에 있습니다. `tooltip`, `alert`, `panel`, `divider`, `btn-success`, `btn-info` 는 Figma 에 없는 것입니다.

`theme.css`의 값이 어디서 왔는지는 세 가지로 나뉩니다.

- **DS 토큰으로 교체**: 색상, 글자 스타일, 모서리 반경, 그림자. Tailwind 기본값은 `--color-*: initial` 같은 줄로 지웠습니다. 그래서 `bg-blue-500`은 Tailwind의 파란색이 아니라 DS의 blue/500(`#45A4DE`)이고, `text-sm` 같은 Tailwind 기본 글자 크기 클래스는 동작하지 않습니다.
- **Tailwind 기본값 유지**: 간격 규칙(1단위 = 4px), 브레이크포인트, 전환 시간, 굵기 이름. 간격은 DS 토큰 값이 모두 이 규칙으로 표현되기 때문에 그대로 두었습니다.
- **새로 만든 값**: success·info 색, 포커스 링, 컴포넌트 높이 등 68개. DS 팔레트 단계를 참조해 만들었습니다.

README와 리포트에서 "원본 값 그대로"라고 할 때의 원본은 Tailwind가 아니라 **Figma 토큰**을 뜻합니다. 명암비 수정 제안을 적용하지 않았다는 의미입니다.

### docs/ — 미리보기·패턴·템플릿

기본 미리보기에서 현재 토큰 값과 수정 제안 사이를 전환할 수 있습니다. [패턴 색인](docs/patterns/README.md)에서 조립 예시를 찾고, [조회 템플릿](docs/templates/query/README.md)에서 필터와 결과 표를, [등록 폼 템플릿](docs/templates/form/README.md)에서 입력·검사·저장 흐름을 확인할 수 있습니다.

| 파일 | 내용 | 자동 생성 |
|---|---|---|
| `index.html` | **현재 토큰 값** 화면. 저장소에 정의된 값 그대로입니다 | 아니오 |
| `proposed.html` | **수정 제안을 적용한** 화면. 맨 위에 제안 16건의 표가 있습니다 | **예** (`index.html`에서 생성) |
| `proposed.css` | 제안값으로 CSS 변수를 덮어쓰는 오버레이 | **예** |
| `standalone.html` | **파일 하나짜리** 화면. CSS가 안에 들어 있어 이 파일만 받아 더블클릭하면 열립니다. 버튼으로 현재 값과 제안을 번갈아 봅니다 | **예** |
| `patterns/header.html` | **Header 미리보기**. 실제 헤더(누를 수 있음) · 상태표 · 드롭다운 · 토큰 표. 폭 1920/1600/1200, 접근성 적용 전 값 비교 | 아니오 |
| `patterns/header.standalone.html` | `patterns/header.html`을 파일 하나로 만든 것 | **예** |
| `patterns/lnb.html` | **LNB 미리보기**. 실제 LNB(펼치기·선택·접기·폭 조정) · 상태표 · 조합 예시 4종 · 토큰 표. 헤더 종류 전환, 접근성 적용 전 값 비교 | 아니오 |
| `patterns/lnb.standalone.html` | `patterns/lnb.html`을 파일 하나로 만든 것 | **예** |
| `patterns/pageheader.html` · `patterns/footer.html` · `patterns/form.html` · `patterns/screen.html` | 각 컴포넌트 미리보기. `patterns/screen.html` 은 Header·LNB·Page Header·Form·Footer 를 한 화면에 조립 | 아니오 |
| `patterns/filterzone.html` | **Filter Zone 미리보기**. 유형 6가지(칩 · 접기 · 섹션 · 쿼리 빌더 · 연쇄 스코프 리스트 동작) · 토큰 표. 단일 파일은 만들지 않는다 | 아니오 |
| `patterns/pagetabs.html` | **PageTabs 미리보기**. 실제 탭 줄(선택·닫기·좌우 이동·더보기·전체 닫기) · 상태표 · 조합 예시 · 토큰 표. 단일 파일은 만들지 않는다 | 아니오 |
| `patterns/result.html` | **결과 영역 패턴**. 결과 머리줄·도구 막대(엑셀·열 설정)·상태 배지 대응·결과 상태·상세 이름/값 | 아니오 |
| 패턴 4개의 `patterns/*.standalone.html` | 위 넷(`pageheader`·`footer`·`form`·`screen`)을 파일 하나로 만든 것. `result.html`은 만들지 않는다(새 단일 파일은 글꼴 선언 줄이 공개용 검사에 새로 잡힌다) | **예** |
| `screens/screen-dense/index.html` | **고밀도 업무 화면 (Screen 조립)**. 주문 조회 업무를 화면 틀 컴포넌트(Screen · Header · LNB · Page Header · Footer)로 조립한 것. 예전 `dense.html` 을 대신하며 `npm run qa` 의 기본 대상. 결과 표·대화상자·알림은 같음. 새 화면을 만들 때 본뜨는 기준 예시 | 아니오 |
| `screens/screen-dense/screen-dense.standalone.html` | `screens/screen-dense/index.html` 을 파일 하나로 만든 것 | **예** |
| `handoff.html` | **핸드오프 정리본 (파일 하나)**. React 변환 가이드(컴포넌트 목록·props·동작), 토큰 전체(theme.css 변수, 카탈로그, 화면 틀 변수), 기본 컴포넌트와 보완 상태, Header·LNB·Page Header·Filter Zone·PageTabs·Footer·Form·Screen, 고밀도 화면 예시, JSON 부록. 요소마다 `data-component`. Figma Make 등에 올려 React 로 옮길 때 쓴다 (`npm run handoff`) | **예** |
| `docs.css` | 미리보기용 입력 CSS (`tailwind/index.css`를 불러오는 한 줄) | 아니오 |
| `ds.css` | `npm run docs`로 만든 결과 CSS | **예** |

`proposed.html`은 `index.html`에서 통째로 생성합니다. 화면을 고칠 때는 `index.html`만 고치고 `npm run tokens`를 돌리세요. 두 벌을 따로 고치면 비교가 되지 않습니다.

`proposed.css`는 `docs/`에만 있습니다. 라이브러리(`tailwind/`)는 원본 값을 그대로 둡니다. 제안을 실제로 반영하려면 `tokens/extensions.json`의 `proposals` 항목을 `new`로 옮긴 뒤 다시 빌드하세요.

### 미리보기 보는 법

**다른 사람에게 보낼 때**는 `docs/standalone.html` 하나만 보내면 됩니다. CSS가 파일 안에 들어 있어 받는 쪽에서 더블클릭만 하면 열리고, 버튼으로 현재 값과 수정 제안을 번갈아 볼 수 있습니다. 저장소를 받을 필요도, 서버를 띄울 필요도 없습니다. (웹폰트만 인터넷에서 가져오고, 없으면 시스템 한글 글꼴로 대체됩니다.)

**저장소에서 직접 볼 때**는 `docs/index.html`을 브라우저로 열면 됩니다. 로컬 서버가 편하면:

```bash
npm run build && npm run preview   # http://localhost:8080
```

서버에서 [Header 패턴](http://localhost:8080/patterns/header.html)과 [고밀도 화면](http://localhost:8080/screens/screen-dense/)을 열 수 있습니다. 이전 고밀도 예시의 이력은 [보관 색인](docs/archive/README.md)에 있습니다.

이 저장소는 사용자 승인에 따라 공개 상태로 운영합니다. 미리보기는 위의 로컬 절차를 사용하세요. GitHub Pages 활성화와 배포 워크플로 실행은 금지합니다.

### designQA/ — 화면 디자인 QA

`docs/`의 화면을 여러 화면 폭(320~1920px)과 글꼴 조건(기본, 넓은 글꼴, 확대 125%)에서 점검하는 방법과 도구입니다. 다음 QA는 [designQA/README.md](designQA/README.md)부터 읽으세요.

| 파일 | 내용 |
|---|---|
| `README.md` | 절차, 점검 조건, 판정 기준 |
| `checklist.md` | QA마다 채우는 점검표 |
| `patterns.md` | 자주 나온 문제의 원인과 처방. 새 화면을 만들 때 먼저 읽기 |
| `history.md` | 1·2차 QA 기록 |
| `qa-layout.cjs` | 자동 점검 (`npm run qa`). Playwright 필요 |

### reports/

| 파일 | 내용 |
|---|---|
| `contrast.md` | 명암비 수정 제안 16건의 현재값·제안값·비율 (자동 생성) |
| [figma-token-diff.md](reports/figma-token-diff.md) | 디자인과 코드 간 토큰·컴포넌트 차이 기록 |

## 화면 만들기

이 라이브러리로 웹 화면을 디자인·구현하는 절차(읽을 문서, 물어볼 것, Screen 뼈대, 부품 고르기, 검증, 전달)는 [`SCREENS.md`](SCREENS.md) 에 있습니다. 패키지에도 들어 있어 설치한 프로젝트에서 `node_modules/@lorenzinisignal/design/SCREENS.md` 로 읽을 수 있습니다.

## 프로젝트에서 쓰기 (Vue, React 공통)

```bash
npm install tailwindcss @tailwindcss/vite
npm install github:lorenzinisignal/DS_design
npm install pretendard-gov   # 글꼴 (선택)
```

```css
/* src/main.css */
@import "@lorenzinisignal/design/tailwind";
@import "@lorenzinisignal/design/tailwind/header";   /* 헤더가 필요할 때만 */
@import "@lorenzinisignal/design/tailwind/lnb";      /* LNB 가 필요할 때만 */
/* pageheader · filterzone · pagetabs · footer · form · screen 도 같은 방식 */
```

```html
<button class="btn btn-brand">저장</button>
<input class="input" placeholder="이름">
<div class="ds-container-fixed"><div class="ds-grid"><div class="col-span-6">…</div></div></div>
```

공개 상태에서는 저장소 읽기 권한을 별도로 부여받지 않아도 GitHub에서 설치할 수 있습니다.

## 클래스 규칙

| 대상 | 규칙 | 예 |
|---|---|---|
| 팔레트 | `{계열}-{단계}`, 앞자리 0은 뺌 | `bg-gray-50`, `text-blue-650` |
| 글자색 | `text-{이름}` | `text-primary`, `text-danger`, `text-box-hint` |
| 배경 | `bg-{이름}` | `bg-surface-primary`, `bg-button-brand-default` |
| 선·테두리 | `border-line-{이름}`, `border-{이름}` | `border-line-quinary`, `border-box-enabled` |
| 아이콘 색 | `text-icon-{이름}` | `text-icon-selected` |
| 글자 스타일 | `text-{그룹}-{크기}` (크기·줄 높이·굵기 한 번에) | `text-label-md`, `text-heading-xl` |
| 간격 | Tailwind 기본 규칙 (1단위 = 4px) | 8px → `p-2`, 5px → `p-1.25` |
| 모서리 | `rounded-{none,xs,sm,md,lg,xl,full}` | `rounded-md` (4px) |
| 그림자 | `shadow-{xs,sm,md,lg,xl}` | `shadow-md` |
| 컨트롤 크기 | `btn-sm`/기본/`btn-lg` = 20/24/28px (Figma 실측) | `btn btn-brand btn-lg` |
| 쌓임 순서 | `z-{dropdown,sticky,fixed,backdrop,modal,popover,tooltip,toast}` | `z-modal` |

토큰에 없는 색과 크기는 쓸 수 없습니다. 토큰 이름의 서수 접두어는 뺍니다 (`text/gray-0-primary` → `text-primary`, `line/1-primary` → `border-line-primary`).

## 토큰을 고칠 때

1. Figma에서 다시 내보낸 JSON으로 `tokens/2026_ds.json`을 바꾸거나, `tokens/extensions.json`을 고칩니다.
2. `npm install` 후 `npm run build`를 실행합니다. 깨진 alias, 이름 충돌, 기준에 못 미치는 제안값이 있으면 빌드가 멈춥니다.
3. 시트를 갱신하려면 `python3 scripts/export-sheet.py tokens.xlsx`로 파일을 만들어 올립니다.

## 알아둘 점

- **글꼴**: `--font-sans`는 Pretendard GOV를 먼저 찾고 없으면 시스템 한글 글꼴을 씁니다. 글꼴 파일은 포함하지 않았습니다. `heading-sss` 스타일의 Samsung Sharp Sans는 웹폰트 파일과 라이선스를 확인한 뒤 `@font-face`로 추가해야 합니다. 그전에는 본문 글꼴로 대체됩니다.
- **동작 없음**: CSS만 제공합니다. 모달, 드롭다운 열기·닫기는 Vue·React에서 구현합니다.
- **신규 토큰 68개**: 원본 팔레트와 Tailwind 기본값을 근거로 만들었습니다. 버튼 높이는 20/24/28px입니다.
- **원본 값의 명암비**: warning 버튼 흰 글자(1.49:1) 등 16건이 기준에 못 미칩니다. 원본 그대로 두었으니 [리포트](reports/contrast.md)를 확인하세요.
- **제외한 변수 8개**: SOK_Heading, margin, section, Guide-Section, Guide-Margin, color/guide, color/text/text, colors/alpha.
- **이름 보정 1건**: `colors/orange/010`은 100의 오타로 보고 `orange-100`으로 만들었습니다.
