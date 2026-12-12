# Page Header 토큰 정리

- 날짜: 2026-11-19
- 입력: Figma 기획 원본 파일의 Page Header 페이지
- 기준: Header·LNB 와 같다. 라이브러리에 같은 용도의 값이 있으면 그 값, 없으면 Figma 실측으로 신규. light 모드만
- 이름·문구는 일반 용어로 바꿨다

| 파일 | 내용 |
|---|---|
| `tailwind/pageheader/pageheader.css` | CSS 변수와 클래스. 라이브러리 변수만 참조하고, 길이는 `--spacing()` 으로 쓴다 |
| `tailwind/pageheader/pageheader.tokens.json` | 토큰 목록 (W3C DTCG 형식) |
| `docs/patterns/pageheader.html` | 미리보기 (`ds.css` 사용) |
| `docs/patterns/pageheader.standalone.html` | 파일 하나로 열리는 미리보기 (`npm run build` 가 생성) |

```css
@import "@lorenzinisignal/design/tailwind";
@import "@lorenzinisignal/design/tailwind/pageheader";
```

## 1. 정의 (Figma)

- 페이지 맨 위에 놓이고, 스크롤할 때 위에 고정된다. 조회 조건(Filter)을 품을 수 있다.
- 아래 페이지 전체에 영향을 주는 Tab·Button·Breadcrumb 을 함께 놓을 수 있다 (`.ph-aside`).
- 기본형: 높이 40, 좌우 12. 필터형: 상자마다 8px, 폭이 모자라면 아래로 쌓인다. 1200px 미만은 잘린다.
- 선택 상자 기본 폭 120px. 시안에서 다르게 정한 곳만 그 폭을 쓴다.

## 2. 구조

```
<header class="ph [has-filter] [is-static]">
  .ph-title-row   .ph-title (18/24/600) + .btn.btn-ghost.btn-icon (즐겨찾기·도움말) [+ .ph-aside]
  .ph-divider     (필터형) gray/350
  .ph-filters     .ph-field (.ph-label + .select) × n · 기간(.ph-range) · .ph-actions
                  [.ph-field.is-wide 170] [.ph-field.is-detail hidden] [.ph-presets 빠른 기간]
                  .ph-actions 안 .btn.ph-detail-toggle (상세 조건 펼치기, aria-expanded)
  .ph-toggle      (필터형) 아래 가운데 접기 손잡이 60×12
```

## 3. 토큰 매핑

**그대로 일치**: 경계선 `line/4-quaternary`, 제목·필터 구분선 `line/5-quinary`, 제목 굵기 600, 이름표 `label/sm`, 선택 상자 `.select`(24, 여백 8/6, 테두리 gray/450), 입력 `.input`, 버튼 `.btn-secondary`·`.btn-brand`, 아이콘 버튼 `.btn-ghost.btn-icon`, 체크박스 `.choice`.

**라이브러리 값으로 바꾼 것 (4건)**

| 쓰임 | Figma | 라이브러리 값 |
|---|---|---|
| 제목·이름표 글자 | #384047 (팔레트 밖) | `text/gray-2-tertiary` gray/850 |
| 필수 표시 * | #FF4337 (팔레트 밖) | `text/danger` red/650 |
| 버튼 앞 구분선 | gray/900 20%, 높이 12 | `.divider-vertical` gray/400 (높이 12 로) |
| 기간 체크박스 크기 | 12 | `.choice` (14) |

**사용자 승인**: 배경은 흰색(`bg/surface-primary`). 정의 문구의 Neutral_04(#F3F6F8)가 아니라 실제 컴포넌트 값을 따랐다.

**신규**: 여백 8/12, 간격 8, 제목 크기 18·줄 높이 24(글자 스타일 토큰 없음), 상자 폭 120·170, 상자 간격 8·12, 이름표 간격 2, 접기 손잡이 60×12, 상단 고정.

## 4. Figma 안에서 어긋나 보이는 것 (디자이너 확인)

| 항목 | 내용 |
|---|---|
| 배경색 | 정의 문구 #F3F6F8, 컴포넌트는 흰색 (흰색으로 함) |
| 버튼 위치 | 규칙은 "공간이 없으면 하단 최우측", 예시는 줄바꿈 뒤에도 왼쪽에 이어 붙음. 예시를 따름 |
| 18px 제목 | 글자 스타일 토큰에 18px 이 없다 |
| 접기 동작 | 손잡이 모양만 있고, 접었을 때 모양은 정의돼 있지 않다 (조건과 구분선을 숨김) |
| 날짜 상자 폭 170 | 값(118)과 아이콘 둘(34)이 빠듯하다. 넓은 글꼴(맑은 고딕 흉내)에서 값이 134 가 돼 잘려, 기본 170 은 지키고 글자에 맞춰 늘어나게 했다 (`field-sizing: content`, 지원하지 않는 브라우저는 170 고정). 기본 폭을 넓힐지 확인 |

## 5. 검증

`npm run build` 통과. Playwright 로 기본형 41, 필터형 114(경계 포함), 1200px 에서 줄바꿈(150), 접기(53), 스크롤 고정, 콘솔 오류 0.
