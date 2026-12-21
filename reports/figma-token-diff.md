# Figma 디자인과 토큰 값의 차이

- 작성: 2026-11-15
- 비교 대상: Figma `DS Design System - UI Library` (최종 수정 2026-11-05) ↔ `tokens/2026_ds.json` (variable2json export)
- 결론: **색 11건, 크기·형태 8건이 다릅니다.** 라이브러리는 토큰 값을 쓰고 Figma 구조를 따랐습니다.
- 추가: 2026-11-18 기획 원본 파일의 **Header** 를 8절, **LNB** 를 9절에, 2026-11-19 **Page Header · Footer · Form · Screen** 을 10절에 넣었습니다.

## 조사 방법

Figma REST API로 각 컴포넌트 노드의 **해석된 실측값**(높이, 안쪽 여백, 반경, 테두리 두께, 채움색, 글자 스타일)을 읽어 토큰 값과 대조했습니다.

변수 이름 매핑(`/variables/local`)은 토큰 권한(`file_variables:read`)이 없어 403이 납니다. 그래서 "Figma의 이 속성이 어떤 변수를 쓰는지"는 알 수 없고, **값으로만** 비교했습니다. 값이 팔레트 어느 단계인지는 `tokens/catalog.json`의 원시 팔레트와 역조회해 확인했습니다.

## 1. 색이 다른 것

| 쓰임 | Figma | 토큰 | 차이 |
|---|---|---|---|
| 브랜드 버튼 기본 | `blue/600` #007BCE | `blue/550` #2390D6 | **한 단계 진함** |
| 브랜드 버튼 호버 | `blue/650` #0269B3 | `blue/600` #007BCE | **한 단계 진함** |
| 브랜드 버튼 비활성 글자 | `blue/200` #D6EFFB | `blue/350` #A1D8F3 | 두 단계 연함 |
| 위험 버튼 기본 | `red/650` #EF0F1B | `red/600` #F2363D | **한 단계 진함** |
| 위험 버튼 비활성 글자 | `red/200` #FFECEB | `red/300` #FFD9D7 | 한 단계 연함 |
| 경고 버튼 기본 | **`orange/500`** #FB9851 | **`yellow/500`** #FFCD46 | **색 계열 자체가 다름** |
| 경고 버튼 호버 | `orange/550` #F98634 | `yellow/550` #FFC235 | 계열 다름 |
| 경고 버튼 비활성 | `orange/450` #FCAA6E | `yellow/450` #FFD757 | 계열 다름 |
| 경고 버튼 비활성 글자 | `orange/200` #FFEDDB | `yellow/300` #FFF196 | 계열 다름 |
| ghost 버튼 글자 | `gray/850` #3C444B | `gray/750` #565E66 | 한 단계 진함 |
| ghost 버튼 활성 글자·테두리 | `blue/550` #2390D6 | `blue/600` #007BCE (secondary-activated) | 한 단계 연함 |

가장 큰 것은 **경고색**입니다. Figma는 주황 계열인데 토큰은 노랑 계열입니다. 단계 차이가 아니라 다른 색입니다.

브랜드·위험 버튼이 Figma에서 한 단계 진한 것은, 공교롭게도 `reports/contrast.md`의 명암비 수정 제안과 방향이 같습니다. Figma 쪽이 이미 접근성을 고려해 조정됐고 토큰 export가 그 이전 상태일 가능성이 있습니다.

### 값이 일치하는 것

secondary 버튼 전 상태, 입력 박스 전 상태(기본 `gray/450`, 호버 `gray/550`, 활성 `blue/550`, 비활성 배경 `gray/350`), ghost 버튼 배경(호버 `gray/250`, 활성 `gray/350`, 선택 `blue/250`), ghost 입력창 populated(`purple/200`·`purple/250`), 데이터테이블 선, 오류 메시지 글자(`red/650`), 비활성 글자(`gray/550`)는 모두 일치합니다.

## 2. 크기·형태가 다른 것

| 항목 | Figma | 어제 만든 토큰 | 처리 |
|---|---|---|---|
| **컨트롤 높이** | sm 20 / md 24 / lg 28 (3단계) | xs 24 / sm 28 / md 32 / lg 36 (4단계) | **토큰을 Figma 값으로 고침** |
| 버튼·입력창 반경 | 2px (`radius/sm`) | 4px (`radius/md`) 사용 | **Figma 값으로 고침** |
| 버튼 세로 여백 | lg 4 / md 2 / sm 0 | 크기와 무관하게 고정 | Figma 조합으로 고침 |
| 버튼 가로 여백 | lg·md 8 / sm 6 | 크기별 다른 값 | Figma 조합으로 고침 |
| 입력창 가로 여백 | **좌 8 / 우 6 (비대칭)** | 좌우 8 (대칭) | Figma 값으로 고침 |
| 버튼 글자 | lg 14/500, md 14/400, sm 12/400 | 모든 크기 14/500 | Figma 조합으로 고침 |
| 체크박스·라디오 | 14px, 글자 간격 6px | 정의 없었음 | Figma 값으로 신규 |
| 스위치 | sm 16 / md 20 / lg 24, 알약형 | 정의 없었음 | Figma 값으로 신규 |

높이 토큰(`size/control/*`)은 어제 "줄 높이 + 여백"으로 유도한 값이었고 작업 기록에 "디자이너 확인 필요"로 남겨 뒀던 항목입니다. Figma 실측으로 확정했습니다. 네 단계가 아니라 **세 단계**입니다.

이 변경으로 `docs/dense.html`의 클래스 이름이 바뀌었습니다. 실제 픽셀은 그대로입니다(옛 `btn-xs` 24 → 새 기본 24, 옛 `btn-sm` 28 → 새 `btn-lg` 28).

## 3. Figma에 있는데 라이브러리에 없던 컴포넌트

이번에 만든 것: Input, Textarea, Search Field, Select(각 ghost 포함), Checkbox, Radio, Switch, Tag, Tabs, Pagination, Breadcrumb, Toast, Modal, Popover, Spinner

아직 안 만든 것: **Combobox, Dropdown Menu, Date Picker, Slider, Form, Page Tabs, Side Navigation, Footer, Scroll Area, Splitter, Toggle** (Header 는 2026-11-18 `tailwind/header/` 로 만듦, 8절)

Badge는 Figma에 페이지는 있지만 컴포넌트 인스턴스가 없어 값을 읽지 못했습니다. 라이브러리의 `.badge`는 토큰 기반으로 둔 상태입니다.

## 4. 라이브러리에만 있는 것

| 클래스 | 상태 |
|---|---|
| `.btn-success`, `.btn-info` | Figma 버튼 세트는 secondary/brand/danger/warning/ghost/iconbase 6종. success·info는 토큰 갭을 메우려고 만든 것 |
| `.alert` | Figma에는 Toast만 있음. 화면 안에 자리를 차지하는 배너가 따로 필요해 남김 |
| `.tooltip` | 토큰 `component/tooltip/bg`는 어두운 반투명. Figma의 Toggletip은 **흰 배경에 반경 4**라 `.popover`로 따로 만들고 `.tooltip`은 남김 |
| `.badge` | 위 참고 |
| `.panel`, `.divider` | 2026-11-15 추가. 고밀도 화면(`docs/dense.html`)이 유틸리티로 만들던 필터존·결과 영역 틀과 구분선을 옮긴 것. Figma 에 대응하는 컴포넌트가 없음 |

## 5. Figma 안에서 어긋나 보이는 것

디자이너 확인이 필요한 항목입니다.

| 항목 | 내용 |
|---|---|
| 위험 버튼 호버 | enabled와 hover가 같은 `#EF0F1B`입니다. 다른 버튼은 모두 호버에서 한 단계 진해집니다 |
| ghost 버튼 md 굵기 | ghost만 md에서 500입니다. secondary·brand·danger·warning의 md는 400입니다 |
| sm 버튼 줄 높이 | sm은 12px 글자에 줄 높이 14px(1.17)입니다. md·lg는 1.43입니다 |
| ghost 입력 계열 enabled | `text-input-ghost`, `select-ghost`, `Search Field-ghost`의 enabled 상태에 박스가 없고 밑줄만 있습니다. 의도인지 확인 필요 |
| lg 입력창 일부 높이 | `text-input` lg의 focused·populated가 44px로 측정됩니다. 문서 프레임의 영향으로 보이며 28px이 맞다고 판단했습니다 |

## 6. 토큰이 없어 다른 값을 쓴 것

| 컴포넌트 | 필요한 토큰 | 대신 쓴 것 |
|---|---|---|
| 스위치 트랙 | on/off/비활성 배경 | `surface-quaternary`, `box-select-activated`, `line-quaternary` |
| 탭 선택 밑줄 | 밑줄 색·두께 | `text/brand` + 2px 고정 |
| 모달 구분선 | 머리말·꼬리말 경계 | `line/5-quinary` |
| 스피너 | 궤도·진행 색 | `line/5-quinary` + `text/brand` |
| 토스트 경고 배경 | 주황 계열 연한 배경 | `warning-subtle`(노랑). 위 1번 경고색 차이와 같은 문제 |

## 7. 라이브러리에 반영한 것 / 하지 않은 것

**반영**: 컨트롤 높이 3단계, 반경 2px, 크기별 여백·글자 조합, 입력창 비대칭 여백, 신규 컴포넌트 15종, Figma의 상태 구성(`is-activated`, `is-selected`, `is-populated`).

**2026-12-12 추가 반영 (사용자 결정)**: Pagination 현재 페이지 글자색은 Figma 의 `text/brand`(흰 배경 3.48:1, AA 미달) 대신 기존 토큰 `text/selected`(7.36:1)를 씁니다. 토큰 값은 바꾸지 않고 컴포넌트가 쓰는 토큰만 바꿨습니다.

**반영하지 않음**: 색. 라이브러리는 토큰을 단일 원천으로 삼습니다. Figma 색을 직접 박으면 토큰 파이프라인을 우회하게 되므로, 위 1번 차이는 이 문서로만 남깁니다.

## 8. Header (2026-11-18)

비교 대상: Figma 기획 원본 파일의 Header 페이지(정의, 1920·1200px 배치, 상태표, Profile·메뉴 검색 동작). 결과물은 `tailwind/header/`, 상세는 `tailwind/header/README.md`.

이번에는 순서를 바꿔 정했습니다(사용자 지시). **라이브러리에 같은 용도의 값이 있으면 Figma 와 달라도 라이브러리 값**, 없으면 Figma 실측으로 새로 만들었습니다. 어두운 배경용 값이 따로 있는 구조라, 밝은 배경용 값(ghost hover, `.divider`, 비활성 글자)은 헤더에 옮기지 않았습니다.

### 라이브러리 값으로 바꾼 것 (13건)

| 쓰임 | Figma | 라이브러리 값 |
|---|---|---|
| 포커스 표시 | #0077C8, 1px, 안쪽 | `:focus-visible` 2px, 간격 2px (색은 아래 접근성 적용으로 흰색) |
| 포커스 링 간격 | 0 | `focus/ring-offset` 2px |
| GNB 선택 글자 | #3392D3 (≈ blue/550) | `text/selected` blue/700 |
| 드롭다운 선택 글자 | blue/550 | `text/selected` blue/700 |
| 검색창 배경 | gray/900 32% · 80% | `box-ghost/on_colorbg` gray/900 40% |
| 검색창 · Help 선택 좌우 여백 | 6 / 4 | 6 / 6 (`search-field-sm`, `select-sm`) |
| 에이전트 버튼 좌우 여백 | 3 / 6 | 6 / 6 (`btn-sm`) |
| 버튼형 GNB 좌우 여백 | 6 | 8 (`btn`) |
| GNB 마지막 메뉴 왼쪽 여백 | 10 | 8 (`select`) |
| 배지 색 | #E82C1F, 테두리 0.5px | `text/danger` red/650 |
| 드롭다운 구분선 | gray/350 | `line/4-quaternary` gray/400 (`.divider`) |
| 드롭다운 반경 | 2 (프로필만 0) | `radius/sm` 2 로 통일 |

### 접근성 수정 (적용함, 헤더에만)

| 항목 | 적용 전 → 적용 | 명암비 (기준 3:1) |
|---|---|---|
| 포커스 링 (헤더 배경 위) | blue/600 → white | 1.72 → 7.64 |
| 검색 아이콘 | gray/750 → gray/150 | 1.46 → 8.85 |
| 검색창 포커스 테두리 | blue/550 → white | 2.76 → 9.62 |

`[data-hd-original]` 을 붙이면 적용 전 값으로 돌아갑니다. 라이브러리 전체의 명암비 수정 제안(`proposals`)은 이와 별개로 여전히 미반영입니다.

### 라이브러리에 없어 새로 만든 것

헤더 배경 **#375387 (팔레트 밖, 유일한 hex)**, 어두운 배경 hover(white 8%), 구분선(white 30%), 모드 토글(흑·백 반투명 4상태), 에이전트 hover 그라디언트, 비활성(투명도 0.3 / gray/700), 알림 배지(점 6, 숫자 12), 드롭다운 메뉴(항목 26, 여백 0/8/0/10), 검색어 강조(yellow/350), 헤더 치수(높이 40, 1200~1920, 누르는 영역 40), 유틸리티 접힘 기준(1,640px).

### Figma 안에서 어긋나 보이는 것 (디자이너 확인)

헤더 배경이 팔레트에 없음 · 1200px 배치의 남는 폭이 9px 뿐(로고가 더 넓거나 메뉴가 늘면 넘침) · 1200px 배치로 바뀌는 폭이 정의 안 됨 · 검색창 투명도 32%/80% · 비활성 표현 두 가지 · Menu 유형의 선택 표시 없음 · 일부 유틸리티 글꼴이 본문 글꼴과 다름 · 검색 입력 중 커서색이 어두움 · `box-ghost/on_darkbg`(white) 의 쓰임.

## 8-2. Header 2단 구성 (2026-12-17)

비교 대상: Figma 기획 원본 Header 페이지 v0.11의 2단 구성 예시와 상태표. 결과물은 `.hd.is-2row`, 상세는 `tailwind/header/README.md` 9절.

사용자 지시로 **색·글꼴은 1단 헤더에 적용된 라이브러리 값**, **줄 구성·높이·여백·요소 배치는 Figma** 를 따랐다. 줄 높이 28은 라이브러리 큰 컨트롤 높이와 같고, 테넌트 글자 13/16/700은 `heading-sss-sm`과 같다.

| 쓰임 | Figma 2단 예시 | 적용 |
|---|---|---|
| 헤더 배경 | gray 계열 예시색 (정의상 예시) | `--hd-bg` (1단과 같음) |
| GNB 선택 글자 | ≈ blue/550 | `text/selected` blue/700 |
| GNB·테넌트 chevron | white | gray/150 (`--hd-gnb-icon`) |
| 유틸리티 구분선 | white 20% | white 30% (`--hd-divider`) |
| 테넌트 뒤 구분선 좌우 | 2 | 4 (`--hd-divider-mx`) |
| GNB 줄 구분선 | 1×10, 좌우 2 | 1×12, 좌우 8 (`.is-gnb`) |
| 로고 이름 오른쪽 여백 | 6 | 8 |
| GNB 줄 폭 | 왼쪽 묶음 안 | 둘째 줄 전체 (디자이너 확인) |

옮기지 않은 것: 1단 BrightBG(밝은 배경) 구성과 「On Light BG」 상태표.

## 9. LNB (2026-11-18)

비교 대상: Figma 기획 원본 파일의 LNB 페이지. 결과물은 `tailwind/lnb/`, 상세는 `tailwind/lnb/README.md`. 기준은 Header 와 같습니다. LNB 는 밝은 배경이라 라이브러리 값이 대부분 그대로 맞습니다(배경 `surface-senary`, 구분선 `line/4-quaternary`, 글자 `text/gray-3-quaternary`, hover·선택 배경 `surface-tertiary`·`surface-secondary`, 검색 `.search-field-lg`).

### 라이브러리 값으로 바꾼 것 (8건)

| 쓰임 | Figma | 라이브러리 값 |
|---|---|---|
| 선택 항목 글자 | #0077C8 | `text/selected` blue/700 |
| 트리 비활성 글자 | gray/600 | `text/gray-6-septenary` gray/550 |
| 포커스 | 1px | `focus/ring` 2px (간격은 안쪽, 사용자 승인) |
| 탭그룹 | 높이 38, 밑줄 3px | `.tabs` 높이 32, 밑줄 2px |
| 더보기 hover | gray/250 + 테두리 gray/350 | ghost hover gray/250, 테두리 없음 |
| 2단계 트리 글자 | #2F363C | gray/750 |
| 조합 예시 항목 글자 | gray/850 | gray/750 |
| 2단계 트리 포커스 글자 | #384047 | 바꾸지 않음 |

### 사용자 승인으로 LNB 에만 적용한 것

명암비 수정 제안: 검색 안내 문구·미선택 탭 gray/650 → gray/750 (2.98·2.70 → 6.59·5.95), 선택 탭 blue/550 → blue/650 (3.14 → 5.16). 포커스 링 간격 안쪽(-2px). `docs/dense.html` 의 LNB 는 바꾸지 않음.

### Figma 안에서 어긋나 보이는 것 (디자이너 확인)

대그룹 높이 32/40 · 트리만 비활성 gray/600 · 팔레트 밖 글자색 4개(#2F363C, #384047, #0077C8, #0E71CC) · 항목 글자 gray/750/850 · 대그룹·트리 hover 없음 · 탭 미선택 밑줄 · 더보기 메뉴 정의 없음.

## 10. Page Header · Footer · Form · Screen (2026-11-19)

결과물은 `tailwind/pageheader/`, `footer/`, `form/`, `screen/`, 상세는 각 폴더 README. 기준은 Header·LNB 와 같습니다. 밝은 배경이라 라이브러리 값이 대부분 맞습니다(경계선·구분선 `line/4·5`, 컨트롤 `.select`·`.input`·`.btn`·`.choice`·`.field-message`, 컨트롤 높이 20/24/28, 그리드 `.ds-container-fluid`·`-fixed`, 배경 `bg/background`·`surface-quaternary`).

### 라이브러리 값으로 바꾼 것

| 컴포넌트 | 쓰임 | Figma | 라이브러리 값 |
|---|---|---|---|
| Page Header | 제목·이름표 글자 | #384047 | `text/gray-2-tertiary` gray/850 |
| Page Header · Form | 필수 표시 * | #FF4337 | `text/danger` red/650 |
| Page Header | 버튼 앞 구분선 | gray/900 20% | `.divider-vertical` gray/400 |
| Page Header | 기간 체크박스 | 12 | `.choice` 14 |
| Footer | 비활성 글자 | 세 상태 값이 같음 | `text/gray-6-septenary` |
| Footer | 표시 상자 배경·테두리 | #EDF2F4 | `bg/surface-tertiary` · `border/default` |
| Form | 불릿 점 | gray/600 | `text/gray-5-senary` gray/650 |

### 사용자 승인

- 접근성: Footer 글자(gray/750 60% 2.54:1, 저작권 gray/600 2.04:1)와 Form 보조 문구·불릿 메시지(gray/700 4.17:1, 라이브러리 `.field-message` 기본 gray/550 2.04:1)를 **이 컴포넌트에만** gray/750 으로. `[data-ft-original]`·`[data-fm-original]` 로 비교
- Page Header 배경은 흰색 (정의 문구의 #F3F6F8 대신 실제 컴포넌트 값)
- Screen 미리보기는 실제 컴포넌트로 조립, 브랜치 하나

### Figma 안에서 어긋나 보이는 것 (디자이너 확인)

Page Header 배경 문구/컴포넌트 · Page Header 버튼 위치 규칙과 예시 · 18px 제목 스타일 없음 · Footer 세 상태 값 동일 · Form 다음 제목 간격 16/20 · Form 박스 M/L 여러 줄 입력 · Screen 의 Header·Footer 최소 폭 1000/1200.

## 11. PageTabs (2026-12-20)

결과물은 `tailwind/pagetabs/`, 상세는 그 폴더 README. 사용자 지시로 **색·글꼴은 라이브러리 값을 먼저, 레이아웃과 배치는 Figma** 를 따릅니다. Figma 색은 모두 원본 팔레트 단계(gray/250·350·400·450·550·700·750·850, blue/550·600)라 대부분 라이브러리 토큰과 값이 같습니다(테두리 `line/4·3·5`, 글자 `text/gray-2-tertiary`, 글자 스타일 `label/xs`·`label/sm`, 버튼 20/24, ghost hover).

### 라이브러리 값으로 바꾼 것

| 쓰임 | Figma | 라이브러리 값 |
|---|---|---|
| 선택 탭 글자 | blue/550 (흰 바탕 3.48:1) | `text/selected` blue/700 (7.36:1) |
| 포커스 | 네 테두리 1px blue/600 | `color/focus` 2px 링, 안쪽 |
| 버튼 아이콘 | gray/750, md 탭 hover 닫기만 gray/700 | `text/button-ghost-default` gray/750 |
| 버튼 눌림 | hover 와 구분 없음 | `bg/button-ghost-activated` gray/350 |
| 더보기 메뉴 | hover #EDF2F4 (팔레트 밖), 선택 blue/550 | Header 드롭다운 값, hover gray/250, 선택 `text/selected` |

### 라이브러리에 없어 새로 만든 것

탭·빈 영역 바탕 gray/350(같은 용도 토큰 없음, 팔레트 참조), 탭 폭 160·200, 탭 여백, Tab Control 칸 규칙, 메뉴 위로 열림. 탭 닫기 버튼은 두 크기 모두 20(Figma lg 탭도 20), lg 에서 커지는 것은 Tab Control 버튼(24)뿐이다.

### Figma 안에서 어긋나 보이는 것 (디자이너 확인)

탭 폭 범위(정의 120~180, 컴포넌트 120~200) · 닫기 아이콘 색(md hover 만 gray/700) · 「최소 Case」 그림의 좌우 버튼 활성 상태 · Pressed 값 없음 · 키보드 이동 규칙 없음.

## 12. Filter Zone (2026-12-21)

결과물은 `tailwind/filterzone/`, 상세는 그 폴더 README. Figma Filter Zone 페이지는 텍스트 명세(유형 5종, 규칙 10개)뿐이라 높이·간격·색은 모두 Page Header 와 라이브러리 값을 쓴다(사용자 지시: 기존 DS 값 우선). 구조·배치 규칙은 명세를 따른다.

### 라이브러리 값으로 바꾼 것

| 쓰임 | Figma | 라이브러리 값 |
|---|---|---|
| 필드 폭 | 최소 180 (RULE_01) | Page Header 120 / 넓은 칸 170 |
| 영역 최소 폭 | 1024 | 두지 않음. Screen 최소 1200 |
| 열 수 | 1024 에서 4열, 넓으면 6~8열 | 폭 120 기준 흐름 배치 |

### 라이브러리에 없어 새로 만든 것

스코프 리스트 칸 최소 폭 180(RULE_01 표준 폭), 목록 높이 160. 클래스 구조(`fz-row`·`fz-actions`·`fz-chips`·`fz-section`·`fz-builder`·`fz-scope`).

### 정의되지 않은 것 (디자이너 확인)

그림 예시 · 쿼리 빌더 괄호 묶음 · 즉시 실행형 텍스트 입력이 칩이 되는 시점 · 칩 줄 간격.

## 다음에 정할 것

1. 경고색을 주황(Figma)과 노랑(토큰) 중 무엇으로 할지 — 가장 눈에 띄는 차이
2. 브랜드·위험 버튼을 Figma처럼 한 단계 진하게 할지 (명암비 수정 제안과 방향이 같음)
3. 5번의 Figma 내부 불일치 5건
4. 남은 컴포넌트 11종을 만들지
5. Header 8절: 헤더 배경색을 팔레트에 넣을지, 1200px 여유, 신규 값을 `extensions.json` 으로 옮길지
6. LNB 9절: 탭그룹 모양(라이브러리 32·2px), 더보기 메뉴, 신규 값을 `extensions.json` 으로 옮길지
7. 10절: 18px 제목 글자 스타일을 토큰에 넣을지, Footer 상태 정의, Form 간격 16/20
8. 11절: PageTabs 기본 탭 폭(160·200), 포커스 링 안쪽, 탭 사이 키보드 이동 규칙
9. 12절: Filter Zone 스코프 리스트 칸 크기(180·160), 필드 폭 180 을 따를지, 쿼리 빌더 괄호 묶음
