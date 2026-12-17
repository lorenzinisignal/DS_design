# Header 토큰 정리

- 날짜: 2026-11-18
- 입력: Figma 기획 원본의 Header 페이지 (정의, 1920·1200px 배치, 상태표, Profile·메뉴 검색 동작)
- 기준: 이 라이브러리의 토큰과 컴포넌트 규칙. light 모드만
- 메뉴 이름, 시스템 이름, 사용자 정보는 모두 일반 용어로 바꿨다 (System Name, Menu 1~6, Utility, User Name 등)

| 파일 | 내용 |
|---|---|
| `tailwind/header/header.css` | CSS 변수(`--hd-*`)와 클래스(`hd-*`). 라이브러리 `theme.css` 변수만 참조하고, 길이는 `--spacing()` 으로 쓴다 |
| `tailwind/header/header.tokens.json` | 토큰 목록 (W3C DTCG 형식). 참조하는 라이브러리 토큰, Figma 실측값, 상태 |
| `tailwind/header/README.md` | 이 문서 |
| `docs/patterns/header.html` | 미리보기 (`ds.css` 사용) |
| `docs/patterns/header.standalone.html` | 파일 하나로 열리는 미리보기 (`npm run build` 가 생성) |

기존 컴포넌트(`tailwind/components/`)와 따로 둔다. `tailwind/index.css` 는 헤더를 불러오지 않으므로, 쓰는 쪽에서 한 줄 더 불러온다.

```css
@import "@lorenzinisignal/design/tailwind";
@import "@lorenzinisignal/design/tailwind/header";
```

## 1. 정의 (Figma)

- Logo, GNB, Utility 세 묶음이 화면 맨 위에 놓인다.
- 폭은 최소 1200px, 최대 1920px. 최소보다 좁으면 잘리고, 최대보다 넓으면 빈 공간이 생긴다.
- 높이 40px, 좌우 여백 12px, 그림자 `shadow-xs`. 왼쪽 묶음과 오른쪽 묶음은 양 끝 정렬이다.
- 서비스에 따라 1줄·2줄로 구성한다(Figma v0.11). 2단 구성 `.hd.is-2row` 는 9절.

## 2. 구조

```
[System Name] | [Menu 1~5 ▾] | [☆ Favorites ▾] | [Menu 6 ▾]            [Search] [Mode Off] [Agent] [Notice•] [Help ▾] | [⏱ 00:00:00] [Request] [User Name ⚙] | [☰]
 로고           GNB (14/20/500, 누르는 영역 40px)                         유틸리티 (12/14/400, 높이 20px)
```

| 묶음 | 요소 | 클래스 | 크기 (Figma) |
|---|---|---|---|
| 로고 | System Name | `hd-logo` | `heading-sss-md` 19/24/700, 오른쪽 8 |
| 구분선 | 흰색 30% | `hd-divider` (`is-gnb`) | 1×10, 좌우 4 / GNB 사이 1×12, 좌우 8 |
| GNB | Button · Menu · Open tab | `hd-gnb-item` (`is-button`) | 높이 40, 왼쪽 8 · 오른쪽 6 (버튼형 8/8), 간격 4, chevron 16 |
| 유틸리티 | 글자 버튼, 선택 | `hd-util` (`has-chevron`) | 높이 20, 좌우 6 |
| | 검색 | `hd-search` | 108×20, 여백 2/6 (Figma 2/4/2/6 → `search-field-sm`) |
| | 모드 토글 | `hd-toggle` | 높이 20, 좌우 6 |
| | 에이전트 | `hd-agent` | 높이 20, 좌우 6 (Figma 3/6 → `btn-sm`) |
| | 배지 | `hd-badge-dot`, `hd-badge-count` | 점 6, 숫자 높이 12 |
| | 아이콘 버튼 | `hd-icon-btn` | 16 (그림 14) |
| 드롭다운 | 더보기·도움말·프로필·언어·검색 결과 | `hd-dropdown`, `hd-dd-item` | 항목 26, 여백 0/8/0/10, 위아래 8 (더보기 6) |

### 좁아질 때

| 폭 | 유틸리티 |
|---|---|
| 1920px | 전부 보임 |
| 1200px | Agent · Notice · Help 가 **더보기(⋮) 메뉴**로 들어가고, 검색 뒤에 구분선이 생긴다 |

Figma 에는 전환 기준이 없다. 1920px 배치의 내용 폭(왼쪽 706 + 오른쪽 827 + 여백)을 보고 **1,640px 미만**에서 접도록 정했다(컨테이너 쿼리).

## 3. 토큰 매핑

**적용 순서** (2026-11-18 정함)

1. design 라이브러리(GitHub)에 **같은 용도**의 토큰·컴포넌트 값이 있으면, Figma 와 달라도 **GitHub 값**을 쓴다.
2. 없으면 Figma 실측으로 **신규**를 만든다. 색은 팔레트 단계에 투명도만 더하고, 새 hex 는 만들지 않는다.

"같은 용도"는 같은 컴포넌트, 같은 배경 맥락이다. 라이브러리는 어두운 배경용 값을 따로 둔다(`*-bg-dark`, `*-on-darkbg`, `*-on-colorbg`). 그래서 밝은 배경용 값(ghost 버튼 hover, `.divider`, 비활성 글자)은 헤더의 어두운 배경에 옮기지 않았다.

상태: **일치** = 값이 같다 · **GitHub 적용** = Figma 와 달라 GitHub 값으로 바꿨다 · **근사** = 반올림 수준 차이라 토큰에 맞췄다 · **신규** = GitHub 에 없어 만들었다 · **팔레트 밖** = 원시 팔레트에 없는 색

### 라이브러리(GitHub) 값으로 바꾼 것 (13건)

| 쓰임 | Figma | 적용한 GitHub 값 | 출처 |
|---|---|---|---|
| 포커스 표시 | #0077C8, 1px, 안쪽 | `focus/ring` blue/600, **2px, 바깥 간격 2px** | `base.css` `:focus-visible` |
| GNB 선택 글자 (Button 유형) | #3392D3 (≈ blue/550) | `text/selected` **blue/700** | 선택 글자 토큰 |
| 드롭다운 선택 글자 (언어) | blue/550 | `text/selected` **blue/700** | 선택 글자 토큰 |
| 검색창 배경 | gray/900 32% (헤더) · 80% (상태표) | `box-ghost/on_colorbg` **gray/900 40%** | 색 배경 위 ghost 입력창 |
| 검색창 좌우 여백 | 6 / 4 | **6 / 6** | `search-field-sm` |
| 유틸리티 선택(Help) 좌우 여백 | 6 / 4 | **6 / 6** | `select-sm` |
| 에이전트 버튼 좌우 여백 | 3 / 6 | **6 / 6** | `btn-sm` |
| 버튼형 GNB 좌우 여백 | 6 | **8** | `btn` |
| GNB 마지막 메뉴 왼쪽 여백 | 10 | **8** | `select` 시작 여백 |
| 배지 색 | #E82C1F, 테두리 0.5px | `text/danger` **red/650**, 테두리 없음 | 위험색 토큰 |
| 드롭다운 구분선 | gray/350 | `line/4-quaternary` **gray/400** | `.divider` |
| 드롭다운 반경 | 2 (프로필만 0) | **2 로 통일** | 컨트롤 반경 `radius/sm` |
| 포커스 링 간격 | 0 | **2px** | `focus/ring-offset` |

값은 같고 토큰 이름만 의미 토큰으로 연결한 것: 드롭다운 배경 `bg/surface-primary`, 글자 `text/gray-1-secondary`, 부가 정보 `text/gray-4-quinary`, 검색 글자 `text/box-ghost/bg-dark`, 검색 포커스 `border/box/select-activated`, 높이·여백 `control-h-sm`, `control-px-sm/md`, `control-gap-*`.

### 그대로 일치한 것

로고 `heading-sss-md`, GNB 글자 `label/lg`, 유틸리티 글자 `label/xs`(높이 20 = `btn-sm`), 배지 숫자 `label/xxs`, 드롭다운 글자 `label/md`, 그림자 `shadow/xs`·`shadow/md`, 반경 `radius/sm`, 아이콘 16 `size/icon/sm`, GNB chevron `icon/enabled-3-muted`, 검색 아이콘 `icon/enabled-1-primary`, 에이전트 글자 blue/050, 드롭다운 hover `ghostbtn-hover`(gray/250), 아이콘 버튼 hover gray/450, z-index `fixed`(헤더, 2026-12-17 sticky → fixed)·`dropdown`. 유틸리티 글자 #F3F6F8 은 `text/button-ghost/bg-dark`(gray/150)와 1 차이라 토큰에 맞췄다(근사).

### 신규로 만든 것 (GitHub 에 없음)

| 토큰 (`header.css`) | 값 | 왜 새로 만들었나 |
|---|---|---|
| `--hd-bg` 헤더 배경 | **#375387** (팔레트 밖) | 대신 쓸 팔레트 단계가 없다. 유일한 hex 값 |
| `--hd-hover-bg` GNB hover·focus 배경 | white 8% | 라이브러리 반투명은 gray/900 기반뿐. 어두운 배경용 hover 가 없다 |
| `--hd-divider` 구분선 | white 30%, 높이 10·12, 좌우 4·8 | `.divider` 는 밝은 배경용(gray/400, 높이 16) |
| `--hd-toggle-*` 모드 토글 | 끔 black 10% / 테두리 8%, hover 20% · 켬 white 20% / 테두리 10%, hover 30% | 누름 버튼형 토글이 라이브러리에 없다 (Switch 와 다름) |
| 에이전트 글자 굵기·글꼴 | display 글꼴 700 (크기는 `label/xxs` 11px) | display 글자 스타일은 13px 부터 |
| `--hd-agent-hover` 에이전트 hover | white 20% → 30% → 20% 그라디언트 | 그라디언트 토큰이 없다 |
| `--hd-disabled-opacity` GNB 비활성 | 투명도 0.3 | 라이브러리 비활성은 밝은 배경용 글자색뿐 |
| `--hd-on-dark-disabled` 유틸리티 비활성 글자 | gray/700 | 위와 같음 |
| `--hd-badge-dot`, `--hd-badge-h` 알림 배지 | 점 6, 숫자 높이 12 (원형) | 라이브러리 `.badge` 는 글자 배지(테두리·연한 배경) |
| `--hd-dd-*` 드롭다운 메뉴 | 항목 26, 여백 0/8/0/10, 위아래 8 (더보기 6), 폭 160·180·400 | Dropdown Menu 컴포넌트가 아직 없다 (`.popover` 는 다른 컴포넌트) |
| `--hd-dd-highlight` 검색어 강조 | yellow/350, 줄 높이만큼 | 강조(mark) 토큰이 없다 |
| `--hd-height`·`--hd-px`·`--hd-min-w`·`--hd-max-w` | 40, 12, 1200, 1920 | 헤더 컴포넌트가 없다 |
| `--hd-gnb-item-h` | 40 (누르는 영역 = 헤더 높이) | 컨트롤 높이 20/24/28 과 별개인 내비게이션 영역 |
| `--hd-group-gap` | 24 | Figma 는 양 끝 정렬이라 최소 간격이 없다 |
| 접힘 기준 | 1,640px 미만에서 유틸리티 일부를 더보기로 | Figma 에 기준 없음 |

## 4. Figma 안에서 어긋나 보이는 것 (디자이너 확인)

| 항목 | 내용 |
|---|---|
| 헤더 배경색 | #375387 은 원시 팔레트 19단계 어디에도 없다. 가장 가까운 purple/750 은 보라색이라 대신 쓸 수 없다. 팔레트에 추가할지 정해야 한다 |
| 검색창 투명도 | 실제 배치는 32%, 상태표는 80%. 라이브러리 `box-ghost/on_colorbg`(40%)를 적용함 |
| 포커스색 두 가지 | 대부분 #0077C8, 검색창만 #3392D3. 라이브러리도 포커스 링(blue/600)과 입력창 활성 테두리(blue/550)를 나눠 그대로 따름 |
| 비활성 표현 두 가지 | GNB 는 투명도 30%, 유틸리티는 글자색 gray/700 |
| Menu 유형의 선택 상태 | Enabled 와 구별되는 표시가 없다. Button 유형은 흰 배경 + 파란 글자 |
| GNB 왼쪽 여백 | 1920px 배치의 마지막 메뉴만 10px (나머지 8px). 8px 로 통일함 |
| 유틸리티 글꼴 | 일부 유틸리티 글자가 본문 글꼴(Pretendard GOV)이 아닌 다른 한글 글꼴이다 |
| 검색창 포커스 글자 | 입력 중 커서 색이 어두운 회색(#384047)이라 어두운 배경에서 거의 안 보인다 |
| 드롭다운 반경 | 프로필 메뉴만 반경 0, 나머지는 2px. 2px 로 통일함 |
| 1200px 여유 | 왼쪽 698 + 오른쪽 469 + 여백 24 = 1,191px. 남는 폭이 9px 뿐이다. 로고가 지금(54px)보다 넓거나 메뉴가 하나 늘면 넘친다. 로고 최대 폭이나 메뉴 개수 규칙이 필요하다. 미리보기의 "System Name" 로고(137px)도 1200px 에서 GNB 끝이 잘린다 |
| 전환 기준 | 1200px 배치로 바뀌는 폭이 정의돼 있지 않다 (위에서 1,640px 로 정함) |
| 배지 | #E82C1F 와 0.5px 테두리. 팔레트에 없는 빨강이라 `text/danger`(red/650)로 맞추고 테두리는 뺐다 |


> 2026-11-19 3차 QA: 숫자 배지(`hd-badge-count`)를 버튼 밖 2px(`right: -2px`)에서 버튼 안쪽 끝(`right: 0`)으로 옮겼다. 컴포넌트 밖으로 나가는 것을 막으려고.

## 5. 접근성 수정 (적용함)

2026-11-18 사용자 지시로 제안 3건을 헤더에 적용했다. 헤더(`tailwind/header/`)에만 적용했고, 라이브러리 토큰 값(`theme.css`)과 다른 컴포넌트는 바꾸지 않았다. 적용 전 값은 `[data-hd-original]` 을 붙이면 돌아오고, 미리보기의 "접근성 적용 전 값 보기"로 비교할 수 있다.

| 항목 | 적용 전 → 적용 | 명암비 (기준 3:1) |
|---|---|---|
| 포커스 링 (헤더 배경 위) | `focus/ring` blue/600 → **white**. 두께 2px·간격 2px 는 라이브러리 그대로 | 1.72 → 7.64 |
| 검색 아이콘 | `icon/enabled-1-primary` gray/750 → **`icon/enabled-3-muted` gray/150** | 1.46 → 8.85 |
| 검색창 포커스 테두리 | `border/box/select-activated` blue/550 → **white** | 2.76 → 9.62 |

앞서 GitHub 값 적용으로 해소된 것: 선택 글자 blue/550(3.48) → `text/selected` blue/700(7.36).

남은 것: 배지 숫자(11px 흰 글자, red/650 위) 4.42:1 로 4.5:1 에 조금 못 미친다. 제안값이 없어 그대로 뒀다.

통과하는 것: 헤더 배경 위 흰 글자 7.64, gray/150 7.03, hover 배경 위 5.71, 검색창 글자 8.85, 토글 켬 4.63, 드롭다운 글자 13.18, 부가 정보 4.17(작은 보조 글자로 쓰는지 확인), 검색어 강조 11.00. 비활성 글자(1.83)는 기준 대상이 아니다.

## 6. 정한 것과 이유

| 결정 | 이유 |
|---|---|
| `tailwind/header/` 에 따로 두고 `index.css` 에 넣지 않음 | 사용자 요청: 기존 토큰·컴포넌트와 구분해 폴더로 관리. 원본 토큰(`tokens/*.json`)과 `extensions.json` 은 고치지 않았다 |
| 길이는 `--spacing()` 으로 | "값을 손으로 계산해 CSS 에 적지 않는다" 규칙. Tailwind 가 rem 으로 바꾼다 |
| 에이전트 글자 크기는 `label/xxs`(11px) 크기 변수 | 크기가 같은 토큰이 있다. 글꼴·굵기만 따로 |
| GitHub 에 같은 용도 값이 있으면 GitHub, 없으면 Figma 로 신규 | 사용자 지시 (2026-11-18). 기존 라이브러리와 헤더가 같은 규칙으로 보이게 |
| 접근성 수정 3건을 헤더에 적용 | 사용자 지시 (2026-11-18). 어두운 헤더 위에서 포커스·검색 아이콘이 안 보이는 문제 |
| 밝은 배경용 값은 어두운 헤더에 옮기지 않음 | 라이브러리가 어두운 배경 값을 따로 둔다. 옮기면 글자·선이 안 보인다 (예: ghost hover gray/250 위 흰 아이콘 1.1:1) |
| `box-ghost/on_darkbg`(white) 대신 `on_colorbg`(gray/900 40%) | 헤더는 색 배경이고, white 배경 위 gray/150 글자는 읽을 수 없다. `on_darkbg` 의 쓰임은 디자이너 확인 |
| 한 단계 안쪽 차이는 토큰에 맞춤 (근사) | #F3F6F8 ↔ gray/150 처럼 반올림 수준의 차이. 차이는 표에 남겼다 |
| 헤더 배경만 hex 를 그대로 둠 | 대신 쓸 팔레트 단계가 없다. 임의로 고르면 색이 바뀌어 기획과 달라진다 |
| 흑·백 반투명은 `color-mix` 로 표현 | 라이브러리 overlay 토큰은 gray/900 기반뿐이다. 새 hex 를 만들지 않고 기존 white/black 에 투명도만 준다 |
| GNB 누르는 영역을 헤더 높이 전체(40px)로 | Figma 의 hover 배경이 40px 바깥 상자에 칠해져 있다. 안쪽 상자 높이(30/28/24)는 보이지 않는다 |
| 1,640px 미만에서 유틸리티를 접음 | 1920px 배치 내용 폭 기준. Figma 에 기준이 없어 정한 값 |
| 메뉴·사용자 문구를 일반 용어로 | 요청. 사이트 이름·메뉴 이름이 남지 않게 했다 |
| 헤더 z-index 를 `ds-z-fixed`(1030)로 (2026-12-17) | Page Header 가 `ds-z-sticky`(1020)로 같아 DOM 뒤의 Page Header 가 헤더 드롭다운을 가렸다. 사용자 결정. 모달·팝오버·알림(1050 이상)보다는 아래 |

## 7. 검증

- `npm run build` 통과 (`--spacing()` 이 rem 으로 바뀌는 것 확인), `npm run qa` 39개 조건 중 38개 0건. 남은 1건(360px × 125% 고밀도 화면 안내 문구 2px 잘림)은 main 에서도 같아 이번 작업과 무관
- GitHub 값 적용 후 다시 빌드하고 Playwright 로 1920 · 1600 · 1200px 에서 확인: 헤더 안 넘침 0, 글자 줄바꿈 0, 1600·1200px 에서 유틸리티가 더보기로 접힘, 더보기·도움말·프로필·언어 하위 메뉴 열기·닫기, Esc 닫힘, 검색어 강조, 콘솔 오류 0
- 명암비는 헤더 배경 위에 반투명 색을 합성해 계산했다

## 8. 남은 것

- [ ] 디자이너 확인: 4절의 어긋남 12건, 특히 헤더 배경색과 1200px 여유
- [ ] 디자이너 확인: 5절에서 적용한 접근성 수정 3건(흰 포커스 링, 검색 아이콘·포커스 테두리)과 배지 숫자 명암비
- [ ] 디자이너 확인: GitHub 값으로 바꾼 13건(3절)이 의도와 맞는지. 특히 포커스 2px, 검색창 40%, 선택 글자 blue/700
- [ ] 디자이너 확인: `box-ghost/on_darkbg`(white) 토큰의 실제 쓰임
- [ ] 라이브러리 반영 여부: 반투명 overlay, 헤더 배경색, 11px display 글자 스타일을 `extensions.json` 에 넣을지
- [ ] GNB 하위 메뉴(펼친 모양)는 Figma Header 페이지에 없다. LNB·GNB 페이지를 읽은 뒤 맞출 것
- [ ] Windows 실제 글꼴(맑은 고딕)에서 1200px 폭 다시 확인

## 9. 2단 구성 (`.hd.is-2row`, 2026-12-17)

- 입력: Figma 기획 원본의 Header 페이지 v0.11(2026-11-19) 「2. 구성, 명칭, 상태」의 2단 구성 예시와 상태표
- 기준 (사용자 지시): **색·글꼴은 이 라이브러리(1단 헤더)에 이미 적용된 값**, **레이아웃과 요소 배치는 Figma 2단 구성**
- Figma 정의: 서비스에 따라 1줄·2줄로 구성할 수 있다. 배경색은 예시이며 서비스가 지정한다

```
┌ 위 8 ─────────────────────────────────────────────────────────────────────────────┐
│ 16 [□ System Name] [Tenant ▾] | (GNB 검색)          [Search] | [Agent] | More ▾ … ☰ │ 28  1줄: 로고 · 테넌트 … 유틸리티
│ 10 [Menu 1 ▾] | [Menu 2] [Menu 3 ▾] [■Menu 4] …                                     │ 28  2줄: GNB (헤더 폭 전체)
└ 아래 6 ───────────────────────────────────────────────────────────────── 오른쪽 12 ┘ 높이 70
```

```html
<header class="hd is-2row">
  <div class="hd-inner">
    <div class="hd-start">                       <!-- 1줄 왼쪽 -->
      <a class="hd-logo has-symbol" href="#"><span class="hd-logo-symbol" aria-hidden="true"></span>System Name</a>
      <button type="button" class="hd-gnb-item is-tenant" aria-haspopup="menu">Tenant<svg><use href="#i-chev"/></svg></button>
      <span class="hd-divider" aria-hidden="true"></span>
    </div>
    <div class="hd-end">…1단과 같은 유틸리티…</div>  <!-- 1줄 오른쪽 -->
    <nav class="hd-gnb" aria-label="주 메뉴">…1단과 같은 GNB 항목…</nav>  <!-- 2줄 -->
  </div>
</header>
```

1단과 달리 `.hd-gnb` 를 `.hd-start` 밖, `.hd-end` 뒤에 둔다. 유틸리티·GNB·드롭다운 클래스와 1,640px 미만 접힘 규칙은 1단과 같다. 접힘은 규칙만으로 일어나지 않으므로 1단처럼 마크업을 갖춘다: 접을 유틸리티에 `.hd-collapsible`, 더보기 버튼과 메뉴를 `.hd-overflow` 로 감싼다(미리보기 1-2절: Agent·More·Notice 가 1200px 에서 더보기로 들어간다).

GNB 줄은 넘치는 메뉴를 가로로 자른다. 첫·마지막 메뉴의 포커스 링(간격 2 + 두께 2)이 잘리지 않게 자르는 상자를 링 폭만큼 양옆으로 넓히고 같은 폭을 안쪽 여백으로 돌려준다. `overflow-clip-margin` 은 쓰지 않는다: Chromium 은 계산식 값을 0 으로 읽고, 두 축이 모두 `clip` 일 때만 적용한다(PR #35 검토).

| 항목 | 클래스·변수 | 값 | 상태 |
|---|---|---|---|
| 높이 | `--hd-height-2row` | 70 = 위 8 + 28 × 2 + 아래 6 (CSS 가 세 값으로 계산) | Figma |
| 줄 높이 | `--hd-2row-row-h` | `--ds-control-h-lg` 28 | 일치 (큰 컨트롤 높이) |
| 위·아래·왼쪽 여백 | `--hd-2row-pt` · `-pb` · `-pl` | 8 · 6 · 8. 오른쪽은 1단 `--hd-px` 12 | 신규 |
| 로고 줄 시작 | `--hd-2row-brand-pl` | 8 (헤더 끝에서 16) | 신규 |
| GNB 줄 시작 | `--hd-2row-gnb-pl` | 2 (헤더 끝에서 10, 첫 메뉴 글자 18) | 신규 |
| GNB 누르는 영역 | `.hd.is-2row .hd-gnb-item` | 28 (1단은 40) | Figma |
| 로고 심볼 (선택) | `.hd-logo.has-symbol` + `.hd-logo-symbol` | 16 (상자 20), 흰색 30% 바탕 + 흰 테두리 1px, 이름과 간격 6 | 신규 |
| 테넌트 (선택) | `.hd-gnb-item.is-tenant` | 글자 `heading-sss-sm` 13/16/700 (display 글꼴), 여백 8/6. 상태는 GNB select 와 같다 | 일치 |
| GNB 검색 (선택) | `.hd-start .hd-search` | 1단 검색창 그대로, 왼쪽 6 | 기존 |

### Figma 2단 예시와 다르게 둔 것

| 항목 | Figma | 적용 | 이유 |
|---|---|---|---|
| 배경 | gray 계열 예시색 | `--hd-bg` (1단과 같음) | 사용자 지시(색은 기존 우선). Figma 도 배경은 예시라고 정의 |
| GNB 선택 글자 | 파랑 (≈ blue/550) | `text/selected` blue/700 | 1단과 같음 |
| GNB · 테넌트 chevron | 흰색 | `--hd-gnb-icon` gray/150 | 1단과 같음 |
| 유틸리티 구분선 | 흰색 20% | `--hd-divider` 흰색 30% | 1단과 같음 |
| 테넌트 뒤 구분선 좌우 | 2 | 4 (`--hd-divider-mx`) | 1단과 같음 |
| GNB 줄 구분선 | 1×10, 좌우 2 | 1×12, 좌우 8 (`.hd-divider.is-gnb`) | 1단과 같음 |
| 로고 이름 오른쪽 여백 | 6 | 8 (`--hd-logo-pr`) | 1단과 같음 |
| 배지 | #E82C1F | `text/danger` red/650 | 1단과 같음 |
| GNB 줄의 폭 | 왼쪽 묶음(로고·테넌트) 안에 있어, 메뉴가 늘면 유틸리티를 오른쪽으로 민다 | 둘째 줄 전체 폭 | 2단의 목적이 GNB 공간 확보. 메뉴가 많아도 1줄 배치가 바뀌지 않게 |

검색창 바탕(gray/900 40%)과 검색 아이콘 위치, AgentName 버튼, 유틸리티 select(More ▾)는 1단 값·클래스와 같아 그대로 쓴다.

명암비: 테넌트 글자(흰색)는 헤더 배경 위 7.64:1, chevron(gray/150)은 7.03:1. 1단 GNB 와 같다.

### 2단에서 남은 것

- [ ] 디자이너 확인: GNB 줄을 헤더 폭 전체로 둔 것(Figma 예시는 왼쪽 묶음 안)
- [ ] Figma 1단 BrightBG(밝은 배경) 구성과 「On Light BG」 상태는 아직 옮기지 않았다. 라이브러리 밝은 배경 값(ghost hover, `.divider`)으로 별도 변형을 만들지 결정
- [ ] 테넌트 메뉴의 펼친 모양은 Figma 에 없다
- [ ] 2단에서도 1,640px 미만 접힘을 그대로 둘지(1줄에 GNB 가 없어 여유가 있다)

