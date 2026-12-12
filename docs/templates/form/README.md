# 등록 폼 템플릿

새 항목을 입력해 저장하는 업무에 사용한다. 거래처 등록 예시를 Screen · Header · LNB · Page Header · Form · Footer로 조립했다. 라이브러리 클래스와 유틸리티만 쓰며 화면 전용 CSS는 없다. 메뉴, 구역, 항목, 검사 규칙(`template.js`의 `rules`), 저장 요청(`save`)을 업무에 맞게 교체한다.

| 영역 | 조립 기준 | 교체할 것 |
|---|---|---|
| 틀 | Screen · Header(`hd`) · LNB(`lnb`) · Page Header(`ph`, 필터 없이 제목과 `ph-aside` 경로) · Footer(`ft`) | 시스템 이름, LNB 메뉴, 경로 |
| 구역 | 구역마다 `panel` + `panel-header`(`panel-title`). 첫 구역 머리줄 오른쪽에 필수 입력 안내 | 구역 이름과 개수 |
| 항목 | `fm is-horizontal`(컨트롤 24). 이름은 `fm-label`(`label for`), 필수는 `is-required` + `required`. 입력은 `input`·`select`·`textarea`, 선택은 `choice`(라디오 묶음은 `role="radiogroup"`), 켜고 끄기는 `switch` | 항목, 입력 폭(`max-w-40`·`-80`·`-160`) |
| 안내·오류 | 안내 문구와 오류는 `fm-messages` 안 `field-message`. 오류는 `is-invalid`, 입력에 `is-invalid` + `aria-invalid` + `aria-describedby` | 문구 |
| 오류 요약 | 폼 위 `alert alert-danger`. 오류 건수와 항목별 링크 | 문구 |
| 저장·취소 | 폼 아래 오른쪽 `btn-secondary` 취소 · `btn-brand` 저장. 왼쪽에 저장 상태(`role="status"`) | 버튼 이름 |
| 확인 대화상자 | `dialog` 안 `modal modal-xs`. `showModal()`로 열어 포커스 가두기와 Esc를 브라우저에 맡긴다 | 문구 |
| 알림 | `toast toast-success`를 오른쪽 위 알림 영역(`aria-live="polite"`)에 넣는다. 5초 뒤 사라지고 닫기 버튼이 있다 | 문구 |

동작 규칙

- 저장을 누르면 모든 항목을 검사한다. 오류가 있으면 요약을 보이고 첫 오류 항목으로 포커스를 옮긴다. 저장 요청은 보내지 않는다.
- 처음 입력하는 동안에는 오류를 띄우지 않는다. 한 번 오류가 난 항목은 입력할 때마다 다시 검사한다. 형식이 정해진 항목(사업자등록번호, 전화번호, 이메일)은 값이 있으면 칸을 떠날 때 검사한다.
- 사업자등록번호는 숫자만 받아 `000-00-00000`으로 하이픈을 넣는다. 비고는 글자 수를 보여 준다.
- 오류 요약은 필드를 다시 검사할 때마다 현재 오류와 같게 다시 그리고, 0건이면 숨긴다.
- 저장 중에는 저장·취소 버튼을 비활성으로 두고 저장 버튼에 스피너와 `aria-busy="true"`를 준다. 저장이 끝나면 성공 알림을 띄우고 변경 상태를 지운다. 저장 요청 뒤에 입력이 있었으면 변경 상태를 남기고 저장 상태 문구로 알린다. 그래서 그 뒤 취소하면 확인 대화상자가 열린다.
- 취소는 바뀐 내용이 없으면 바로 목록(`data-list-href`)으로 간다. 바뀐 내용이 있으면 확인 대화상자를 열고 "계속 작성"에 포커스를 둔다. 닫으면 취소 버튼으로 포커스를 돌린다. 바뀐 내용이 있을 때 페이지를 떠나면 브라우저 확인을 띄운다.

라이브러리에 없는 것

- 제목 칸 폭: `fm is-horizontal`의 제목 칸은 내용에 맞춰 줄어들어 구역마다 입력 시작 위치가 달라진다. 이 템플릿은 `grid-cols-[var(--fm-label-max)_minmax(0,1fr)]`로 160에 맞췄다. 라디오·체크박스·스위치 줄은 `min-h-(--fm-control-h)`로 제목 줄 높이에 맞췄다. 라이브러리 수식어로 옮길지는 사용자 결정이다.

`npm run build` 후 `npm run preview`를 실행하고 [등록 폼](http://localhost:8080/templates/form/)을 연다. URL의 `?state=invalid`(빈 값으로 저장), `?state=saving`, `?state=saved`로 각 상태를 바로 볼 수 있다. 레이아웃 QA는 폭을 지정하지 않고 실행해 39조건(13개 폭 × 기본·넓은 글꼴·확대 125%)을 모두 본다. 데이터 화면이 아니므로 준비 표식(`data-qa-expect`)은 없다.

```bash
node designQA/qa-layout.cjs 'http://localhost:8080/templates/form/'
node designQA/qa-layout.cjs 'http://localhost:8080/templates/form/?state=invalid'
node designQA/qa-layout.cjs 'http://localhost:8080/templates/form/?state=saved'
```

`?state=saving`은 저장 중 상태를 그대로 두므로 브라우저에서 확인한다.
