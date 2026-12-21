# design

2026 디자인 시스템 토큰을 Tailwind CSS v4 라이브러리로 만드는 저장소입니다. 구조와 클래스 규칙은 `README.md`에 있습니다.

## 작업 전에

[AGENTS.md](AGENTS.md)의 공통 지침을 먼저 읽으세요. 이 문서는 기존 빌드, 토큰 및 보안 규칙을 설명합니다. Figma PRD 작업과 변경 관리는 [SCREENS.md](SCREENS.md)의 10절을 따릅니다.

아래 작업 기록을 먼저 읽고, 이미 내린 결정을 뒤집지 마세요. 뒤집어야 한다면 사용자에게 이유를 먼저 확인하세요.

@WORKLOG.md

## 명령

```bash
npm install
npm run tokens   # 토큰 → theme.css, catalog.json, contrast.md
npm run docs     # 미리보기용 ds.css
npm run build    # 토큰·미리보기 CSS·standalone
python3 scripts/export-sheet.py 파일명.xlsx   # 스프레드시트용
npm run handoff  # docs/handoff.html: 토큰·컴포넌트·레이아웃 전체를 담은 단일 HTML (Figma Make·React 변환용, Playwright 필요)
npm run security # 보안 점검 (다른 저장소: bash scripts/security-check.sh ../til, 공개 저장소는 끝에 --public)
npm run security:added # push 전 추가 줄 검사 (origin/main 이후 커밋마다)
npm run security:test  # 검사 스크립트를 고쳤을 때 회귀 시험 (임시 저장소, 합성 데이터)
```

## 규칙

- **`tokens/2026_ds.json`을 손으로 고치지 마세요.** Figma에서 내보낸 원본이고 통째로 교체됩니다. 값을 더하거나 바꾸려면 `tokens/extensions.json`에 쓰세요.
- **자동 생성 파일을 직접 고치지 마세요.** `ds.css`에 영향을 주는 입력, 미리보기 또는 컴포넌트를 변경하면 `npm run build && npm run handoff`를 실행하세요. 달라진 추적 생성물을 같은 PR에 커밋하고, 커밋 후 두 명령을 다시 실행해 `git status --porcelain`이 비는지 확인하세요.
- **명암비 수정 제안을 라이브러리에 반영하지 마세요.** `extensions.json`의 `proposals`는 리포트와 스프레드시트에만 표시합니다. 사용자가 반영하라고 할 때까지 원본 값을 씁니다.
- **다크 모드는 범위 밖입니다.** 원본의 다크 모드 값이 미완성입니다.
- **새 토큰에 임의의 hex 값을 쓰지 마세요.** 원본 팔레트 단계(`colors/...`)를 참조하고, 글자·배경 조합은 WCAG AA(4.5:1) 이상인 단계를 고르세요. 근거를 `basis` 필드에 적으세요.
- **값을 손으로 계산해 CSS에 적지 마세요.** 빌드 스크립트가 변환합니다.
- **색은 Figma 가 아니라 토큰을 쓰세요.** 구조·크기·여백·상태 구성은 Figma 기준입니다. 둘이 다르면 `reports/figma-token-diff.md` 에 적고, 라이브러리는 토큰 값을 유지합니다.
- **화면 틀 컴포넌트(Header·LNB·Page Header·Footer·Form·Screen)는 `tailwind/header/`, `lnb/`, `pageheader/`, `footer/`, `form/`, `screen/` 에 따로 둡니다.** `index.css` 에 넣지 않고, 쓰는 쪽이 `@lorenzinisignal/design/tailwind/<이름>` 을 한 줄 더 불러옵니다. 값은 "라이브러리에 같은 용도의 값이 있으면 그 값, 없으면 Figma 로 신규" 순서로 정합니다(2026-11-18 사용자 지시).
- **PageTabs(`tailwind/pagetabs/`)도 같은 규칙의 화면 틀 컴포넌트입니다.** Page 맨 아래, Footer 위에 둡니다(2026-12-20).
- **Filter Zone(`tailwind/filterzone/`)도 화면 틀 컴포넌트입니다.** Page Header 안 조회 조건 자리에 두고 필드는 `ph-field` 를 씁니다. 값은 Page Header 값을 먼저 씁니다(2026-12-21).
- **컨트롤 높이는 20/24/28 세 단계입니다** (`btn-sm`/기본/`btn-lg`). Figma 실측값이라 임의로 바꾸지 마세요.
- CSS를 고쳤으면 `npm run build`와 `npm run qa`가 통과하는지 확인하세요. 깨진 alias, 이름 충돌, 기준 미달 제안값이 있으면 빌드가 멈춥니다.

## 화면을 만들 때

웹 화면을 디자인하거나 만들어 달라는 요청(Figma 링크, 캡처, 설명)을 받으면 **`SCREENS.md` 를 먼저 읽고 그 순서대로** 합니다: 읽을 문서 → 입력 확인 → 만들기 전에 물을 것 → Screen 뼈대 → 라이브러리 클래스로 부품 → 없을 때의 순서 → 한글 배치 규칙 → 검증(`npm run build`, `designQA/qa-layout.cjs`) → 전달(브랜치·PR, 보안 점검, 아티팩트, WORKLOG). 다른 프로젝트에서 쓸 `CLAUDE.md` 문구도 `SCREENS.md` 9절에 있습니다.

위 생성물 규칙을 화면 작업에도 적용합니다. handoff에 빠진 클래스·토큰이 있으면 스크립트가 멈춥니다.

**QA 에서 지적이 나오면 정리까지 마치고 끝냅니다** (2026-11-19 사용자 지시). 고칠 것은 고치고, 오탐은 점검 스크립트나 마크업에서 원인을 없애 0건을 만든 뒤 보고합니다. 디자이너 결정이 필요해 못 고친 것만 남은 일로 적습니다.

## 보안 (사용자 요청: 올릴 때마다 빠짐없이 점검)

- **push 하기 전에 `npm run security` 와 `npm run security:added` 를 돌리고, 결과를 사용자에게 한 줄로 알리세요.** 공개용 검사, 기준 커밋의 승인 예외, 추가 줄 검사 및 Push 보류 조건은 [AGENTS.md](AGENTS.md)의 「Push 전 보안 검사」를 따릅니다. 커밋 이력 전체를 보므로, 이미 올라간 커밋에서 걸리면 이력을 고치기 전에 사용자에게 먼저 알리세요.
- **TIL, 블로그 등 다른 저장소에 올릴 때도 같은 스크립트로 점검하세요.** 블로그(`lorenzinisignal.github.io`)는 **공개 저장소**라 `--public` 을 붙입니다. 회사를 짐작할 수 있는 말(전용 글꼴 이름, 사내 IT 환경, 사내 저장소 이름)과 토큰 값을 쓰지 않습니다.
- 토큰·키는 저장소 밖(예: 홈 폴더, 권한 600)에만 두고, 작업이 끝나면 지우세요. 사용자가 대화에 붙여 넣은 토큰은 폐기를 권하세요.
- 저장소의 공개 범위는 [공통 지침](AGENTS.md)과 사용자 승인에 따릅니다. GitHub Pages는 켜지 않습니다. `docs/standalone.html`, `docs/patterns/*.standalone.html`, `docs/screens/screen-dense/screen-dense.standalone.html`에도 토큰 값이 모두 들어 있습니다.
- 스크립트가 못 보는 것도 확인하세요: PR 설명·댓글, 아티팩트·스프레드시트처럼 GitHub 밖으로 올리는 것, 스크린샷 속 글자.

## 작업을 마치면

`WORKLOG.md` 맨 위에 항목을 추가하세요. 무엇을 했는지, 왜 그렇게 정했는지, 어떻게 검증했는지, 무엇이 남았는지를 적습니다. 커밋 로그로 알 수 있는 변경 내역은 적지 않습니다.

기록이 길어지면(대략 10개 항목이 넘으면) 오래된 항목을 날짜별 한 줄 요약으로 묶으세요. 이 파일은 세션마다 통째로 읽히므로 길이가 비용입니다.
