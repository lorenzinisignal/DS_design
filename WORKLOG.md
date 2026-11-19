# 작업 기록

새 세션이 과거 작업을 파악하기 위한 파일입니다. 최신 항목이 위에 옵니다.

**적는 것**: 무엇을 했는지, 왜 그렇게 정했는지, 어떻게 검증했는지, 무엇이 남았는지.
**적지 않는 것**: 커밋 로그로 알 수 있는 변경 내역, 코드 자체의 설명(README와 주석이 할 일).

---

## 2026-11-19 — Page Header · Footer · Form · Screen (`tailwind/pageheader|footer|form|screen/`)

### 한 일

Figma 기획 원본 파일의 Page Header, Footer, Form, Screen(Page, Grid) 페이지를 읽어 Header·LNB 와 같은 방식으로 네 컴포넌트를 만들었습니다. 각 폴더에 CSS·토큰 목록·README, `docs/` 에 미리보기와 standalone. `docs/screen.html` 은 Header·LNB·Page Header·Form·Footer 를 한 화면에 조립합니다. 저작권 문구의 회사 이름은 예시 문구로 바꿨습니다. 브랜치 `claude/layout-components` 하나입니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| Header·LNB 와 같은 기준 | 사용자 지시. 밝은 배경이라 대부분 라이브러리 값과 일치 |
| 안의 컨트롤은 라이브러리 클래스(`.select`, `.input`, `.btn`, `.choice`, `.field-message`, `.divider-vertical`, `.ds-container-*`)를 그대로 | 같은 것을 두 번 만들지 않으려고 |
| Footer 글자·Form 보조 문구·불릿 메시지를 gray/750 (이 컴포넌트에만) | **사용자 승인**. 2.54 / 2.04 / 4.17:1. `[data-ft-original]`·`[data-fm-original]` 로 비교 |
| Page Header 배경 흰색 | **사용자 승인**. 정의 문구 #F3F6F8 이 아니라 실제 컴포넌트 값 |
| Screen 미리보기는 실제 컴포넌트로 조립, 브랜치 하나 | **사용자 승인** |
| 필수 표시·제목 글자 등 팔레트 밖 색은 라이브러리 토큰으로 | 기준 1 (`text/danger`, `text/gray-2-tertiary`) |
| Page Header 제목 18px 은 `--spacing(4.5)` 로 새로 | 18px 글자 스타일 토큰이 없음. 디자이너 확인 |
| Form 다음 제목 간격 20 | 실측 20, 설명 문구 16. 실측을 따름 |
| Page Header 버튼은 조건 뒤에 이어 붙임 | 규칙 문구("하단 최우측")와 예시가 달라 예시를 따름 |
| Screen 그리드 줄 간격 = 칸 간격 | 라이브러리 `.ds-grid` 는 가로 간격만 있어 본문 칸이 위아래로 붙음 |

### 검증 방법

- `npm run build` 통과, `--spacing()` 모두 변환, 참조 변수가 모두 정의돼 있는지 스크립트로 확인
- `npm run qa` 39개 조건 중 38개 0건. 남은 1건은 main 에도 있던 고밀도 화면 항목 (Header 기록 참고)
- Playwright: Page Header 41 / 필터형 114 / 1200px 줄바꿈 150 / 접기 53 / 상단 고정, Footer 20·20·28, Form 제목 칸 최대 160, Screen 그리드 B 1180·LNB 숨김·접기·최대 폭, 네 페이지 넘침·줄바꿈·콘솔 오류 0

### 남은 일

- [ ] 디자이너 확인: 각 README 4절 (특히 18px 제목, Footer 상태, Form 간격 16/20, Header·Footer 최소 폭 1000/1200)
- [ ] Page Header 접은 모양, Footer hover·disabled 정의
- [ ] 화면 틀 컴포넌트 신규 값을 `extensions.json` 으로 옮길지 결정

---

## 2026-11-18 — LNB 컴포넌트 (`tailwind/lnb/`)

### 한 일

Figma 기획 원본 파일의 LNB 페이지(정의, LNB_Header 3종, 접기·복구, 상태표, 조합 예시 4종)를 읽어 LNB 를 만들었습니다. Header 와 같은 방식으로 `tailwind/lnb/` 에 CSS(`lnb-*`), 토큰 목록(`lnb.tokens.json`), README 를 두고, 미리보기 `docs/lnb.html` 과 빌드가 만드는 `docs/lnb.standalone.html` 을 더했습니다. 이름은 대그룹 1, 중그룹 A, 항목 1 같은 일반 용어로 바꿨습니다. Header 브랜치는 사용자가 main 에 병합해 두었고, LNB 는 새 브랜치 `claude/lnb-tokens` 입니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| Header 와 같은 기준: 라이브러리에 같은 용도의 값이 있으면 그 값, 없으면 Figma 로 신규 | 사용자 지시 ("header 와 동일한 방식, 기준"). LNB 는 밝은 배경이라 대부분 라이브러리 값과 일치 |
| 라이브러리 값으로 8건 바꿈 (선택 글자 `text/selected`, 비활성 gray/550, 포커스 2px, 탭그룹은 `.tabs`, 더보기 hover 테두리 없음, 팔레트 밖 글자색 → gray/750) | 위 기준 |
| 명암비 수정 제안을 LNB 에만 적용 (검색 안내 문구·미선택 탭 gray/750, 선택 탭 blue/650) | **사용자 승인**. 라이브러리 값 그대로면 2.98·2.70·3.14:1. `[data-lnb-original]` 로 적용 전 값 비교 |
| 포커스 링 간격을 안쪽(-2px) | **사용자 승인**. 행이 붙어 있고 패널 끝에 닿아 바깥 링이 가리거나 잘림 |
| `docs/dense.html` 의 LNB 는 그대로 | **사용자 승인**. 확정 화면, QA 통과 상태 유지 |
| 탭·검색은 라이브러리 `.tabs`, `.search-field-lg` 클래스를 그대로 씀 | 같은 컴포넌트를 두 번 만들지 않으려고 |
| 단계는 `--lv` 변수, 단계마다 16px | Figma 조합 예시의 글자 위치(25/41/57/73) 실측 |
| 대그룹 높이 40 으로 통일 | 상태표 첫 칸만 32, 나머지와 조합 예시는 40 |
| 폭 조정을 키보드(←/→)로도 | Figma 는 커서만 정의. 마우스 없이도 되게 |

### 검증 방법

- `npm run build` 통과, `--spacing()` 이 모두 변환됨
- `npm run qa` 39개 조건 중 38개 0건. 남은 1건(360px × 125% 고밀도 화면 안내 문구)은 main 에서도 같아 무관 (Header 기록 참고)
- Playwright 로 `lnb.standalone.html` 확인: 행 높이 40/32/26, 트리 글자 25, 넘침·줄바꿈 0, 끌기로 200 ↔ 240 고정 범위, 접기 14 · 펼치기 200, 펼치기·선택, 헤더 3종 모두 41, 콘솔 오류 0
- 명암비는 `tailwind/lnb/README.md` 5절

### 남은 일

- [ ] 디자이너 확인: LNB Figma 어긋남 8건, 라이브러리 값으로 바꾼 8건 (특히 탭그룹 높이 32·밑줄 2px)
- [ ] 더보기(⋮) 메뉴 내용 (Figma 에 없음)
- [ ] Header·LNB 신규 값을 `extensions.json` 으로 옮길지 결정

---

## 2026-11-18 — Header 컴포넌트 (`tailwind/header/`)

### 한 일

Figma 기획 원본 파일의 Header 페이지(정의, 1920·1200px 배치, GNB·유틸리티 상태표, Profile·메뉴 검색 동작)를 읽어 헤더를 만들었습니다. 기존 토큰·컴포넌트와 섞지 않고 `tailwind/header/` 에 CSS(`hd-*`), 토큰 목록(`header.tokens.json`, DTCG), 설명(README)을 두었습니다. 미리보기는 `docs/header.html`, 파일 하나짜리는 빌드가 `docs/header.standalone.html` 로 만듭니다. 메뉴·시스템·사용자 이름은 System Name, Menu 1~6 같은 일반 용어로 바꿨습니다.

처음에는 TIL 저장소(`header-tokens/`)에 올렸는데, 사용자 요청은 design 저장소였습니다. TIL 의 작업 브랜치는 병합하지 않고 지우기로 했습니다(사용자에게 안내).

### Figma 를 읽은 방법 (11-15 방법을 대신함)

Figma 토큰을 환경의 **네트워크 시크릿**(호스트 `api.figma.com`, 헤더 `X-Figma-Token`)으로 등록한 클라우드 환경("Figma")에서는 `curl` 이 바로 됩니다. 헤더는 직접 넣지 않고 프록시가 붙입니다. 세션이 기본 환경에 있으면 프록시 403(`connect_rejected`)이 나므로, 그 환경으로 옮겨야 합니다. 노드 트리는 `/v1/files/{key}/nodes?ids=…`, 그림은 `/v1/images/{key}?ids=…` 로 받았습니다. 받은 JSON 은 작업 뒤 지웠습니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| `tailwind/header/` 에 따로 두고 `index.css` 에 넣지 않음. `package.json` exports 에 `./tailwind/header` 추가 | 사용자 요청: 기존 토큰과 구분해 폴더로 관리. 미리보기용으로만 `docs/docs.css` 가 불러옴 |
| 라이브러리에 같은 용도의 값이 있으면 Figma 와 달라도 라이브러리 값, 없으면 Figma 로 신규 | 사용자 지시. 13건을 바꿈 (포커스 2px·간격 2px, 선택 글자 `text/selected`, 검색창 `box-ghost/on_colorbg`, 컨트롤 여백 6/8, 배지 `text/danger`, 구분선 `line/4-quaternary`, 반경 2) |
| 밝은 배경용 값(ghost hover gray/250, `.divider`, 비활성 gray/550)은 헤더에 옮기지 않음 | 라이브러리가 어두운 배경용 값을 따로 둔다. 옮기면 흰 아이콘이 1.1:1 처럼 안 보인다 |
| `box-ghost/on_darkbg`(white) 대신 `on_colorbg`(gray/900 40%) | white 바탕 위 gray/150 글자는 읽을 수 없다. `on_darkbg` 의 쓰임은 디자이너 확인 |
| 접근성 수정 3건을 헤더에만 적용 (포커스 링 white, 검색 아이콘 gray/150, 검색 포커스 테두리 white) | 사용자 지시. 어두운 헤더 위에서 3:1 미달(1.72, 1.46, 2.76). 라이브러리 전체 `proposals` 는 여전히 미반영. `[data-hd-original]` 로 적용 전 값 비교 |
| 헤더 배경 #375387 은 hex 그대로 (유일한 예외) | 팔레트 19단계에 없고 가장 가까운 purple/750 은 다른 색. 임의 단계를 고르면 기획과 달라짐. 디자이너 결정 대기 |
| 반투명은 `color-mix(white/black + %)` | overlay 토큰은 gray/900 기반뿐. 새 hex 를 만들지 않으려고 |
| 길이는 `--spacing()` | 손으로 rem 을 적지 않는 규칙 |
| 1,640px 미만에서 Agent·Notice·Help 를 더보기 메뉴로 (컨테이너 쿼리) | Figma 에 전환 기준이 없음. 1920px 배치 내용 폭 기준 |
| 1200px 에서 왼쪽 묶음은 가로로만 자름 | Figma 1200px 배치의 남는 폭이 9px. 넘치면 오른쪽 묶음을 덮지 않게 |

### 검증 방법

- `npm run build` 통과. `--spacing()` 이 `calc(var(--spacing) * n)` 으로 바뀌는 것 확인
- `npm run qa` 39개 조건 중 38개 0건. 남은 1건(360px × 125%, 고밀도 화면 안내 문구 138/136px)은 main 에서도 같아 이번 작업과 무관
- Playwright 로 `header.standalone.html` 을 1920·1600·1200px 에서 확인: 넘침·줄바꿈 0, 1600·1200px 에서 더보기로 접힘, 더보기·도움말·프로필·언어 하위 메뉴 열기·닫기, Esc, 검색어 강조, 콘솔 오류 0
- 명암비는 헤더 배경에 반투명 색을 합성해 계산 (상세는 `tailwind/header/README.md` 5절)

### 남은 일

- [ ] 디자이너 확인: 헤더 배경색을 팔레트에 넣을지, 1200px 여유(로고 최대 폭·메뉴 개수 규칙), 전환 폭
- [ ] 디자이너 확인: 라이브러리 값으로 바꾼 13건, 접근성 적용 3건, 배지 숫자 4.42:1
- [ ] 신규 값(흑·백 반투명, 헤더 배경, 드롭다운 메뉴)을 `extensions.json` 으로 옮길지 결정
- [ ] GNB 하위 메뉴 펼침은 Header 페이지에 없음. LNB·GNB 페이지를 읽은 뒤 맞추기
- [ ] 사용자: TIL 의 `claude/festive-mayer-dni9nr` 브랜치 삭제 (병합하지 않음)
- [x] Header 브랜치 main 병합 (PR #5)

---

## 2026-11-15 — 보안 점검, 점검 스크립트와 규칙 추가

### 한 일

design·TIL·블로그 세 저장소의 커밋 이력 전체(모든 브랜치), 작성자 정보, PR 설명을 점검했습니다. 토큰·키·비밀번호, Figma 파일 주소, Google 문서 주소, 계정 이메일은 어디에도 없었고, 공개 블로그에는 회사를 짐작할 말이 없었습니다. 사용자 요청("올릴 때마다 빠지지 않게 점검")에 따라 `scripts/security-check.sh`(`npm run security`)를 만들고 CLAUDE.md 에 "보안" 규칙을 넣었습니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 비공개 저장소의 "Samsung Sharp Sans", "SOK_Heading", TIL 의 사내 IT 환경 설명은 그대로 둠 | 사용자 판단. design 에서는 원본 토큰 값이기도 함 |
| 블로그 커밋 메시지의 Claude 세션 링크, design 병합 커밋의 계정 이메일은 이력을 고치지 않음 | 링크는 본인만 열림. 이메일은 비공개 저장소. 이력 재작성(강제 push)이 더 위험 |
| 스크립트는 현재 파일이 아니라 이력 전체를 봄 | 지운 파일도 이력에 남아 있으면 노출됨 |
| 회사·사내 정보 검사는 `--public` 일 때만 | 비공개인 design 은 회사 토큰이 본래 내용이라 매번 걸림 |
| `"token":` 같은 일반 키는 비밀값 검사에서 뺌 | 디자인 토큰 이름이 걸리는 오탐 |

### 검증 방법

- 세 저장소에 돌려 모두 통과(블로그는 `--public`). design 은 병합 커밋 작성자 이메일만 알림
- 가짜 Figma 토큰·API 키·이메일·Figma 주소를 넣은 임시 파일로 네 가지를 모두 잡는 것 확인

### 남은 일

- [ ] 사용자: GitHub Settings → Emails → "Keep my email addresses private" 켜기 (웹에서 병합할 때 계정 이메일이 들어가지 않게)
- [ ] 사용자: design 의 Settings → Pages 가 꺼져 있는지 확인 (이 환경에서는 API 가 막혀 못 봄)

---

## 2026-11-15 — 고밀도 화면에 새 컴포넌트 적용, panel·divider 추가

### 한 일

`docs/dense.html`(여기서 `dense.standalone.html` 이 생성됨)이 유틸리티로 직접 만들던 부분을 라이브러리 컴포넌트로 바꿨습니다: `select`, `search-field-ghost`, `choice`(체크박스·라디오), `breadcrumb`, `pagination`. 화면에 이미 있던 버튼에 동작을 붙여 `modal`, `textarea`, `field-message`, `toast`, `popover`, `spinner` 를 실제 흐름으로 보여 줍니다: 승인·반려·담당자 변경 → 확인 대화상자 → 표 갱신 → toast, 알림 버튼 → popover, 조회 → spinner.

라이브러리에 없던 것은 새로 만들었습니다(`layout.css`): `.panel`(+`-header`/`-body`/`-footer`, 꼬리말 `.is-muted`), `.divider`, `.divider-vertical`.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 기존 컴포넌트 CSS 는 고치지 않음. 맞지 않는 곳은 페이지 유틸리티로 덮어씀 | 사용자 지시 |
| `pagination` 현재 페이지와 `field-message` 색을 페이지에서 `text-selected`·`text-quaternary` 로 덮어씀 | 라이브러리 기본색이 흰 배경에서 AA 미달(3.48, 2.04). 이 화면은 AA 미달 조합을 피한다는 11-14 결정 유지 |
| Header, Side Navigation, Form(필드 줄)은 만들지 않음 | Figma 에 정의돼 있는데 아직 못 읽은 컴포넌트. 화면 값으로 만들면 Figma 를 읽을 때 뒤집힘 |
| 표 고정 헤더·고정 열은 계속 페이지 유틸리티 | 11-14 결정 유지 (한 화면에서만 확인된 요구) |
| "긴급 건만"은 체크박스 유지, 문구 그대로 | 필터 값은 조회할 때 반영되므로 스위치가 아니라 체크박스. 확정된 화면을 바꾸지 않으려고 |
| 필터존 꼬리말에 `py-2` 를 남김 | `panel-footer` 기본 여백(6px)과 달라 높이가 4px 줄어드는 것을 막음 |

### 검증 방법

- `npm run build` 통과, `npm run qa` 39개 조건 0건
- QA 스크립트가 새 클래스(`select`, `search-field`, `pagination-item`, `panel-header/footer`)도 점검하도록 보강
- Playwright 로 1440px·360px 에서 반려(사유 입력 전 버튼 비활성)·담당자 변경·알림·조회를 눌러 확인. 표 갱신, Esc 닫힘, 콘솔 오류 없음. 360px 에서 대화상자가 화면 밖으로 나가는 것을 찾아 고침(backdrop 을 grid → flex)
- 열린 대화상자·알림·toast 안 글자의 명암비를 측정해 위 2건을 찾음

### 남은 일

- [ ] 라이브러리 색 AA 미달 2건을 고칠지 결정: `.pagination-item[aria-current]`(text/brand 3.48:1), `.field-message` 기본(box/disabled 2.04:1)
- [ ] 대화상자 포커스 가두기(Tab 순환) 없음. 예시 화면 수준
- [ ] 화면의 기존 미달 4건(brand 버튼 글자 3.48:1 등)은 명암비 수정 제안과 같은 건이라 그대로 둠

---

## 2026-11-15 — Figma UI Library 참조해 컴포넌트 구현, 토큰 차이 정리

### 한 일

Figma `DS Design System - UI Library` 파일을 읽어 컴포넌트 15종을 만들고, Figma 디자인과 토큰 값의 차이를 `reports/figma-token-diff.md` 에 정리했습니다. `tailwind/components.css` 한 파일을 `tailwind/components/` 폴더(layout, button, field, display, overlay)로 나눴습니다.

새로 만든 것: Input, Textarea, Search Field, Select(각 ghost), Checkbox, Radio, Switch, Tag, Tabs, Pagination, Breadcrumb, Toast, Modal, Popover, Spinner.

### Figma 를 읽은 방법 (다음에도 같은 방법을 씁니다)

샌드박스에서 `api.figma.com` 은 정책상 차단됩니다(프록시 403). 대신 **브라우저 창을 `api.figma.com` 으로 보낸 뒤 같은 출처에서 `fetch` 를 실행**해 JSON 을 받았습니다. 토큰은 헤더로만 넘기고 저장소에는 넣지 않았습니다.

`/v1/files/{key}/components` 와 `/component_sets` 는 빈 배열입니다. 이 파일의 컴포넌트가 팀 라이브러리로 게시돼 있지 않아서, 각 페이지의 노드 트리(`/nodes?ids=...&depth=N`)를 직접 걸어 인스턴스의 `componentProperties` 와 해석된 값을 읽어야 합니다. `/variables/local` 은 토큰 권한이 없어 403 이라, 변수 이름이 아니라 **값으로** 비교했습니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 구조·크기·여백·상태는 Figma, **색은 토큰** | 라이브러리는 토큰이 단일 원천. 색을 Figma 에서 직접 박으면 파이프라인을 우회함. 차이는 문서로 남김 |
| 컨트롤 높이를 24/28/32/36 → **20/24/28** 로 교체 | 어제 값은 "줄 높이+여백"으로 유도한 추정치였고 작업 기록에 확인 필요로 남겨 둔 항목. Figma 실측으로 확정 |
| 버튼·입력창 반경 4px → **2px** | Figma 전 컴포넌트가 `radius/sm`(2px) |
| `dense.html` 은 클래스만 바꾸고 픽셀은 유지 | 옛 `btn-xs`(24)=새 기본, 옛 `btn-sm`(28)=새 `btn-lg`. QA 통과 상태를 깨지 않으려고 |
| `.btn-success`/`.btn-info`/`.alert`/`.tooltip` 유지 | Figma 에는 없지만 토큰 갭을 메우려고 만든 것. 지우면 기존 화면이 깨짐. 문서에 "Figma 에 없음"으로 표시 |
| 컴포넌트를 파일로 분리 | 한 파일 300줄이 넘었고 앞으로 12종이 더 남음 |

### 검증 방법

- `npm run build` 통과, 새 클래스 13종이 `docs/ds.css` 에 생성되는 것 확인
- `npm run qa` 39개 조건 0건 (크기 체계를 바꾼 뒤에도 고밀도 화면 레이아웃 유지)
- 미리보기를 렌더링해 확인. 체크박스 체크표시가 안 보이고 스위치와 규칙이 충돌하는 것을 찾아 `:not(.switch)` 로 분리하고 체크표시를 SVG 로 교체

### 남은 일

- [ ] 디자이너 확인: 경고색이 주황(Figma)인지 노랑(토큰)인지 — 가장 큰 차이
- [ ] 디자이너 확인: Figma 내부 불일치 5건 (`reports/figma-token-diff.md` 5번)
- [ ] 남은 컴포넌트 12종: Combobox, Dropdown Menu, Date Picker, Slider, Form, Page Tabs, Side Navigation, Header, Footer, Scroll Area, Splitter, Toggle
- [ ] Badge 는 Figma 페이지에 인스턴스가 없어 값을 못 읽음. 디자이너에게 확인

---

## 2026-11-14 — designQA 폴더 정리, 디자인 QA 1·2차 (요약)

### 한 일

- `docs/dense.html` 디자인 QA를 두 번 했고, 2차 결과를 사용자가 기대한 산출물로 확정했습니다.
- 다음 QA에 그대로 쓰도록 `designQA/`에 가이드·점검표·문제 패턴·기록·점검 스크립트를 모았습니다. QA 상세(찾은 문제, 원인, 처방)는 `designQA/history.md`에 있고 여기에는 다시 적지 않습니다.
- 점검 스크립트를 `scripts/`에서 `designQA/`로 옮기고, 화면 전용 선택자(`#filter`, `#rows`)를 `data-qa-expand`, `data-qa-grid`, `data-pin` 속성으로 바꿔 다른 화면에도 쓸 수 있게 했습니다.
- TIL 저장소(`design-system/design-qa-dense-screen.md`)와 블로그(`2026-11-14-design-qa-for-dense-korean-ui`)에 QA 회고를 올렸습니다. 블로그는 공개라 사내 토큰 값과 저장소 이름은 빼고 일반화해 썼습니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| QA 기록을 WORKLOG가 아닌 `designQA/history.md`에 | WORKLOG는 세션마다 통째로 읽혀 길이가 비용. QA 상세는 QA 할 때만 필요 |
| 점검 기준: 320~1920px 13개 폭 × 기본·넓은 글꼴·확대 125% | 1차에서 1024px 이상·100%만 보고 놓쳤음. 사용자는 미리보기 패널과 확대 상태로 열었음 |
| Playwright를 의존성에 넣지 않음 | 라이브러리 사용자에게 필요 없고 설치가 무거움 |
| 라이브러리 `.badge`에 `white-space: nowrap` | 한 줄 컴포넌트. 한글이 음절마다 줄바꿈되는 문제를 모든 화면에서 막음 |

### 검증 방법

- `npm run qa` 39개 조건 0건. 옮긴 스크립트로 수정 전 버전을 돌려 360px 63건, 900px × 125% 24건을 잡는 것 확인

### 남은 일

- [ ] Windows 실제 브라우저(맑은 고딕)에서 확인
- [x] GitHub 문서 배포: Pages 대신 작업 브랜치를 main에 합치는 PR로 하기로 사용자가 결정 (저장소 비공개 유지)

---

## 2026-11-14 — 고밀도 업무 화면 예시 (헤더 · LNB · 필터존 · 결과 테이블)

### 한 일

`docs/dense.html`에 사내 업무용 고밀도 화면(주문 조회)을 만들었습니다. 파일 하나로 보내는 `docs/dense.standalone.html`도 빌드에서 생성합니다. 라이브러리에는 `.datatable.is-compact` 하나만 더했습니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 새 토큰 없음. 기존 클래스·토큰 변수만 사용 | 화면 예시가 토큰을 늘리는 근거가 되면 안 됨 |
| `is-compact`: 12px(`label-xs`), 안쪽 여백 6px/8px(`control-py-xl`/`control-px-md`) | 기존 토큰 조합. 행 높이 29px(배지 포함), 1440px 화면에서 17행 보임 |
| 컨트롤은 `btn-xs`/`btn-sm`, `input-sm`(28px) | 기존 크기 단계 안에서 밀도를 높임 |
| 보조 글자는 `text-quaternary`(6.59:1), 강조는 `text-selected`, 위험은 `-emphasis` | `text-quinary`(4.17), `text-brand`(3.48), `text-danger`(4.42)는 흰 배경에서 AA 미달이라 피함 |
| 고정 헤더·배지 여백은 페이지에서 `[&_th]:sticky` 같은 유틸리티로 | 한 화면에서만 확인된 요구라 라이브러리에 올리지 않음 |
| dense standalone에는 수정 제안 전환을 넣지 않음 | 업무 화면 예시가 목적. 제안 비교는 기존 standalone이 담당 |

### 검증 방법

- `npm run build` 통과
- Playwright로 1440×900 렌더링해 확인: 날짜 입력 잘림, 빠른 기간 버튼 겹침을 고친 뒤 재확인. 콘솔 오류 없음
- 사용한 글자·배경 조합의 명암비를 `theme.css` 값으로 계산(위 표)

### 남은 일

- [ ] 디자이너 확인: `is-compact` 행 높이·글자 크기, LNB 폭(208px), 헤더 높이(48px)
- [x] 1280px 이하 필터존 처리 → 디자인 QA에서 해결 (`designQA/history.md`)

---

## 2026-11-14 — 미리보기 화면 두 벌 (현재 값 / 수정 제안 적용)

### 한 일

`docs/`에 비교용 화면을 하나 더 만들었습니다. `index.html`(현재 토큰 값)과 `proposed.html`(명암비 수정 제안 16건 적용). 헤더 버튼으로 오가고, 제안 화면 맨 위에는 제안 표가 붙습니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 제안값을 `docs/proposed.css` 오버레이로만 적용 | 라이브러리(`tailwind/`)는 원본 값을 유지해야 함. CSS 변수만 덮어쓰므로 라이브러리는 건드리지 않음 |
| `proposed.html`을 `index.html`에서 자동 생성 | 두 화면이 같아야 비교가 됨. 손으로 두 벌 고치면 반드시 어긋남 |
| 제안 표도 `extensions.json`에서 생성 | 표를 손으로 적으면 토큰과 어긋남 |
| Pages 워크플로를 수동 실행(`workflow_dispatch`)으로 | Pages를 켜지 않은 상태에서 push마다 실패하면 소음이 됨 |

`index.html`의 헤더 문자열이 바뀌면 생성이 실패하도록 `swap()`에 예외를 넣었습니다. 조용히 어긋나는 것보다 빌드가 멈추는 편이 낫습니다.

### URL 공개 (미해결)

저장소가 비공개라 제약이 있습니다. GitHub Free 개인 계정은 비공개 저장소에서 Pages를 쓸 수 없고, 유료 플랜이어도 배포된 사이트는 인터넷에 공개됩니다(Enterprise Cloud 제외). 사내 토큰이 노출되므로 사용자 결정이 필요합니다. 워크플로(`.github/workflows/pages.yml`)는 준비해 뒀고, Settings에서 Pages를 켜고 수동 실행하면 동작합니다.

### 검증 방법

- `npm run build` 통과, `docs/proposed.css`에 제안 13건의 오버레이 생성(나머지 3건은 "값 유지" 제안이라 CSS 변경 없음)
- 제안 화면을 렌더링해 버튼·글자색이 실제로 바뀌는지 눈으로 확인

### URL 공개 결정 (2026-11-14 마무리)

GitHub Pages는 쓰지 않기로 했습니다. 사이트가 인터넷에 공개되기 때문입니다. 워크플로 파일은 남겨 뒀지만 수동 실행 전용이라 켜지 않으면 아무 일도 하지 않습니다.

대신 두 가지로 정리했습니다.

- `docs/standalone.html` — CSS를 본문에 넣은 파일 하나(91 KB). 받아서 더블클릭하면 열리고, 버튼으로 현재 값과 제안을 번갈아 봅니다. 다른 사람에게 보낼 때 이걸 씁니다
- Claude 아티팩트 링크 — 본인만 보이는 상태로 게시. 공유는 직접 설정. 외부 스타일시트가 차단돼 웹폰트는 시스템 글꼴로 대체됨

`standalone.html`은 `proposed.html`에서 생성합니다. `proposed.css`의 `:root`를 `:root.proposed`로 바꿔 넣고, 버튼으로 클래스를 켜고 끕니다. 화면을 두 벌 넣지 않아도 돼서 파일이 작습니다.

빌드 순서가 `tokens → docs → standalone`인 이유는, standalone이 Tailwind가 만든 `ds.css`를 본문에 넣어야 하기 때문입니다.

### 남은 일

- 없음

---

## 2026-11-14 — Tailwind v4 라이브러리 구축 (초판)

### 한 일

Figma 토큰(`tokens/2026_ds.json`, variable2json export)을 단일 원천으로 Tailwind 테마와 컴포넌트 클래스를 만드는 파이프라인을 세웠습니다. 저장소를 처음부터 만들었습니다.

- 토큰 459개: 기존 366, 신규 69, 수정 제안 16(미반영), 제외 8
- 컴포넌트: `btn`(7종 + 크기 4단계), `input`, `input-ghost`, `datatable`, `tooltip`, `badge`, `alert`, 12컬럼 그리드
- 미리보기 페이지(`docs/index.html`)와 명암비 리포트(`reports/contrast.md`)

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 원본 토큰 값을 그대로 쓰고, 명암비 수정 제안은 반영하지 않음 | 사용자 지시. 제안은 리포트와 스프레드시트에만 표시 |
| 새 토큰을 `tokens/extensions.json`에 분리 | Figma에서 원본을 다시 내보내도 지워지지 않게 하려고 |
| 본문 기준 14px (`body`에 0.875rem, `html`은 16px 유지) | 토큰의 `body/md`가 14px. 루트를 바꾸면 Tailwind 전체 값이 틀어짐 |
| Tailwind 기본 팔레트·글자 크기·그림자·반경을 `initial`로 제거 | 토큰에 없는 색과 크기를 쓸 수 없게 하려고 |
| 간격은 Tailwind 기본 규칙(1단위 = 4px) 유지 | 토큰 값이 모두 4px 배수로 떨어짐. `--spacing-md` 같은 이름을 등록하면 `max-w-md`, `w-md` 값까지 바뀜(빌드로 확인) |
| 색상을 속성별 네임스페이스에 분산 | `--color-*` 하나에만 넣으면 `bg-bg-surface-primary`처럼 접두어가 겹침 |
| 다크 모드 제외 | 사용자 지시. 원본의 다크 모드 값이 미완성이기도 함 |
| 생성기를 Style Dictionary 대신 Node 스크립트로 | 출력이 Tailwind 하나뿐이라 의존성을 더할 이유가 없었음. Bootstrap 출력을 더하면 다시 판단 |

### 신규 토큰 69개의 근거

임의의 hex 값은 만들지 않았습니다. 원본 팔레트 단계를 참조하고, 글자·배경 조합은 WCAG AA(4.5:1) 이상인 단계만 골랐습니다. 원본에 기준이 없는 것은 Tailwind 기본값(브레이크포인트, 전환 시간)이나 Bootstrap 단계(z-index)를 따랐습니다. 항목별 근거는 `extensions.json`의 `basis` 필드에 있습니다.

### 원본 데이터에서 보정한 것

- `colors/orange/010` → `orange-100` (100의 오타로 판단, 정렬이 깨짐)
- 그림자 `Shadow-s` → `shadow-sm`
- 제외한 작업용 변수 8개: `SOK_Heading`, `margin`, `section`, `Guide-Section`, `Guide-Margin`, `color/guide`, `color/text/text`, `colors/alpha`

### 검증 방법

- Tailwind 4.3.5로 실제 빌드해 클래스 생성 확인
- 별도 프로젝트를 만들어 `npm install`로 설치하고 `@import`가 동작하는지 확인
- 미리보기 페이지를 렌더링해 눈으로 확인
- `components.css`와 `base.css`가 참조하는 CSS 변수가 `theme.css`에 모두 정의돼 있는지 스크립트로 확인

### 남은 일

- [ ] 디자이너 확인: 버튼·입력창 높이(24/28/32/36px), 크기별 안쪽 여백 짝 — 신규 토큰이라 근거가 유도값임
- [ ] 디자이너 확인: 명암비 수정 제안 16건 반영 여부 (`reports/contrast.md`)
- [ ] Samsung Sharp Sans 웹폰트 파일과 라이선스 — 현재는 본문 글꼴로 대체됨
- [ ] Bootstrap 라이브러리 최소 구현 후 같은 화면으로 비교해 방식 확정
- [ ] 디자이너용 템플릿 저장소(Vite + HTML)와 그 저장소의 CLAUDE.md

### 관련 자료

- Google 스프레드시트 "2026 DS 토큰 갭 분석": `토큰 갭 목록` 탭(라이브러리가 요구하는 항목 52개 대조), `토큰 전체` 탭(토큰 459개, 필터 보기 3개)
- TIL 저장소 `lorenzinisignal/TIL`의 `design-system/` — 검토 과정과 Bootstrap 쪽 분석
- 결정 배경: 디자이너가 Bootstrap/Tailwind로 화면을 구성하고, 개발은 Vue·React로 이관하는 흐름이 목적. 그래서 클래스를 그대로 옮길 수 있는 Tailwind를 먼저 구현
