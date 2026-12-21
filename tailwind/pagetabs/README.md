# PageTabs 토큰 정리

- 날짜: 2026-12-20
- 입력: Figma 기획 원본 파일의 PageTabs 페이지 (v0.02)
- 기준: Header·LNB 와 같다. **색·글꼴은 라이브러리 값을 먼저**, Figma 에서는 레이아웃과 요소 배치를 가져온다(2026-12-20 사용자 지시). light 모드만
- 이름·문구는 일반 용어로 바꿨다

| 파일 | 내용 |
|---|---|
| `tailwind/pagetabs/pagetabs.css` | CSS 변수와 클래스. 라이브러리 변수만 참조하고, 길이는 `--spacing()` 으로 쓴다 |
| `tailwind/pagetabs/pagetabs.tokens.json` | 토큰 목록 (W3C DTCG 형식) |
| `docs/patterns/pagetabs.html` | 미리보기 (`ds.css` 사용). 단일 파일(standalone)은 만들지 않는다: 새 단일 파일은 글꼴 선언 줄이 공개용 검사에 새로 잡힌다(`result.html` 과 같음) |

불러오기는 다른 화면 틀 컴포넌트와 같습니다. 패키지(`package.json` 의 `name`)의 `/tailwind` 다음에 `/tailwind/pagetabs` 를 한 줄 더 불러옵니다(`tailwind/header/README.md` 의 예와 같음).

## 1. 정의 (Figma)

- 페이지 하단, Footer 바로 위에 놓는 열린 화면(메뉴) 탭 줄. 메뉴 탭 최대 개수는 개발 환경에 따라 제한한다.
- 구성: A. Page Tab(탭 목록) · C. Empty Area(남는 영역) · B. Tab Control(좌우 이동, 더보기, 전체 닫기, 시스템별 선택 버튼).
- 탭(D. Tab) = 제목 영역(탭 폭에 따라 가변) + 간격 8 + Ghost 버튼 영역(닫기).
- 크기 두 가지
  - 기본(24): 화면 내 콘텐츠 밀도가 매우 높은 경우(제조 공정 서비스 등). 탭 120~180, Tab Control 버튼 24×24 칸(실측 23·24 × 24, 버튼 20). 탭 닫기 버튼 20.
  - `.is-lg`(28): 밀도가 낮은 경우(포털·카탈로그 서비스 등). 탭 160~240, Tab Control 버튼 28×28 칸(실측 27·28 × 28, 버튼 24). 탭 닫기 버튼은 기본과 같은 20 (Figma lg 탭 8개 모두 20×20).
- 처음 탭 폭은 시안에 따라 고정한다. 제목이 길면 말줄임(…).
- 탭이 줄을 넘치면 좌우 버튼이 켜지고, 누를 때마다 숨은 탭이 하나씩 보인다.
- 더보기는 드롭다운 메뉴(열린 탭 목록), 닫기는 전체 닫기 확인 대화상자를 부른다.

## 2. 구조

```
<nav class="pt [is-lg]" aria-label="열린 화면">
  <ul class="pt-list">
    <li class="pt-tab [is-selected]">
      <button class="pt-tab-btn" [aria-current="page"]>제목</button>
      <button class="pt-close" aria-label="제목 닫기"><svg><use href="#i-x"/></svg></button>
    </li> × n
  </ul>                                        (남는 폭 = Empty Area, 줄 바탕)
  <div class="pt-controls">
    <button class="pt-btn" aria-label="이전 탭"><svg class="pt-icon-flip"><use href="#i-chev-r"/></svg></button>
    <button class="pt-btn" aria-label="다음 탭"><svg><use href="#i-chev-r"/></svg></button>
    <button class="pt-btn" aria-label="열린 탭 목록" aria-haspopup="menu" aria-expanded aria-controls><svg class="pt-icon-turn"><use href="#i-more"/></svg></button>
    <button class="pt-btn" aria-label="탭 전체 닫기"><svg><use href="#i-x"/></svg></button>
    (시스템별 버튼은 같은 .pt-btn 으로 이어 붙인다)
  </div>
  <div class="pt-menu" role="menu" hidden> <button class="pt-menu-item" role="menuitem" [aria-current="page"]> × n </div>
</nav>
```

- Screen 안에서는 `.scr-page` 의 마지막 자식으로 둔다. `screen.css` 가 Page 맨 아래에 고정(sticky)한다. LNB 오른쪽, Footer 바로 위에 온다.
- 탭 목록(`.pt-list`)은 스크롤바를 그리지 않는 가로 스크롤 영역이다. 탭 폭 합이 바깥 폭을 넓히지 않는다(`contain: inline-size`).
- 라이브러리는 CSS 만 준다. 아래 동작은 화면이 스크립트로 한다(미리보기·시뮬레이터 스크립트 참고).
  - 좌우 이동: 지금 스크롤 위치에서 다음(이전) 탭 경계로 `scrollLeft` 를 옮긴다. 끝에서 일부만 스크롤된 상태에서도 한 칸씩. 위치는 첫 탭과의 `offsetLeft` 차이로 재면 화면 배율과 상관없다
  - 키보드로 가려진 탭의 제목·닫기 버튼에 오면(`focusin`) 그 탭 전체가 보이게 스크롤한다. 포커스 링이 탭 안쪽에 그려지므로 링도 함께 보인다
  - 열린 탭 목록을 바깥을 눌러 닫을 때, 다른 컨트롤을 눌렀으면 그대로 두고 포커스가 갈 곳이 없는 곳이면 더보기 버튼으로 돌려보낸다
  - 전체 닫기 확인 대화상자는 Tab 이 대화상자 안에서만 돌고, 닫히면 부른 버튼으로 돌아간다. 부른 버튼이 사라지거나 비활성이면 다음에 할 수 있는 행동(탭 추가, 다시 연 첫 탭)으로
  - 전체 닫기는 닫히는 화면의 입력 상태도 지운다(안내 문구와 같게)
- 탭 제목은 버튼이고 선택 탭은 `aria-current="page"`. 닫기 버튼은 탭 hover·포커스일 때만 보인다(Figma Enabled·Selected 에는 없음). 키보드로 탭 제목에 오면 보이므로 Tab 으로 닿는다.
- 미리보기용 상태 클래스: `.is-hover`(탭·버튼), `.is-focus`(탭), `.is-active`(버튼 눌림).

## 3. 토큰 매핑

**그대로 일치**: 줄 높이 `control/h-md` 24 · `h-lg` 28, 테두리 `line/4-quaternary`(gray/400), hover 테두리 `line/3-tertiary`(gray/450), 선택 탭 바탕 `bg/surface-primary`, 선택 탭 위 테두리 `line/5-quinary`(gray/350, Figma Border-3_inner), 글자 `text/gray-2-tertiary`(gray/850, 8.10:1), 글자 스타일 `label/xs`(12/14/400)·선택 `label/sm`(12/14/500), 탭 닫기 버튼 20(`control/h-sm`, 두 크기 모두), Tab Control 버튼 20·lg 24(`control/h-md`), 버튼 hover `bg/button-ghost-hover`(gray/250), 비활성 아이콘 `text/button-ghost-disabled`(gray/550).

**라이브러리 값으로 바꾼 것 (5건)**

| 항목 | Figma | 라이브러리 |
|---|---|---|
| 선택 탭 글자 | blue/550 (흰 바탕 3.48:1) | `text/selected` blue/700 (7.36:1). Header·LNB 와 같음 |
| 포커스 | 네 테두리 1px blue/600 | 라이브러리 포커스 링 2px `color/focus`, 안쪽(-2px). 탭이 붙어 있고 탭 줄이 넘침을 잘라 바깥 링이 가린다 (LNB 와 같은 이유) |
| 버튼 아이콘 | gray/750, md 탭 hover 닫기만 gray/700 | 모두 `text/button-ghost-default` gray/750 |
| 버튼 눌림 | hover 와 같아 보임 | `bg/button-ghost-activated` gray/350. 더보기 메뉴가 열린 동안도 |
| 더보기 메뉴 | Drdw-Base, hover #EDF2F4 (팔레트 밖), 선택 blue/550 | Header 드롭다운과 같은 값(흰 바탕, 그림자 md, 항목 26, label-md). hover gray/250, 선택 `text/selected` |

**신규 (Figma 실측)**: 탭·빈 영역 바탕 gray/350(같은 용도 토큰이 없어 팔레트 단계 참조), 탭 폭 160·lg 200, 탭 여백 왼쪽 12·오른쪽 3(lg 20·7), 제목-닫기 간격 8, Tab Control 칸(왼쪽 경계 1 + 여백 1 + 버튼 + 여백 1, 마지막 칸만 오른쪽 경계), 마지막 탭만 오른쪽 경계, 메뉴는 위로 열림.

**아이콘**: 세트에 왼쪽 꺾쇠·가로 점이 없어 새로 그리지 않고 `i-chev-r` 를 좌우 반전(`.pt-icon-flip`), `i-more` 를 90도 회전(`.pt-icon-turn`, 14)해 쓴다. 닫기는 `i-x`.

## 4. Figma 안에서 어긋나 보이는 것 (디자이너 확인)

| 항목 | 내용 |
|---|---|
| 탭 폭 범위 | 정의는 md 120~180, 컴포넌트 속성은 최소 120·최대 200. 기본 160 으로 함 |
| 닫기 아이콘 색 | md hover 만 gray/700, 나머지 gray/750 |
| 좌우 버튼 비활성 | 탭이 넘치지 않으면 둘 다 비활성으로 함. 「최소 Case」 그림은 오른쪽만 진하다 |
| Pressed 상태 | Enabled·Hover 와 구분되는 값이 없다 |
| 시스템별 버튼 | 자리(분홍 상자)만 있다. 같은 칸 규칙으로 이어 붙인다 |
| 탭 개수 상한 | 「개발 환경에 따라 제한」. 라이브러리는 상한을 두지 않는다 |
| 키보드 | 화살표로 탭 사이를 옮기는 규칙이 없다. 지금은 Tab 으로 제목·닫기 버튼을 차례로 지난다 |

## 5. 검증

`npm run build` 통과. 미리보기와 시뮬레이터에서 크기 24/28, 탭 160/200, Tab Control 칸 23·24/27·28, 말줄임, 좌우 이동(탭 하나씩)·버튼 켜기·끄기, 더보기 메뉴·Esc, 탭 닫기·전체 닫기 확인, 레이아웃 QA 0건, 콘솔 오류 0.
