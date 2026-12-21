# Screen 토큰 정리

- 날짜: 2026-11-19
- 입력: Figma 기획 원본 파일의 Screen (Page, Grid) 페이지
- 기준: Header·LNB 와 같다. 라이브러리에 같은 용도의 값이 있으면 그 값, 없으면 Figma 실측으로 신규. light 모드만
- 이름·문구는 일반 용어로 바꿨다

| 파일 | 내용 |
|---|---|
| `tailwind/screen/screen.css` | CSS 변수와 클래스. 라이브러리 변수만 참조하고, 길이는 `--spacing()` 으로 쓴다 |
| `tailwind/screen/screen.tokens.json` | 토큰 목록 (W3C DTCG 형식) |
| `docs/patterns/screen.html` | 미리보기 (`ds.css` 사용) |
| `docs/patterns/screen.standalone.html` | 파일 하나로 열리는 미리보기 (`npm run build` 가 생성) |

```css
@import "@lorenzinisignal/design/tailwind";
@import "@lorenzinisignal/design/tailwind/screen";
```

영역 컴포넌트(`header`, `lnb`, `pageheader`, `pagetabs`, `footer`)도 각각 불러온다. 이 파일은 배치만 맡는다.

## 1. 정의 (Figma)

- Screen 은 Header, Page, Footer 로 이루어진다. Left Panel(LNB)은 선택. Page 는 Page Header 와 Page Contents.
- 작업 크기 1440×940, 1920×940. 최소 1200(미만은 잘림), 최대 제한 없음(필요하면 1920, 넘으면 배경만).
- 요소별 폭: Header·Footer 1000~제한 없음, LNB 200~240, Page Header·Contents 는 LNB 와 Header 에 따름.
- 그리드는 왼쪽 정렬(가변폭) 또는 가운데 정렬(고정폭) 중 하나. 가운데 정렬은 폭을 바꿀 수 있다.

## 2. 구조

```
<div class="scr [is-capped]">
  <header class="hd">…</header>
  <div class="scr-body">
    <aside class="lnb">…</aside>            (선택)
    <div class="scr-page">
      <header class="ph">…</header>         (스크롤해도 위에 고정)
      <div class="scr-contents">
        <div class="ds-container-fluid | ds-container-fixed"><div class="ds-grid">…</div></div>
      <div class="pt">…</div>             (선택, PageTabs: Page 맨 아래에 고정)
  <footer class="ft">…</footer>
```

## 3. 토큰 매핑

**그대로 일치**: 그리드 A = `.ds-container-fluid`(12칸, 간격 16, 좌우 20), 그리드 B = `.ds-container-fixed`(칸 80, 간격 20, 1180), 본문 바탕 `bg/surface-quaternary`(gray/150).

**신규**: 최소 1200, 최대 1920(선택, `.is-capped`), 최대 폭 밖 배경 `bg/background`, 본문 위아래 20, 그리드 줄 간격(= 칸 간격).

## 4. Figma 안에서 어긋나 보이는 것 (디자이너 확인)

| 항목 | 내용 |
|---|---|
| Header·Footer 최소 폭 | Screen 정의는 1000, Header·Footer 페이지는 1200 |
| 가변폭 그리드 | Column_A 이름에 1452px 이 적혀 있지만 가변폭 |
| 본문 위아래 여백 | 정의되지 않음 (20 으로 함) |

## 5. 검증

`npm run build` 통과. Playwright 로 1920 조립 화면, 그리드 B 1180, LNB 숨김·접기, 최대 폭 제한, 콘솔 오류 0.
