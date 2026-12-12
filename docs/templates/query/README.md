# 조회 템플릿

목록에서 조건을 좁히고 개별 이력을 확인하는 업무에 사용한다. HANDOFF 고밀도 조회 샘플([`screen-dense`](../../screens/screen-dense/))과 같은 조립을 라이브러리 클래스만으로 만들었다. 화면 전용 CSS는 없다. 설비 알람 이력 예시의 메뉴, 검색 필드, 표 열, 상세 항목을 업무에 맞게 교체한다.

| 영역 | 조립 기준 | 교체할 것 |
|---|---|---|
| 틀 | Screen · Header(`hd`) · LNB(`lnb`) · Page Header(`ph`, 경로는 `ph-aside` 안 `breadcrumb`) · Footer(`ft`) | 시스템 이름, LNB 메뉴, 경로 |
| 조회 조건 | `ph-filters` 안에 기간(`ph-range` + `ph-date`)과 빠른 기간(`ph-presets`), 긴 값은 `ph-field is-wide`, 자주 안 쓰는 조건은 `ph-field is-detail` + `ph-detail-toggle`, 아래 접기 손잡이 `ph-toggle` | 필드와 빠른 기간 종류 |
| 결과 머리줄 | `panel-heading`(`panel-title` + `panel-meta` 총 건수 + 선택 건수 배지) + `panel-actions`(일괄 작업 · 구분선 · 엑셀 · 열 설정) | 일괄 작업 버튼 |
| 표 | `datatable is-compact is-bordered is-sticky`, 선택 열 `datatable-select`, 정렬 머리글 `th[aria-sort] > .datatable-sort`, 숫자 열 `is-num`. 상태 배지는 [의미 대응표](../../patterns/result.html)로 고른다 | 열과 `records` |
| 결과 상태 | 표 자리에 `result-state`: 로딩(스피너), 빈 결과(조건 초기화), 오류(`is-error`, 다시 시도). 하나만 보인다 | 문구 |
| 페이지 이동 | `panel-footer`에 표시 건수 선택, 범위, 번호형 `pagination` | 표시 건수 |
| 상세 | 목록 아래 패널, `desc-list is-table is-cols-2`. 닫으면 누른 상세 버튼으로 포커스를 돌린다. 업무 상세 화면으로 이동하도록 `openDetail`을 바꿔도 된다 | 상세 항목 |

동작 규칙

- 조회하면 첫 페이지로 돌아가고 선택을 비운다. 초기화하면 기본 조건(빠른 기간 1주)으로 다시 조회한다.
- 빠른 기간은 끝 날짜에서 기간을 빼고 하루를 더한다(1주: 11-14 → 11-08). 날짜를 직접 바꾸면 선택이 풀리고, 끝 날짜가 비었으면 오늘로 채운다.
- 정렬은 같은 머리글을 다시 누르면 내림차순 ↔ 오름차순, 다른 머리글은 `aria-sort="none"`.
- 전체 선택은 현재 페이지 행을 고르며, 일부만 고르면 `indeterminate`가 된다. 선택이 없으면 일괄 작업 버튼은 `disabled`다.
- 빠른 기간 버튼은 모두 `aria-pressed`를 가진다(선택 `true`, 나머지 `false`). 로딩 중 결과 영역은 `aria-busy="true"`, 그 밖에는 속성이 없다.
- 일괄 작업·다시 시도처럼 누른 버튼이 사라지거나 비활성이 되는 동작 뒤에는 결과 제목(`tabindex="-1"`)으로 포커스를 옮긴다.
- 표는 머리글만 고정한다. 열이 늘어 가로 스크롤이 생기면 고밀도 샘플처럼 앞쪽 열에 `is-pinned`(여러 열이면 `--dt-pin-left`)와 마지막 고정 열에 `is-pinned-edge`를 더한다.

`npm run build` 후 `npm run preview`를 실행하고 [기본 조회](http://localhost:8080/templates/query/)를 연다. URL의 `?state=empty`, `?state=loading`, `?state=error`로 각 상태를 확인할 수 있다. 자동 확인은 [데이터 화면 QA](../../../designQA/README.md#데이터-화면과-http-검사)를 따른다. Screen 및 Page Header 견본은 [패턴 색인](../../patterns/README.md)에 있다.
