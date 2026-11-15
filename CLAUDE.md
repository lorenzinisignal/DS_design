# design

2026 디자인 시스템 토큰을 Tailwind CSS v4 라이브러리로 만드는 저장소입니다. 구조와 클래스 규칙은 `README.md`에 있습니다.

## 작업 전에

아래 작업 기록을 먼저 읽고, 이미 내린 결정을 뒤집지 마세요. 뒤집어야 한다면 사용자에게 이유를 먼저 확인하세요.

@WORKLOG.md

## 명령

```bash
npm install
npm run tokens   # 토큰 → theme.css, catalog.json, contrast.md
npm run docs     # 미리보기용 ds.css
npm run build    # 둘 다
python3 scripts/export-sheet.py 파일명.xlsx   # 스프레드시트용
```

## 규칙

- **`tokens/2026_ds.json`을 손으로 고치지 마세요.** Figma에서 내보낸 원본이고 통째로 교체됩니다. 값을 더하거나 바꾸려면 `tokens/extensions.json`에 쓰세요.
- **자동 생성 파일을 직접 고치지 마세요.** `tailwind/theme.css`, `tokens/catalog.json`, `reports/contrast.md`, `docs/ds.css`. 토큰을 고치고 `npm run build`를 돌리면 됩니다.
- **명암비 수정 제안을 라이브러리에 반영하지 마세요.** `extensions.json`의 `proposals`는 리포트와 스프레드시트에만 표시합니다. 사용자가 반영하라고 할 때까지 원본 값을 씁니다.
- **다크 모드는 범위 밖입니다.** 원본의 다크 모드 값이 미완성입니다.
- **새 토큰에 임의의 hex 값을 쓰지 마세요.** 원본 팔레트 단계(`colors/...`)를 참조하고, 글자·배경 조합은 WCAG AA(4.5:1) 이상인 단계를 고르세요. 근거를 `basis` 필드에 적으세요.
- **값을 손으로 계산해 CSS에 적지 마세요.** 빌드 스크립트가 변환합니다.
- **색은 Figma 가 아니라 토큰을 쓰세요.** 구조·크기·여백·상태 구성은 Figma 기준입니다. 둘이 다르면 `reports/figma-token-diff.md` 에 적고, 라이브러리는 토큰 값을 유지합니다.
- **컨트롤 높이는 20/24/28 세 단계입니다** (`btn-sm`/기본/`btn-lg`). Figma 실측값이라 임의로 바꾸지 마세요.
- CSS를 고쳤으면 `npm run build`와 `npm run qa`가 통과하는지 확인하세요. 깨진 alias, 이름 충돌, 기준 미달 제안값이 있으면 빌드가 멈춥니다.

## 작업을 마치면

`WORKLOG.md` 맨 위에 항목을 추가하세요. 무엇을 했는지, 왜 그렇게 정했는지, 어떻게 검증했는지, 무엇이 남았는지를 적습니다. 커밋 로그로 알 수 있는 변경 내역은 적지 않습니다.

기록이 길어지면(대략 10개 항목이 넘으면) 오래된 항목을 날짜별 한 줄 요약으로 묶으세요. 이 파일은 세션마다 통째로 읽히므로 길이가 비용입니다.
