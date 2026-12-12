# LNB 토큰 정리

- 날짜: 2026-11-18
- 입력: Figma 기획 원본 파일의 LNB 페이지 (정의, LNB_Header 3종, Scale 축소·복구, LNB_Body 상태표, 조합 예시 4종)
- 기준: Header(`tailwind/header/`)와 같다. 라이브러리에 같은 용도의 값이 있으면 그 값, 없으면 Figma 실측으로 신규. light 모드만
- 메뉴·그룹 이름은 일반 용어로 바꿨다 (대그룹 1, 중그룹 A, 항목 1, LNB 제목)

| 파일 | 내용 |
|---|---|
| `tailwind/lnb/lnb.css` | CSS 변수(`--lnb-*`)와 클래스(`lnb-*`). 라이브러리 변수만 참조하고, 길이는 `--spacing()` 으로 쓴다. 탭은 `.tabs`, 검색은 `.search-field` 를 그대로 쓴다 |
| `tailwind/lnb/lnb.tokens.json` | 토큰 목록 (W3C DTCG 형식). 참조 토큰, Figma 실측, 상태 |
| `tailwind/lnb/README.md` | 이 문서 |
| `docs/patterns/lnb.html` | 미리보기 (`ds.css` 사용) |
| `docs/patterns/lnb.standalone.html` | 파일 하나로 열리는 미리보기 (`npm run build` 가 생성) |

기존 컴포넌트와 따로 둔다. 쓰는 쪽에서 한 줄 더 불러온다.

```css
@import "@lorenzinisignal/design/tailwind";
@import "@lorenzinisignal/design/tailwind/lnb";
```

## 1. 정의 (Figma)

- 폭은 가변 200~240px. 글자 영역은 좌우 20px 여백을 지키고, 넘치면 말줄임(…)과 툴팁으로 전체 이름을 보인다.
- LNB 는 LNB_Body 로 이루어지고, LNB_Header 는 필요할 때 위에 붙인다.
- LNB_Body 는 항목(Item), 중그룹 트리(Tree), 대그룹 아코디언(Accordion)을 따로 또는 섞어 쓴다.
- LNB_Header 오른쪽의 ◂ 버튼으로 LNB 를 접고(14px 만 남음), ▸ 로 다시 편다. 오른쪽 경계선은 hover 때 색이 바뀌고, 폭 조정이 가능하면 조정 커서가 나온다.

## 2. 구조

```
<aside class="lnb">
  <div class="lnb-header">            LNB_Header: 40 + 아래 경계 1
    <div class="lnb-header-main">     일반(+ 아이콘, 제목) · 탭그룹(.tabs) · 검색(.search-field-lg)
    <button class="lnb-scale">        ◂ 접기 (19px)
  <button class="lnb-expand">         ▸ 펼치기 (접었을 때만)
  <nav class="lnb-body">
    .lnb-acc-btn + .lnb-acc-panel     대그룹: 40, 12/14/500, 펼치면 chevron 위로
    .lnb-tree-btn + .lnb-tree-panel   중그룹: 1단계 32 (12/14/500), 2단계 이상 26 (.is-sub, 12/14/400)
    .lnb-items > .lnb-item            항목: 26, 12/14/400, 선택 막대 3px, 더보기(⋮)
    .lnb-divider                      구분선 (.is-inset 좌우 10, .has-upper 위 4)
  <div class="lnb-resizer">           폭 조정 손잡이 (200~240)
```

단계는 `style="--lv: 2"` 처럼 준다. 단계마다 16px 들어간다.

| 요소 | 1단계 | 2단계 | 3단계 |
|---|---|---|---|
| 트리 화살표 / 글자 시작 | 8 / 25 | 24 / 41 | 40 / 57 |
| 항목 글자 시작 (점 없음) | 25 | — | — |
| 항목 글자 시작 (점 있음, 상위 트리 + 16) | 41 | 57 | 73 |

### 조합 규칙 (Figma 3절)

| 조합 | 규칙 | 클래스 |
|---|---|---|
| 항목만 | 첫 항목 위 4px, 끝 구분선 위 4px | `.lnb-items.is-top`, `.lnb-divider.has-upper` |
| 1단계 트리 + 항목 | 펼친 트리와 첫 항목 사이 -4px, 펼친 트리 끝 구분선 위 4px, 점 없음 | 자동 (`[aria-expanded="true"] + panel`), `.has-upper` |
| 2단계 이상 섞임 | 모든 항목 앞에 점 | `.lnb-items.has-bullet` |
| 대그룹 + 트리 | 트리 사이 구분선을 좌우 10px 들여 씀 | `.lnb-divider.is-inset` |

## 3. 토큰 매핑

상태: **일치** = 값이 같다 · **GitHub 적용** = Figma 와 달라 라이브러리 값으로 바꿨다 · **근사** = 반올림 수준 차이 · **신규** = 라이브러리에 없어 만들었다 · **접근성 적용** = 사용자 승인으로 명암비 수정 제안값을 LNB 에만 적용

LNB 는 밝은 배경이라 Header 와 달리 라이브러리 값이 대부분 그대로 맞는다.

### 그대로 일치한 것

배경 `bg/surface-senary`(gray/200), 경계선·구분선 `line/4-quaternary`(gray/400), 경계선 hover `line/3-tertiary`(gray/450), 글자 `text/gray-3-quaternary`(gray/750), 아이콘 `icon/enabled-1-primary`, 비활성 아이콘 `icon/disabled`, 항목 hover `bg/surface-tertiary`(gray/100), 선택·포커스 배경 `bg/surface-secondary`(gray/050), 선택 막대 `shape/brand`(blue/550), 글머리 점 `text/gray-5-senary`(gray/650), 헤더 글자 `label/lg`, 대그룹·1단계 `label/sm`, 2단계·항목 `label/xs`, 검색창 `.search-field-lg`(28, 흰 배경, 테두리 gray/450, 여백 8/6), 더보기 16(`size/icon/sm`), 접기 버튼 hover `bg/surface-secondary`.

### 라이브러리(GitHub) 값으로 바꾼 것 (8건)

| 쓰임 | Figma | 라이브러리 값 |
|---|---|---|
| 선택 항목 글자 | #0077C8 (≈ blue/600) | `text/selected` **blue/700** (4.29 → 7.10:1) |
| 비활성 글자 (트리) | gray/600 | `text/gray-6-septenary` **gray/550** (항목·대그룹과 통일) |
| 포커스 | #0077C8 · #0E71CC, 1px | `focus/ring` blue/600, **2px** (간격은 아래 승인 사항) |
| 탭그룹 | 높이 38, 밑줄 3px, 미선택 밑줄 gray/400 | 라이브러리 `.tabs`: **높이 32, 밑줄 2px**, 미선택 밑줄 없음 |
| 더보기 hover | gray/250 + 테두리 gray/350 | ghost 버튼 hover gray/250, **테두리 없음** |
| 2단계 트리 글자 | #2F363C (팔레트 밖) | **gray/750** (1단계와 같은 `text/gray-3-quaternary`) |
| 조합 예시의 항목 글자 | gray/850 | **gray/750** (상태표 값) |
| 2단계 트리 포커스 글자 | #384047 (팔레트 밖) | 글자색 바꾸지 않음 (gray/750) |

### 사용자 승인 사항 (2026-11-18)

| 항목 | 결정 | 이유 |
|---|---|---|
| 명암비 수정 제안을 LNB 에만 적용 | 검색 안내 문구 gray/650 → **gray/750** (2.98 → 6.59), 미선택 탭 gray/650 → **gray/750** (2.70 → 5.95), 선택 탭 blue/550 → **blue/650** (3.14 → 5.16) | Header 와 같은 방식. 라이브러리 전체 `proposals` 는 미반영. `[data-lnb-original]` 로 적용 전 값을 본다 |
| 포커스 링 간격을 안쪽(-2px)으로 | 색·두께는 라이브러리, 간격만 안쪽 | 행이 위아래로 붙어 있고 좌우가 패널 끝에 닿아 바깥 링이 가리거나 잘린다 |
| 옛 `docs/dense.html` 의 LNB 는 그대로 두었음 | 2026-12-12 사용자 결정으로 `dense.html` 은 삭제됨. LNB 를 쓴 조립 예시는 `docs/screens/screen-dense/index.html` | 당시 확정 화면, QA 통과 상태 유지 |

### 신규로 만든 것 (라이브러리에 없음)

| 토큰 | 값 | 이유 |
|---|---|---|
| `--lnb-w`, `-min`, `-max`, `-collapsed` | 200, 200~240, 14 | LNB 컴포넌트가 없다 |
| `--lnb-header-*` | 높이 40, 여백 10/12, 간격 10, 접기 버튼 19 | 〃 |
| `--lnb-acc-*` | 높이 40, 여백 0/7/0/12, 간격 8 | 〃 |
| `--lnb-tree-*`, `--lnb-indent` | 32 / 26, 왼쪽 8, 간격 3, 단계 16 | 〃 |
| `--lnb-item-*` | 높이 26, 왼쪽 25, 막대 3 | 〃 |
| `--lnb-group-overlap`, `--lnb-upper-spacing` | -4, 4 | Figma 조합 규칙 |
| `--lnb-text-px` | 20 | Figma 정의의 글자 영역 여백 |
| 폭 조정 | 경계선 끌기, 손잡이에 포커스 두고 ←/→ (8px 씩) | Figma 는 커서만 정의. 키보드로도 되게 함 |

## 4. Figma 안에서 어긋나 보이는 것 (디자이너 확인)

| 항목 | 내용 |
|---|---|
| 대그룹 높이 | 상태표 첫 칸(Enabled)만 32, 나머지와 조합 예시는 40. 40 으로 통일함 |
| 트리 비활성 글자 | 트리만 gray/600, 항목·대그룹은 gray/550 |
| 팔레트 밖 글자색 | 2단계 트리 #2F363C, 포커스 #384047, 선택 항목 #0077C8, 포커스 테두리 #0E71CC |
| 항목 글자색 | 상태표 gray/750, 조합 예시(점 있는 항목) gray/850 |
| hover 상태 | 대그룹·트리에는 hover 가 정의돼 있지 않다 (항목만 있음). 그대로 둠 |
| 선택 막대 명암비 | blue/550 막대가 gray/050 배경 위 3.36:1 (기준 3:1 통과, 여유 적음) |
| 탭 미선택 밑줄 | Figma 는 gray/400 3px, 라이브러리 `.tabs` 는 없음 |
| 더보기 메뉴 | 더보기(⋮)를 눌렀을 때 펼쳐지는 메뉴가 정의돼 있지 않다 |

## 5. 명암비

| 조합 | 명암비 |
|---|---|
| 글자 gray/750 / 배경 gray/200 | 5.95 |
| 글자 gray/750 / hover gray/100 | 6.19 |
| 선택 글자 blue/700 / gray/050 | 7.10 |
| 미선택 탭 gray/750 / gray/200 (적용) | 5.95 |
| 선택 탭 blue/650 / gray/200 (적용) | 5.16 |
| 검색 안내 문구 gray/750 / 흰색 (적용) | 6.59 |
| 포커스 링 blue/600 / gray/200 (기준 3:1) | 4.01 |
| 선택 막대 blue/550 / gray/050 (기준 3:1) | 3.36 |
| 비활성 gray/550 / gray/200 | 1.84 (기준 대상 아님) |

## 6. 검증

- `npm run build` 통과 (`--spacing()` 이 모두 `calc(var(--spacing) * n)` 으로 바뀜)
- Playwright 로 `docs/patterns/lnb.standalone.html` 확인: 행 높이 40/32/26, 트리 글자 25, 넘침·줄바꿈 0, 경계선 끌기로 200 ↔ 240 (범위 밖으로 안 나감), 접기 14 · 펼치기 200, 대그룹·트리 펼치고 접기, 항목 선택, 헤더 3종 모두 41, 콘솔 오류 0

## 7. 남은 것

- [ ] 디자이너 확인: 4절의 어긋남 8건
- [ ] 디자이너 확인: 라이브러리 값으로 바꾼 8건, 특히 탭그룹(높이 32·밑줄 2px)과 선택 글자 blue/700
- [ ] 더보기(⋮) 메뉴 내용과 모양 (Figma 에 없음)
- [ ] 신규 값을 `extensions.json` 으로 옮길지 결정
