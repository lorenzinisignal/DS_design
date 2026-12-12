# 아이콘

HANDOFF(2026-11-19) 고밀도 샘플과 화면 틀 미리보기에서 쓰던 SVG 아이콘 23종을 [`icons.svg`](./icons.svg) 하나에 모았다. 새 아이콘을 그리지 않고, 필요한 아이콘은 사용자 승인 후 이 파일에 더한다.

## 쓰는 법

```html
<!-- 페이지 맨 앞: 쓰는 symbol만 icons.svg에서 그대로 복사 -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-search" viewBox="0 0 16 16">…</symbol>
</svg>

<button class="btn btn-secondary btn-icon" aria-label="검색"><svg class="icon"><use href="#i-search"/></svg></button>
```

- 크기: `icon` 16px, `icon-sm` 14px, `icon-xs` 12px. 화면 틀 컴포넌트(Header·LNB 등) 안의 `svg`는 그 컴포넌트가 크기를 정한다.
- 색: `currentColor`. 글자색 클래스(`text-icon-*`)로 바꾼다.
- 아이콘만 있는 버튼에는 `aria-label`을 준다. 장식 아이콘은 `aria-hidden="true"`.
- `npm run icons`(`npm run build`에 포함)는 `docs/` 원본 HTML의 `<symbol id="i-…">`가 이 파일과 같은지, 없는 이름을 쓰지 않는지 검사한다.

## 목록

| 이름 | 용도 |
|---|---|
| `i-agent` | 에이전트(헤더 전용, 가운데 점은 --hd-bg) |
| `i-book` | 도움말·문서 |
| `i-cal` | 달력 |
| `i-chev` | 아래 꺾쇠(펼치기) |
| `i-chev-r` | 오른쪽 꺾쇠(하위 메뉴) |
| `i-clock` | 시간 |
| `i-columns` | 열 설정(결과 도구 막대) |
| `i-copy` | 저작권 표시 |
| `i-download` | 내려받기·엑셀(결과 도구 막대) |
| `i-gear` | 설정 |
| `i-info` | 정보 |
| `i-menu` | 전체 메뉴 |
| `i-more` | 더보기(세로 점, 헤더) |
| `i-more-sm` | 더보기(세로 점, LNB) |
| `i-param` | 조건·파라미터 |
| `i-plus` | 추가 |
| `i-search` | 검색 |
| `i-star` | 즐겨찾기(빈 별) |
| `i-star-on` | 즐겨찾기(채운 별) |
| `i-tri-l` | 왼쪽 삼각형(LNB 접기) |
| `i-tri-r` | 오른쪽 삼각형(LNB 펼치기) |
| `i-tri-up` | 위 삼각형(조건 접기 손잡이) |
| `i-x` | 닫기 |
