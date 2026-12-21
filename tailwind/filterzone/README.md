# Filter Zone 토큰 정리

- 날짜: 2026-12-21
- 입력: Figma 기획 원본 파일의 Filter Zone 페이지. 텍스트 명세 하나(Filter_Zone_Specification: 구조, 유형 5종, 배치 규칙 10개)만 있고 그림 예시는 없다
- 기준(사용자 승인 D1~D10): 라이브러리에 같은 용도의 값이 있으면 그 값, 없으면 Figma 로 신규. 구조·배치 규칙은 Figma 명세. light 모드만
- 항목·값은 모두 예시다

| 파일 | 내용 |
|---|---|
| `tailwind/filterzone/filterzone.css` | CSS 변수와 클래스. Page Header·라이브러리 변수만 참조하고, 길이는 `--spacing()` 으로 쓴다 |
| `tailwind/filterzone/filterzone.tokens.json` | 토큰 목록 (W3C DTCG 형식) |
| `docs/patterns/filterzone.html` | 미리보기 (`ds.css` 사용). 단일 파일은 만들지 않는다(공개용 검사의 글꼴 선언 줄) |

불러오기: 패키지(`package.json` 의 `name`)의 `/tailwind`, `/tailwind/pageheader` 다음에 `/tailwind/filterzone` 을 한 줄 더 (PageTabs 와 같은 방식).

Page Header 안 조회 조건 자리(`.ph-filters` 대신)에 `.fz` 를 둔다. 필드는 Page Header 의 `.ph-field`·`.ph-label`·`.ph-range`·`.ph-date`·`.ph-presets` 를 그대로 쓴다. 기존 `.ph-filters` 는 바꾸지 않았다.

## 1. 정의 (Figma 명세 요약)

- 유형 블록을 위에서 아래로 쌓는다. 블록 안 필드는 격자 없이 가로로 흐르고 줄바꿈된다.
- 유형 1 단일 행(필드 1~4개): 지속형(값이 칸에 남고 조회 버튼) · 즉시 실행형(고르면 바로 조회, 값은 아래 칩, 칸은 처음으로).
- 유형 2 다행 격자(5~12개+): 첫 줄만 보이고 나머지는 More/Less 토글.
- 유형 3 좌측 레이블 섹션: 왼쪽 고정 섹션 이름, 오른쪽 흐름 필드. 핵심은 항상 펼침, 고급은 섹션 머리로 접고 펼침.
- 유형 4 쿼리 빌더: [항목]+[연산자]+[값] 문장, 조건 추가, AND·OR 외에 NOT·AND NOT, 줄 끝 삭제.
- 유형 5 스코프 리스트: 범주별 목록 칸(검색 + 체크 목록), 연쇄(drill-down)·독립 둘 다. 영역 맨 아래에만.
- 규칙: 필드 폭 고정(RULE_01) · 열 수 자연 증가(02) · 왼쪽 위→오른쪽 아래 흐름(03) · 버튼을 필드와 떼어 오른쪽 위/아래(04, 유형 1 예외) · 연쇄 필터 왼쪽 상위, 상위가 바뀌면 하위를 비우고 비활성(05) · 즉시 반영이면 조회 버튼 없음(06) · "선택하세요" 금지, 미지정은 전체(07) · 처음에는 펼침(08) · 접어도 값 유지(09) · 필드 수로 유형 고르기(10).

## 2. 구조

```
<form class="fz" data-type="single|chip|grid|labeled|builder|scope">      블록을 세로로 쌓음 (간격 8)
  .fz-row                .ph-field × n (흐름 배치, 간격 8/12)
    [.ph-actions]        유형 1: 필드 뒤에 붙은 버튼
    [.fz-actions]        유형 2: 그 줄 오른쪽 끝(첫 줄 = 오른쪽 위). 앞에 .ph-detail-toggle
  .fz-row.is-more[hidden] 유형 2: 접히는 줄. 첫 줄에 둘 필드는 마크업에서 정한다
  .fz-chips              유형 1 즉시 실행형: .tag + .tag-close × n, 끝에 .btn-ghost 「전체 해제」(칩이 없으면 .fz-section-summary 보조 문구)
  .fz-section            유형 3: .fz-section-label(span 핵심 | button[aria-expanded] 고급) + .fz-row
  .fz-builder            유형 4: .fz-rule × n
    .fz-rule             .fz-rule-logic(select. 첫 줄 「조건」·NOT, 이후 AND·OR·AND NOT·OR NOT. 고를 수 없으면 span 「조건」) · 항목 · 연산자 · 값 0~2 · .fz-rule-remove
  .fz-scope              유형 5: .fz-pane × n (최소 180, 남는 폭을 칸 수로 나눔)
    .fz-pane[.is-disabled] .fz-pane-head(이름 + .fz-pane-count) · .search-field-sm · ul.fz-pane-list > li > .choice
  .fz-actions.is-end     유형 3~5: 맨 아래 오른쪽 버튼 줄(위 구분선). 왼쪽 묶음은 .fz-actions-start (조건 추가 등)
```

유형 고르기(RULE_10): 필드 1~4개면 단일 행, 5개 이상이고 두 줄이 되면 다행 격자 이상. 블록은 섞어 쌓는다(예: 기간 한 줄 + 쿼리 빌더, 한 줄 + 스코프 리스트).

동작(스크립트가 할 일)

| 대상 | 동작 |
|---|---|
| 다행 격자 | `.ph-detail-toggle` `aria-expanded`·`aria-label` 토글, `.fz-row.is-more` `hidden`. 처음에는 접힘(첫 줄만) |
| 즉시 실행형 | 값을 고르면 조회하고 칩을 더한 뒤 칸을 「전체」로. 같은 칩은 한 번만. 칩 닫기·전체 해제 후 포커스는 첫 필드로 |
| 섹션 | `button.fz-section-label` `aria-expanded` 토글, `aria-controls` 의 `.fz-row` `hidden`. 처음에는 펼침 |
| 쿼리 빌더 | 첫 줄 논리는 「조건」 또는 NOT(그 조건 부정), 이후 AND · OR · AND NOT · OR NOT. 왼쪽부터 차례로 계산, 괄호 묶음 없음, 값이 빈 조건은 건너뜀. 연산자에 따라 값 칸 0~2개. 조건이 하나면 삭제 비활성 |
| 연쇄 | 상위 값이 바뀌면 그 아래 모든 칸의 값을 비우고(유효한 값이어도), 상위가 「전체」(또는 선택 없음)인 동안 하위 `disabled`. 스코프 리스트는 `.fz-pane.is-disabled` + 입력 `disabled` |
| 공통 | 접기·펼치기로 값을 지우지 않는다. 초기화 버튼만 지운다. 접혀 있는 상세 조건(다행 격자 둘째 줄, 좌측 레이블 고급 섹션)은 조회에 쓰지 않고, 다시 펼치고 조회하면 쓴다. 독립 목록과 목록 검색은 선택을 지우지 않는다 |

## 3. 토큰 매핑

**라이브러리 값 (Figma 값이 없거나 달라도 라이브러리)**: 블록 간격 8(`--ph-gap`), 필드 간격 8/12(`--ph-field-gap-x/y`), 필드 폭 120/170(`--ph-field-w`, `--ph-date-w`), 칩 간격 4, 섹션 이름 칸 160(Form 제목 칸과 같은 값), 섹션 이름 색 gray/850 · 구분선 gray/350(Page Header 값), 논리 상자 120, 목록 칸 테두리 gray/400 · 머리 바탕 gray/50(표 머리글) · 머리 글자 gray/850 · 항목 높이 24 · 좌우 8 · hover gray/250(표 행 hover).

| 쓰임 | Figma | 라이브러리 값 |
|---|---|---|
| 필드 폭 | 최소 180 (RULE_01) | 120 / 넓은 칸 170 (사용자 승인 D2) |
| 영역 최소 폭 | 1024 미만이면 줄바꿈을 멈추고 가로 스크롤 | 따로 두지 않음. Screen 최소 1200 을 따른다 (D3) |
| 열 수 | 1024 에서 4열, 넓으면 6~8열 | 필드 폭 120 기준 흐름 배치. 열 수를 고정하지 않음 |

**신규 (2개)**: 스코프 리스트 칸 최소 폭 180(Figma RULE_01 의 표준 폭), 목록 높이 160(항목 6개 + 여백, Figma 값 없음).

**구조 결정 (사용자 승인)**: 버튼은 유형 1 줄 끝, 유형 2 첫 줄 오른쪽 끝(접혀도 보임), 유형 3~5 맨 아래 오른쪽(D4). 유형 2 는 줄 단위로 접고 토글 문구는 「상세 조건」(D5). 유형 3 섹션 안 필드는 위 이름표 유지(D6). 쿼리 빌더 괄호 묶음 없음(D8). 버튼 문구는 한국어 기본(초기화 · 조회), 영어(Reset · Search)는 화면이 바꾼다(D10).

명암비(흰 바탕): 섹션 이름 gray/850 9.90:1. 목록 칸 머리(gray/50) 위 이름 gray/850 9.56:1, 개수 gray/750 6.36:1. 비활성 칸(gray/350) 위 안내 gray/750 5.39:1.

## 4. Figma 와 다르거나 정해지지 않은 것 (디자이너 확인)

| 항목 | 내용 |
|---|---|
| 그림 예시 없음 | 명세가 텍스트뿐이라 높이·간격·색은 모두 Page Header 와 라이브러리에서 가져왔다 |
| 필드 폭 180 | Page Header 규칙(120)과 다르다. 120 유지 |
| 최소 폭 1024 | Screen 최소 1200 과 겹친다. 필터 영역에는 두지 않음 |
| 스코프 리스트 칸 크기 | 180 · 160 은 임시 값 |
| 쿼리 빌더 논리 | "custom structural logic" 의 모양(괄호 묶음)이 없다. 왼쪽부터 계산 |
| 즉시 실행형 입력칸 | 텍스트 입력은 언제 칩이 되는지 정의가 없다. Enter 로 칩을 만든다 |
| 칩 줄 위치 | "below" 만 있다. 필드 줄 바로 아래, 간격 8 |

## 5. 검증

`npm run build`·`npm run handoff` 통과. Playwright 로 필드 120/170, 목록 칸 189×212(목록 160), 섹션 이름 칸 160, 쿼리 빌더 삭제 버튼 세 줄 같은 x, 칩 추가·지우기, 다행 격자 펼치기, 연쇄(상위 선택 전 비활성, 하위 목록 줄어듦), 콘솔 오류 0. 레이아웃 QA 는 `designQA/README.md` 표의 명령.
