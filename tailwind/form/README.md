# Form 토큰 정리

- 날짜: 2026-11-19
- 입력: Figma 기획 원본 파일의 Form 페이지
- 기준: Header·LNB 와 같다. 라이브러리에 같은 용도의 값이 있으면 그 값, 없으면 Figma 실측으로 신규. light 모드만
- 이름·문구는 일반 용어로 바꿨다

| 파일 | 내용 |
|---|---|
| `tailwind/form/form.css` | CSS 변수와 클래스. 라이브러리 변수만 참조하고, 길이는 `--spacing()` 으로 쓴다 |
| `tailwind/form/form.tokens.json` | 토큰 목록 (W3C DTCG 형식) |
| `docs/patterns/form.html` | 미리보기 (`ds.css` 사용) |
| `docs/patterns/form.standalone.html` | 파일 하나로 열리는 미리보기 (`npm run build` 가 생성) |

```css
@import "@lorenzinisignal/design/tailwind";
@import "@lorenzinisignal/design/tailwind/form";
```

## 1. 정의 (Figma)

**A. 수직 정렬**
- 첫 제목과 글자류는 6px, 박스류는 8px.
- 두 번째 제목은 16px(설명 문구). 실측은 20px 이라 20 을 씀.
- 체크박스·라디오는 불릿 글자와 같게 다룬다.

**B. 수평 정렬**
- 제목과 내용은 가운데 맞춤(제목 글자와 내용 글자의 줄 높이 기준).
- 제목과 내용 사이 20px. 같은 형식의 제목이 여럿이면 가장 긴 것 기준, 최대 160px, 넘치면 말줄임.
- 다음 Form 까지 24px (마지막 줄 기준).
- 박스 크기 Small / Medium / Large = 컨트롤 높이 20 / 24 / 28.
- 제목 칸 고정 `is-label-fixed`: 제목 칸을 내용 폭 대신 160 으로 고정한다. 한 화면에 구역(패널)이 여러 개일 때 입력 시작 위치를 맞춘다. Form 너비가 400 보다 좁으면 제목 칸은 40% 로 줄고 말줄임된다. 사용자 결정(2026-12-13).
- 선택 줄 `fm-row is-choices`: 라디오·체크박스·스위치만 있는 줄을 컨트롤 높이(20/24/28)에 맞춰 제목과 가운데 정렬한다. 사용자 결정(2026-12-13).

## 2. 구조

```
<div class="fm [is-horizontal is-sm|is-lg is-label-fixed]">
  .fm-group [is-box]
    .fm-title     .fm-title-line: .fm-label(.is-required) + 정보 아이콘(.btn-ghost.btn-sm.btn-icon) + .fm-sub
    .fm-content   .fm-text · .fm-row(컨트롤, 선택만 있으면 .is-choices) · .fm-messages > .field-message · .choice
```

## 3. 토큰 매핑

**그대로 일치**: 제목 `label/lg`·`text/gray-2-tertiary`, 본문 14/20, 정보 아이콘 `.btn-ghost.btn-sm.btn-icon`, 컨트롤 높이 20/24/28, 체크박스 `.choice`, 메시지 `.field-message`(글자 크기).

**사용자 승인 (접근성)**: 보조 문구·불릿 메시지를 gray/750 으로. Figma gray/700 4.17:1, 라이브러리 `.field-message` 기본색 gray/550 2.04:1 → 6.59:1. `[data-fm-original]` 로 적용 전 값.

**라이브러리 값으로 바꾼 것 (2건)**: 필수 표시 `text/danger`(Figma #FF4337 팔레트 밖), 불릿 점 `text/gray-5-senary`(Figma gray/600).

**신규**: 간격 6·8·4·20, 수평 정렬 160·20·24. 수식어 `is-label-fixed`·`fm-row.is-choices`는 새 값 없이 기존 토큰(`--fm-label-max`, `--fm-control-h`)만 쓴다.

## 4. Figma 안에서 어긋나 보이는 것 (디자이너 확인)

| 항목 | 내용 |
|---|---|
| 다음 제목 간격 | 설명 16, 실측 20 (20 으로 함) |
| 박스 M/L 의 여러 줄 입력 | Small 은 여러 줄(54), Medium·Large 는 한 줄 입력(32)처럼 보인다 |
| 필수 표시 색 | #FF4337 이 팔레트 밖 |

## 5. 검증

`npm run build` 통과. Playwright 로 제목 칸 최대 160, 줄바꿈·넘침 0, 콘솔 오류 0.
