# 조회 템플릿

목록에서 조건을 좁히고 개별 이력을 확인하는 업무에 사용한다. 설비 알람 이력 예시의 검색 필드, 표 열, 상세 내용을 업무에 맞게 교체한다.

| 영역 | 조립 기준 |
|---|---|
| 조회 조건 | Page Header의 `ph-filters`, `ph-field`, `ph-actions`를 사용한다. 날짜 범위가 필요하면 `ph-range`를 추가한다. |
| 결과 | 결과 머리줄(`panel-heading`·`panel-title`·`panel-meta`), 표, 페이지네이션을 순서대로 둔다. 필터 제출 시 첫 페이지로 돌아간다. |
| 상세 | 예시의 `openDetail`을 업무용 상세 전환으로 교체할 수 있다. 목록 복귀 시 적용한 조건·페이지와 상세 버튼 포커스를 복원한다. |
| 상태 | 조회, 빈 결과, 로딩, 오류·재시도를 구분한다. 빈 결과에서 조건과 초기화 버튼을 유지한다. |

`npm run build` 후 `npm run preview`를 실행하고 [기본 조회](http://localhost:8080/templates/query/)를 연다. URL의 `?state=empty`, `?state=loading`, `?state=error`로 각 상태를 확인할 수 있다. 기본 조회와 빈 결과의 자동 확인은 [데이터 화면 QA](../../../designQA/README.md#데이터-화면과-http-검사)를 따른다. Screen 및 Page Header 견본은 [패턴 색인](../../patterns/README.md)에 있다.
