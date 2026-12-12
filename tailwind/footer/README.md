# Footer 토큰 정리

- 날짜: 2026-11-19
- 입력: Figma 기획 원본 파일의 Footer 페이지
- 기준: Header·LNB 와 같다. 라이브러리에 같은 용도의 값이 있으면 그 값, 없으면 Figma 실측으로 신규. light 모드만
- 이름·문구는 일반 용어로 바꿨다

| 파일 | 내용 |
|---|---|
| `tailwind/footer/footer.css` | CSS 변수와 클래스. 라이브러리 변수만 참조하고, 길이는 `--spacing()` 으로 쓴다 |
| `tailwind/footer/footer.tokens.json` | 토큰 목록 (W3C DTCG 형식) |
| `docs/patterns/footer.html` | 미리보기 (`ds.css` 사용) |
| `docs/patterns/footer.standalone.html` | 파일 하나로 열리는 미리보기 (`npm run build` 가 생성) |

```css
@import "@lorenzinisignal/design/tailwind";
@import "@lorenzinisignal/design/tailwind/footer";
```

## 1. 정의 (Figma)

- 서비스 맨 아래에 놓인다. 정보는 오른쪽 정렬(여백 20).
- 최소 1200, 최대 1920 (여백 포함). 최소보다 좁으면 잘리고, 최대보다 넓으면 배경만 이어진다.
- Compact(높이 20): 콘텐츠 밀도가 높은 화면. Cozy(높이 28): 균형 잡힌 밀도.
- 레이아웃이 가운데 정렬이면 정보도 가운데 (`.is-center`).
- 배경·경계선 색은 시안에 따라 바꿀 수 있다.

## 2. 구조

```
<footer class="ft [is-cozy] [is-center]">
  .ft-inner   .ft-link × n · .ft-copy (© 아이콘 + 문구) · .ft-label (CONFIDENTIAL 같은 표시)
```

## 3. 토큰 매핑

**그대로 일치**: 배경 `bg/background`(gray/250), 위 경계선 `line/4-quaternary`, 글자 `label/xxs`(11/12/400).

**사용자 승인 (접근성)**: 글자를 gray/750(`text/gray-3-quaternary`)으로. Figma 는 gray/750 투명도 60%(2.54:1), 저작권 gray/600(2.04:1). 적용 후 5.79:1. `[data-ft-original]` 로 적용 전 값을 본다.

**라이브러리 값으로 바꾼 것 (2건)**: 비활성 글자 `text/gray-6-septenary`(Figma 는 세 상태 값이 같음), 표시 상자 테두리·배경 `border/default`·`bg/surface-tertiary`(Figma 배경 #EDF2F4 팔레트 밖).

**신규**: 높이 20/28, 좌우 20, 간격 8, 최대·최소 폭, hover 밑줄.

## 4. Figma 안에서 어긋나 보이는 것 (디자이너 확인)

| 항목 | 내용 |
|---|---|
| 상태 3종 | Enabled·Hover·Disabled 값이 모두 같다. hover 는 밑줄, disabled 는 라이브러리 비활성 글자로 정함 |
| 글자 투명도 | 60% 투명도로 2.54:1 (사용자 승인으로 투명도 없앰) |
| 표시 상자 | 그림(벡터 글자)으로 그려져 있다. 글자(7px, 자간 0.04em)로 만듦 |
| 회사 이름 | 저작권 문구의 회사 이름은 예시 문구(Company)로 바꿈 |

## 5. 검증

`npm run build` 통과. Playwright 로 높이 20/20/28, 넘침 0, 콘솔 오류 0.
