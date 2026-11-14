# design

2026 디자인 시스템 토큰과 Tailwind CSS v4 라이브러리입니다. Figma에서 variable2json으로 내보낸 토큰을 한 번 정리해서 Tailwind 테마와 컴포넌트 클래스를 만듭니다.

- 기준: Tailwind CSS 4.3.5, light 모드만 (다크 모드 제외)
- 원본 토큰 값은 그대로 씁니다. 명암비 수정 제안은 라이브러리에 반영하지 않고 [리포트](reports/contrast.md)와 스프레드시트에만 표시합니다.
- 토큰 목록과 검토 표: Google 스프레드시트 "2026 DS 토큰 갭 분석 (Bootstrap 5.3 · Tailwind v4.3)"의 `토큰 전체` 탭

## 구성

```
tokens/2026_ds.json      Figma 원본. 손으로 고치지 않는다.
tokens/extensions.json   원본에 없어서 새로 만든 토큰(new)과 수정 제안(proposals)
tokens/catalog.json      전체 토큰 목록 (자동 생성, 시트·문서용)
scripts/build-tokens.mjs 원본 + 확장 → theme.css, catalog.json, contrast.md
scripts/export-sheet.py  catalog.json → 스프레드시트용 xlsx
tailwind/index.css       라이브러리 진입점
tailwind/theme.css       @theme 토큰 (자동 생성)
tailwind/base.css        본문 글자, 기본 테두리색, 포커스 표시, z-index 유틸리티
tailwind/components.css  btn, input, datatable, tooltip, badge, alert 등
docs/index.html          미리보기 페이지 (브라우저에서 바로 열 수 있음)
reports/contrast.md      명암비 수정 제안 (자동 생성)
```

## 프로젝트에서 쓰기 (Vue, React 공통)

```bash
npm install tailwindcss @tailwindcss/vite
npm install github:lorenzinisignal/design
npm install pretendard-gov   # 글꼴 (선택)
```

```css
/* src/main.css */
@import "@lorenzinisignal/design/tailwind";
```

```html
<button class="btn btn-brand">저장</button>
<input class="input" placeholder="이름">
<div class="ds-container-fixed"><div class="ds-grid"><div class="col-span-6">…</div></div></div>
```

비공개 저장소라서 설치하는 쪽에 GitHub 접근 권한이 있어야 합니다.

## 클래스 규칙

| 대상 | 규칙 | 예 |
|---|---|---|
| 팔레트 | `{계열}-{단계}`, 앞자리 0은 뺌 | `bg-gray-50`, `text-blue-650` |
| 글자색 | `text-{이름}` | `text-primary`, `text-danger`, `text-box-hint` |
| 배경 | `bg-{이름}` | `bg-surface-primary`, `bg-button-brand-default` |
| 선·테두리 | `border-line-{이름}`, `border-{이름}` | `border-line-quinary`, `border-box-enabled` |
| 아이콘 색 | `text-icon-{이름}` | `text-icon-selected` |
| 글자 스타일 | `text-{그룹}-{크기}` (크기·줄 높이·굵기 한 번에) | `text-label-md`, `text-heading-xl` |
| 간격 | Tailwind 기본 규칙 (1단위 = 4px) | 8px → `p-2`, 5px → `p-1.25` |
| 모서리 | `rounded-{none,xs,sm,md,lg,xl,full}` | `rounded-md` (4px) |
| 그림자 | `shadow-{xs,sm,md,lg,xl}` | `shadow-md` |
| 쌓임 순서 | `z-{dropdown,sticky,fixed,backdrop,modal,popover,tooltip,toast}` | `z-modal` |

Tailwind 기본 팔레트, 기본 글자 크기(`text-sm` 등), 기본 그림자·반경 값은 지웠습니다. 토큰에 없는 색과 크기는 쓸 수 없습니다.

이름 변환 규칙은 `scripts/build-tokens.mjs` 위쪽의 `NS`, `RENAMES`, `NAME_FIXES`에 있습니다. 서수 접두어는 뺍니다 (`text/gray-0-primary` → `text-primary`, `line/1-primary` → `border-line-primary`).

## 토큰을 고칠 때

1. Figma에서 다시 내보낸 JSON으로 `tokens/2026_ds.json`을 바꾸거나, `tokens/extensions.json`을 고칩니다.
2. `npm install` 후 `npm run build`를 실행합니다. 깨진 alias, 이름 충돌, 기준에 못 미치는 제안값이 있으면 빌드가 멈춥니다.
3. 시트를 갱신하려면 `python3 scripts/export-sheet.py tokens.xlsx`로 파일을 만들어 올립니다.

## 알아둘 점

- **글꼴**: `--font-sans`는 Pretendard GOV를 먼저 찾고 없으면 시스템 한글 글꼴을 씁니다. 글꼴 파일은 포함하지 않았습니다. `heading-sss` 스타일의 Samsung Sharp Sans는 웹폰트 파일과 라이선스를 확인한 뒤 `@font-face`로 추가해야 합니다. 그전에는 본문 글꼴로 대체됩니다.
- **동작 없음**: CSS만 제공합니다. 모달, 드롭다운 열기·닫기는 Vue·React에서 구현합니다.
- **신규 토큰 69개**: 원본에 없어 원본 팔레트와 Tailwind 기본값을 근거로 만들었습니다. 버튼 높이(24/28/32/36px)와 크기별 안쪽 여백 짝은 디자이너 확인이 필요합니다.
- **원본 값의 명암비**: warning 버튼 흰 글자(1.49:1) 등 16건이 기준에 못 미칩니다. 원본 그대로 두었으니 [리포트](reports/contrast.md)를 확인하세요.
- **제외한 변수 8개**: SOK_Heading, margin, section, Guide-Section, Guide-Margin, color/guide, color/text/text, colors/alpha.
- **이름 보정 1건**: `colors/orange/010`은 100의 오타로 보고 `orange-100`으로 만들었습니다.
