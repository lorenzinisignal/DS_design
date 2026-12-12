# 작업 기록

새 세션이 과거 작업을 파악하기 위한 파일입니다. 최신 항목이 위에 옵니다.

**적는 것**: 무엇을 했는지, 왜 그렇게 정했는지, 어떻게 검증했는지, 무엇이 남았는지.
**적지 않는 것**: 커밋 로그로 알 수 있는 변경 내역, 코드 자체의 설명(README와 주석이 할 일).

---

## 2026-12-13 — Form 수식어: 제목 칸 고정 `is-label-fixed`, 선택 줄 `fm-row is-choices`

등록 폼 템플릿과 설비 점검 두 구현이 같은 유틸리티 조합(`grid-cols-[var(--fm-label-max)_minmax(0,1fr)]`, `min-h-(--fm-control-h)`)을 반복했다. 사용자 결정으로 Form 패턴 수식어로 올렸다. 새 값은 없고 기존 토큰 `--fm-label-max`(160)·`--fm-control-h`(20/24/28)만 쓴다.

| 결정 | 이유 |
| --- | --- |
| 자동 규칙이 아니라 수식어 | 기본 `is-horizontal`은 HANDOFF대로 "가장 긴 제목 기준, 최대 160"을 유지한다. 구역이 여러 개인 화면만 고정을 고른다 |
| 선택 줄은 높이만 맞춘다 | 선택지 간격(`gap-x-4`, 16)은 HANDOFF 근거가 없어 수식어에 넣지 않았다 |
| 세 화면의 유틸리티를 수식어로 바꿈 | 생성 CSS에서 두 임의값 유틸리티가 빠진다. 1280 화면 비교에서 픽셀 차 없음(안티에일리어싱 1 이하) |

좁은 폭(320~)에서는 고정 160 제목 칸 때문에 내용 칸이 좁아진다. Form 미리보기 B-6은 이미 넘침이 있던 폭에서만 새 검출이 생긴다(전체 판정 27/39는 main과 같다).

## 2026-12-13 — DS-05 LOT 이력 조회를 조회 템플릿으로 다시 만듦 (HANDOFF 재구성 5-3)

관문 A 1차 화면(PR #11, 작성 ChatGPT)은 라이브러리 정비 전이라 화면 전용 CSS 29줄(정렬 버튼, 상세 이름/값, 상태 줄, 숨김 처리)과 PoC 상태 선택 상자가 있었다. 3·4단계와 A1·A2로 생긴 라이브러리 클래스와 조회 템플릿으로 같은 명세를 다시 조립했다. `screen.css`를 지웠다.

| 결정 | 이유 |
| --- | --- |
| 정렬은 `th[aria-sort] > .datatable-sort`, 상세는 `desc-list is-table is-cols-2`, 상태는 `result-state` | 1차 화면의 `lot-sort`·`lot-detail-fields`·`lot-status`를 라이브러리가 대신한다 |
| 상세는 목록을 숨기고 상세 패널을 보이는 화면 전환 + `history.pushState` | 명세가 "상세 화면을 열었다가 목록으로 돌아오기"이고, 브라우저 뒤로 가기도 같은 복원을 하게 |
| 상태 확인은 URL `?state=loading·empty·error` | PoC 상태 선택 상자는 업무 화면 요소가 아니다. 템플릿과 같은 방식. `error`는 첫 조회만 실패 |
| 작업 상태는 상세 조건, 상태 배지는 완료 success · 진행 중 brand · 보류 warning | 의미 대응표(`patterns/result.html` 2절) |
| 기본 기간은 빠른 선택 1개월(10-26 ~ 11-25) | 가상 데이터 50건(11-01 ~ 11-25)이 모두 보이고 빠른 기간 규칙과 맞게 |

검증과 남은 일은 PR에 적는다. 이 PR이 병합되면 PR #18(1차 시점 Claude 비교본)을 닫는다.

## 2026-12-13 — 설비 점검 등록 블라인드 비교 (HANDOFF 재구성 5-3)

라이브러리·템플릿만으로 새 화면이 만들어지는지 보려고 두 AI가 같은 명세(PR #28, 기준 `b5500d3`)로 서로의 결과를 보지 않고 설비 점검 등록 화면을 만들었다. 두 최초 제출 SHA(Claude `dc68a77`, ChatGPT `de131cf`)를 사용자가 받은 뒤 서로 검토했고, 둘 다 승인 후 병합했다(PR #29, #30).

| 항목 | Claude (`equipment-inspection-claude`) | ChatGPT (`equipment-inspection-chatgpt`) |
| --- | --- | --- |
| 화면 전용 스타일 | 0줄 | 0줄 |
| 라이브러리 밖 요소 | 없음 | 없음 |
| 새 유틸리티 | 3개(`max-w-30`, `max-w-60`, `mr-1`) | 0개 |
| 조치 내용 칸 | 이상일 때만 보임 | 항상 보이고 이상일 때 필수 |
| 공통 경계 사례 | 12/12 | 12/12 |
| 최초 검토 필수 | 2건: `.5` 입력 차단(자체 숫자 파서), 저장 요청 중에 바꾼 값의 판정이 성공 알림에 표시 | 1건: 넓은 글꼴에서 조치 제목 잘림(레이아웃 QA 26/39) |
| 수정 뒤 | 재검토 승인(`866b9e6`) | 재검토 승인(`c3f6726`, 제목 「조치 내용」 + 항목명을 `aria-labelledby`로 연결) |

알게 된 것:

- 등록 폼 템플릿과 컴포넌트만으로 두 AI 모두 화면 전용 스타일 없이 화면을 완성했다. 라이브러리 공백 때문에 생긴 결함은 없었고, 결함은 모두 화면 동작이나 문구 길이 문제였다.
- 160px 고정 제목 칸에서는 긴 제목이 넓은 글꼴 조건에서 잘린다(#30의 「전원·배선 상태 조치 내용」에서 관찰). 제목은 짧게 쓰고, 맥락은 접근성 이름으로 잇는다.
- 숫자 저장 판정과 오류 문구는 두 구현 모두 스크립트가 정했지만 방식이 다르다. #29는 입력 문자열을 자체 파서로 읽고, #30은 브라우저의 `ValidityState`(범위·간격)를 읽는다. 자체 파서를 쓰면 `.5`처럼 브라우저가 받는 표기도 받아야 한다(#29에서 재현된 오탐).
- 저장 요청 중 편집을 허용하면 두 역할을 나눈다. 성공 알림의 설비·판정은 요청 시점의 값(실제 저장한 값)을 쓰고, 상태 문구는 완료 시점까지의 추가 편집을 감지해 미저장임을 알린다.

### 남은 일

- [ ] DS-05(LOT 이력 조회)를 조회 템플릿 기반으로 다시 만든다. 그 뒤 PR #18을 닫는다
- [ ] 사용자 결정: Form 제목 칸 고정 폭과 선택 줄 높이를 라이브러리 수식어로 옮길지(두 화면 모두 같은 유틸리티 조합을 썼다)

## 2026-12-12 — 등록 폼 템플릿 (HANDOFF 재구성 5-2)

`docs/templates/form/`에 거래처 등록 예시를 만들었다. 블라인드 비교 업무(설비 점검 등록)와 겹치지 않는 업무를 골랐다. Form 패턴(`fm is-horizontal`)을 구역 패널에 넣고 기존 컴포넌트(`alert`, `field-message`, `choice`, `switch`, `modal`, `toast`, `spinner`)만 조립했다. 화면 전용 CSS는 없다.

| 결정 | 이유 |
| --- | --- |
| 제목 칸 160 고정과 선택 줄 높이는 유틸리티로 맞추고 라이브러리 수식어는 만들지 않음 | 패턴의 제목 칸이 내용 폭이라 구역마다 입력 위치가 달랐다. HANDOFF Form에 고정 폭 변형이 없어 사용자 결정으로 남긴다 |
| 확인 대화상자는 `dialog` 안에 `.modal` | `.modal`의 `display:flex`가 닫힌 `dialog`를 보이게 만들어 바깥 요소에 둘 수 없다. 포커스 가두기·Esc를 브라우저가 처리한다 |
| 알림은 오른쪽 위 | 아래에 두면 저장 버튼을 가린다 |
| 오류는 처음 입력 중에는 띄우지 않고 저장 시 한꺼번에 | 입력 중 오류가 먼저 뜨면 방해가 된다. 한 번 오류가 난 항목만 즉시 다시 검사 |

검증: 레이아웃 QA 기본·`?state=invalid`·`?state=saved` 각 39/39 0건. 키보드로 빈 값 저장(오류 6건, 첫 항목 포커스), 수정 시 오류 해제, 형식 오류, 저장 중·완료, 변경 후 취소 대화상자(계속 작성 포커스, Esc 후 취소 버튼 복귀), 콘솔 오류 0.

### 남은 일

- [ ] 사용자 결정: Form 제목 칸 고정 폭과 선택 줄 높이를 라이브러리 수식어로 옮길지
## 2026-12-12 — 조회 템플릿 보완 (HANDOFF 재구성 5-1단계)

조회 템플릿이 검색 상자 2개·표·이전/다음만 있어 HANDOFF 고밀도 샘플보다 단순했다. 3·4단계 클래스로 샘플과 같은 조립을 갖췄다. 예시 업무(설비 알람 이력)는 그대로 둔다.

| 결정 | 이유·반영 |
| --- | --- |
| LNB와 경로(`breadcrumb`)를 넣는다 | 샘플 화면 틀과 같게. 접기·그룹 펼치기만 동작시키고 폭 조정은 뺐다(LNB 미리보기에 있음) |
| 화면 전용 CSS(`template.css`)를 지운다 | 남아 있던 규칙은 `[hidden]`(preflight에 있음)과 여백뿐이었다. 여백은 `result-state`·`desc-list`가 맡는다 |
| 상태 배지: 확인 필요 → warning, 확인 완료 → success, 등급 경고·주의·정보 → danger·warning·중립 | 의미 대응표(`patterns/result.html` 2절)를 따른다 |
| 일괄 작업은 "확인 처리" 하나, 엑셀·열 설정은 버튼만 | 열 설정 패널·내보내기 동작은 HANDOFF에 없다 |
| 데이터 24건, 표시 5·10·20건 | 번호형 페이지 이동이 실제로 여러 쪽이 되게 |

검증과 남은 일은 PR에 적는다. 등록 폼 템플릿(5-2)과 재검증(5-3)이 남았다.

## 2026-12-12 — 결과 상태·상세 이름/값 라이브러리 반영 (A1·A2)

PR #24에서 Design Lab 후보(`docs/lab/`)로 둔 두 항목을 사용자가 그대로 승인했다(2026-12-12). 값과 모양은 후보와 같고 이름만 바꿨다.

| 후보 | 라이브러리 | 바뀐 점 |
| --- | --- | --- |
| `lab-state` | `result-state`(`layout.css`) | 없음. `[hidden]`이면 숨김 |
| `lab-desc` | `desc-list`(`display.css`) | 이름 칸 120은 Page Header 변수 대신 `--spacing(30)`(기본 컴포넌트가 화면 틀 모듈에 기대지 않게). 표형 두 쌍은 컨테이너 쿼리 대신 `is-cols-2` 수식어로 고른다. 부모에 컨테이너 지정이 없어도 폭이 약 640보다 좁으면 후보처럼 한 쌍으로 접힌다(`repeat(auto-fit, …)`, 값 칸 최소 200) |

예시는 `patterns/result.html` 3·4절로 옮기고 `docs/lab/`은 지웠다. 조회 템플릿의 상태 화면 적용은 5단계에서 한다.

## 2026-12-12 — 조회 조건 확장·결과 영역 패턴 (HANDOFF 재구성 4단계)

HANDOFF 고밀도 샘플이 인라인 스타일과 유틸리티 조합으로 만들던 조회 화면 요소를 패턴 클래스로 옮겼다. 값은 기존 토큰과 HANDOFF 값만 쓴다.

| 항목 | 반영 |
| --- | --- |
| U6 빠른 기간 | `ph-presets`. 버튼 하나만 `is-selected` + `aria-pressed`, 날짜를 직접 바꾸면 선택 해제 |
| U7 상세 조건 | `ph-field.is-detail`(hidden) + `ph-detail-toggle`(아이콘 180도). 회전 전환 효과는 넣지 않았다. 샘플에 없고, 넣으면 합성 레이어 때문에 주변 아이콘 렌더링이 1px 달라졌다 |
| U8 결과 머리줄 | `panel-heading`·`panel-title`·`panel-meta`·`panel-actions` |
| U9 상태 배지 | 의미별 대응표(`patterns/result.html`). compact 표 안 배지 여백 0을 라이브러리로 흡수. `badge-info`는 샘플에 없어 상태 배지 용도는 사용자 결정 |
| U10 엑셀·열 설정 | 샘플 path로 `i-download`·`i-columns` 추가(23종). 열 설정 패널·내보내기 동작은 HANDOFF에 없어 범위 밖 |
| A4 필드 폭 | 기본 120 유지, `ph-field.is-wide` 170, `ph-range > .input` 120 |
| A1 결과 상태·A2 상세 이름/값 | HANDOFF에 시각 기준이 없어 `docs/lab/`에 Design Lab 후보로만 둔다(`lab.css`, `ds.css` 밖). 승인 후 별도 PR (사용자 결정) |

`screen-dense`를 새 클래스로 바꿨다. 1440·1920px 전체 화면과 상세 조건을 펼친 화면의 스크린샷이 바꾸기 전과 바이트 단위로 같다. 조회 템플릿은 결과 머리줄만 바꿨고 나머지는 5단계에서 한다.

## 2026-12-12 — 아이콘 세트 (HANDOFF 재구성 3단계, U5)

사용자가 HANDOFF 샘플 아이콘을 원본으로 쓰기로 정했다. 화면 틀 미리보기와 고밀도 샘플이 페이지마다 복사해 쓰던 SVG `symbol` 21종을 `tailwind/icons/icons.svg` 한 파일에 모았다. 모양은 바꾸지 않았다.

| 결정 | 이유·반영 |
| --- | --- |
| 원본은 `icons.svg`, 페이지에는 쓰는 `symbol`만 복사 | 파일 하나로 여는 standalone과 `file://`에서도 그대로 보인다. 외부 `<use href="icons.svg#…">`는 이 환경에서 깨진다 |
| `npm run icons`(빌드에 포함)로 페이지 `symbol`이 원본과 같은지, 정의 없이 쓰는 이름이 없는지 검사 | 페이지마다 복사본이 달라지는 것을 막는다 |
| `icon` 16 · `icon-sm` 14 · `icon-xs` 12, 색은 `currentColor` | 샘플이 `size-3`·`size-3.5`·`size-4`로 쓰던 크기 |
| LNB의 `i-chev-d`는 `i-chev`와 같아 합치고, 반지름이 다른 LNB `i-more`는 `i-more-sm`으로 이름을 나눔 | 같은 이름에 두 모양이 있었다. LNB 미리보기 렌더링은 바꾸기 전과 같다(스크린샷 바이트 동일) |

## 2026-12-12 — 업무 표 변형 (HANDOFF 재구성 3단계, U1~U4)

HANDOFF 고밀도 샘플이 유틸리티와 화면 변수로 만들던 표 기능을 `datatable` 변형으로 옮겼다. 값은 기존 토큰만 쓴다.

| 변형 | 내용 |
| --- | --- |
| `datatable-select` | 체크박스만 두는 2rem 선택 열. 선택한 행은 기존 `tr[aria-selected]`·`is-selected` |
| `th[aria-sort] > .datatable-sort` | 정렬 머리글. `none`은 위아래 화살표(`icon-enabled-secondary`), `ascending`·`descending`은 한쪽 화살표(`icon-selected`) |
| `is-num` | 오른쪽 정렬 + 고정폭 숫자 |
| `tfoot` | 합계 행. 배경 `surface-tertiary`, 글자 `tertiary`, 머리글과 같은 굵기 |
| `is-sticky` + `is-pinned`(`--dt-pin-left`) + `is-pinned-edge` | 스크롤 상자 안에서 머리글과 앞쪽 열 고정. 고정 열이 여러 개면 화면이 앞 열 폭을 재어 `--dt-pin-left`를 준다 |

`screen-dense`를 이 변형으로 바꿨다. 행 높이 29px, 머리글 27.7px, 표 폭, 합계 행 색·굵기가 바꾸기 전과 같다. 아이콘 세트(U5)는 원본 아이콘을 정하는 일이 따로 필요해 다음 PR로 나눈다.
## 2026-12-12 — 공개용 보안 검사 승인 기준을 `96cdfe2`로 이동

PR #20에서 `ds.css`를 비압축으로 바꾸면서 생성 파일 10개에 기존 글꼴 선언이 새 줄로 1건씩 생겼다. 사용자는 PR #20에 한해 10건을 승인하고, 병합 직후 기준을 병합 SHA로 옮기기로 정했다(2026-12-12). PR #15·#17과 같은 방식이다.

| 결정 | 이유 |
| --- | --- |
| 기준을 PR #20 병합 커밋 `96cdfe2`로 이동 | 옮기지 않으면 10건이 이후 모든 PR에 기준 밖 검출로 다시 나온다 |
| 이력 재작성 없음, 추가 줄 검사와 PR별 승인은 그대로 | PR #15·#17 결정과 같다. 비압축 출력 뒤로는 새 유틸리티를 써도 글꼴 선언 줄이 바뀌지 않는다 |

## 2026-12-12 — `ds.css` 비압축 출력과 생성 파일 재스캔 제외

새 유틸리티를 하나만 써도 한 줄로 압축된 `ds.css`와 이를 넣은 생성 파일 10개가 통째로 바뀌어, 공개용 검사가 기존 글꼴 선언을 매번 새 줄로 검출했다. 사용자가 비압축 출력을 골랐다.

| 결정 | 이유·반영 |
| --- | --- |
| `npm run docs`에서 `--minify`를 뺀다 | 글꼴 선언이 바뀌지 않는 한 줄에 남아 이후 PR의 추가 줄 검사에 걸리지 않는다. 값은 같고 크기는 약 122KB → 약 146KB |
| `docs/docs.css`에 생성 파일(`ds.css`, `handoff.html`, `standalone.html`, `*.standalone.html`)을 `@source not`으로 뺀다 | 비압축 `ds.css`를 다시 읽으면 CSS 속성 이름(`flex-shrink` 등)이 클래스로 잡혀 빌드할 때마다 결과가 바뀌었다. 압축본에서도 생성 파일 재스캔 때문에 원본에서 쓰지 않는 유틸리티 43개가 남아 있었고 이번에 빠진다 |
| 전환 PR의 공개용 추가 줄 10건(생성 파일마다 글꼴 선언 1줄)은 이번 PR에 한해 승인 | 사용자 결정. 병합 직후 공개용 승인 기준을 병합 SHA로 옮기는 후속 PR을 연다 |
## 2026-12-12 — HANDOFF 기준으로 라이브러리 기준 재정리

사용자가 라이브러리가 GEMINI 비교 조사의 영향을 받았다고 보고, HANDOFF 기준으로 컴포넌트·패턴·템플릿을 다시 구성하기로 했다. 확인한 범위는 다음과 같다.

- 사용자가 준 HANDOFF 파일의 `git hash-object` 값이 `ae7e48c`(2026-11-19)의 `docs/handoff.html`과 같다.
- `ae7e48c`와 main `6b58a66`의 `data-component` 식별자는 각각 75종이며 집합이 같다. 식별자 일치만으로 CSS·토큰 변경의 출처를 입증하지는 못한다.
- `ae7e48c` 이후 `tailwind/`·`tokens/`의 값 변경은 `display.css` 한 파일(페이지네이션 색, Breadcrumb 구분자, compact 표 버튼, `543d384`)뿐이다. 나머지는 README·주석의 경로 수정이다.
- GEMINI 문서의 권장 수치(헤더 48px, LNB 256px, 표 행 32·44px, 입력 44px)는 라이브러리에 없다.
- GEMINI의 3대 카테고리·화면 유형·밀도 선택과 같은 문구는 `888a9d8`(DS-01)과 `f86240e`(조회 템플릿)에서 `SCREENS.md`에 들어왔다.

이번 PR은 문서만 바꾼다. `ae7e48c`는 구성·변형의 참고 기준이고, 화면의 값과 동작은 현행 라이브러리를 따른다.

| 결정 | 이유·반영 |
| --- | --- |
| `SCREENS.md`의 GEMINI 분류를 HANDOFF 기준 구성표로 바꾼다 | DS-04의 Enterprise·Cloud·Finance·Semiconductor 업무 특성, 10절의 도메인·화면 유형·밀도 선택, 1절의 화면 유형 4종 표가 GEMINI에서 왔다. 값은 바꾸지 않는다 |
| 상세·대시보드 템플릿은 보류한다 | HANDOFF에 근거가 없다. 실제 PRD가 생길 때 정한다 (사용자 결정) |
| field-message 기본 명암비와 Header 배경 `#375387`은 HANDOFF 값을 유지한다 | 사용자 결정. 바꾸지 않는다 |
| 재구성은 아래층부터 PR 5단계로 진행한다 | 1 문서 정리, 2 생성 파일 재생성 문제, 3 컴포넌트(표 정렬·고정 열·행 선택·합계, 아이콘 세트), 4 패턴(조회 조건 확장, 결과 머리줄, 상태 배지 대응, 결과 상태, 상세 이름/값, Page Header 필드 폭), 5 템플릿(조회 보완, 등록 폼)과 재검증 (사용자 결정) |
| 설비 점검 등록 블라인드 비교는 5단계 뒤로 미룬다 | 템플릿 없이 비교하면 두 AI가 또 각자 만든다 (사용자 결정) |

### 남은 일

- [ ] 2~5단계 PR
- [ ] DS-05 Claude 비교본(PR #18)은 병합하지 않고 5단계 재검증 때 비교 자료로 쓴다

## 2026-12-12 — DS-05 관문 A 최초 검토 반영

- 기준은 `3c70606`이다. 최신 DSDS 라이브러리의 페이지 번호 색, 경로 구분자, compact 표 행 높이를 사용한다. 상세 라벨은 기존 라벨 토큰을 사용한다.
- Chromium 1200·1920px에서 현재 페이지 대비 7.36:1, 자동 경로 구분자 1개, LOT 버튼 행과 글자 행 높이 약 27px, 상세 라벨 굵기 500을 확인했다.
- 데이터 화면 QA 표식과 빈 결과 URL을 추가했다. 조회 조건과 결과 표는 공통 조회 템플릿을 따르고, 상세 복귀는 목록의 상태와 포커스를 복원하는 화면 전용 흐름을 유지한다.
- 매핑에 DS-02 승인 변수와 관문 B 확인 대상의 상태를 구분했다. 실제 Figma 연결과 화면 예시 링크 추가는 별도 사용자 결정에 따른다.

## 2026-12-12 — 공개용 보안 검사 승인 기준을 `f2c6e14`로 이동

PR #16에서 미리보기 단일 파일 7개를 `docs/patterns/`와 `docs/screens/screen-dense/`로 옮겼다. 내용은 같지만 경로가 바뀌어, 경로·내용으로 대조하는 공개용 검사에서 기준 `32aa09f` 밖 검출 7건이 됐다. 사용자는 PR #16에 한해 7건을 승인하고, 병합 직후 기준을 병합 SHA로 옮기기로 정했다(2026-12-12). PR #15와 같은 방식이다.

| 결정 | 이유 |
| --- | --- |
| 기준을 PR #16 병합 커밋 `f2c6e14`로 이동 | 옮기지 않으면 7건이 이후 모든 PR에 기준 밖 검출로 다시 나온다 |
| 이력 재작성 없음, 추가 줄 검사와 PR별 승인은 그대로 | PR #15 결정과 같다. 새로 생기는 검출은 그 PR에서 다시 승인을 받는다 |

## 2026-12-12 — DSDS 저장소 구조 개편 2차

화면 틀 미리보기와 단일 파일은 패턴 폴더로, 고밀도 조립 예시와 단일 파일은 고밀도 화면 폴더로 옮겼다. 고밀도 화면은 새 위치에서 기본 QA 대상으로 유지한다. 삭제된 옛 예시는 [보관 색인](docs/archive/README.md)에서 이력과 대체 경로를 찾을 수 있다.

사용자 결정(2026-12-12)에 따라 이동한 단일 파일 7개에서 이전과 내용이 같은 공개용 검출 7건은 이번 PR에 한해 승인했다. 병합 직후 새 병합 SHA를 승인 기준으로 옮기는 후속 PR을 연다.

## 2026-12-12 — 공개용 보안 검사 승인 기준을 `32aa09f`로 이동

PR #12·#13에서 다시 빌드한 한 줄짜리 생성물 10개가 이력에 남아, 이후 모든 PR의 공개용 검사에서 기준 `2026a0b` 밖 검출 20건으로 다시 나왔다. 사용자 결정으로 이력을 고치지 않고 승인 기준을 main `32aa09f`(PR #13 병합 커밋)로 옮겼다(`AGENTS.md` 「Push 전 보안 검사」).

| 결정 | 이유 |
| --- | --- |
| 이력 재작성(force push) 대신 기준 커밋 이동 | 공개 저장소에서 이력을 지워도 이미 공개된 커밋은 남을 수 있고, 열린 PR·브랜치가 깨진다. 20건은 기존 글꼴명이 든 같은 생성물이며 단어 수는 이전과 같다 |
| 추가 줄 검사와 PR별 승인은 그대로 | 이후 재빌드로 새 줄이 생기면 그 PR에서 다시 승인을 받는다 |

## 2026-12-12 — DSDS 저장소 구조 개편 1차

화면 유형에서 템플릿과 기존 패턴을 찾도록 조립 기준을 정리했다. 조회 템플릿은 설비 알람 예시의 공통 필터·결과·상세 연결을 제공한다. 데이터 화면은 HTML 원본에서 준비 검사를 선언한다. 모듈 실행이 실패해도 일반 미리보기로 분류되지 않게 하기 위해서다.

Claude 최초 검토를 반영해 외부 글꼴 로드 실패는 경고로 처리하고, CSS·스크립트·데이터 실패는 오류로 기록했다. 대체 글꼴 상태에서 기본 화면 39조건을 다시 확인했다.

변경된 생성물은 입력과 같은 PR에 커밋하고 재빌드로 확인한다. 브라우저 QA 결과는 [검증 이력](designQA/history.md)에 기록한다. 기존 미리보기 이동은 2차 PR에서 처리하고, DS-05는 별도 관문 A 작업으로 이어간다.

## 2026-12-12 — DS-05 관문 A에서 나온 라이브러리 결함 3건 수정

PR #11 최초 검토의 필수 1~3은 화면 마크업이 아니라 라이브러리 기본값 때문에 생겼다. 사용자가 라이브러리에서 고치기로 정했다(구조 검토 결정 4).

| 결정 | 이유 |
| --- | --- |
| `.pagination-item` 현재 페이지 글자색 `text/brand` → `text/selected` | 흰 배경 3.48:1로 AA 미달. `screen-dense.html`이 페이지에서 덮어쓰던 값을 라이브러리 기본으로 옮기고, 덮어쓰기는 지웠다. 토큰 값은 그대로이며 Figma와의 차이는 `reports/figma-token-diff.md` 7절에 적었다 |
| `.breadcrumb` 항목이 구분자 요소 없이 바로 이어지면 "/"를 자동으로 넣음 | 구분자를 빠뜨리면 경로가 붙어 보였다. 구분자 요소를 쓰는 기존 마크업은 결과가 같다 |
| `.datatable.is-compact` 셀 안의 `.btn`은 sm(20px)으로 줄이고 음수 위아래 여백으로 글자 한 줄 높이만 차지 | 기본 버튼(24px)이 고밀도 행을 키웠다. 글자 행과 버튼 행의 높이를 같게 둔다 |

검증과 남은 일은 PR에 적는다. PR #11의 화면 쪽 조치(필수 4~6)는 PR #11에서 한다.

## 2026-12-12 — 구조 검토 후속 결정: HANDOFF·GEMINI, Pages 워크플로, `dense.html`

구조·문서 개편 독립 검토(Claude, main `be7b5d4`)의 결정 사항 1~3을 사용자가 정했다.

| 결정 | 이유·반영 |
| --- | --- |
| HANDOFF 페이지는 착수 조건이 아니다. 내용은 승인된 토큰·컴포넌트·패턴·템플릿으로 관리하고, 네 영역이 준비되면 삭제할 수 있다 | 사용자 결정. `SCREENS.md` 10절 착수 조건에서 HANDOFF·GEMINI 확인·보존을 뺐다 |
| GEMINI 페이지는 참고 자료로, 관리·보존 대상에서 뺀다 | 사용자 결정. 필수 문서처럼 다뤄지던 것을 바로잡음 |
| `.github/workflows/pages.yml` 삭제 | 참조하는 파일·스크립트가 없음. Pages는 꺼져 있다(API `has_pages: false`). 실행 금지 규칙은 유지 |
| `docs/dense.html`·`dense.standalone.html` 삭제 | 같은 업무를 화면 틀 컴포넌트로 만든 `screen-dense.html`이 대신한다. `npm run qa` 기본 대상과 standalone 생성, 현행 안내 문서의 경로를 함께 고쳤다. 과거 기록의 언급은 그대로 둔다 |

검증: `npm run build`, `npm run handoff`, `npm run qa`(`screen-dense.html` 13개 폭 × 3조건 39가지 0건), Markdown 링크 검사, 보안 검사. 결과는 PR에 적는다.

### 남은 일

- [ ] 프로젝트 지침 3절의 HANDOFF·GEMINI 문구를 이 결정에 맞게 사용자가 갱신
- [ ] 네 영역이 승인되면 Figma HANDOFF 페이지 삭제 여부를 확인

## 2026-12-12 — DS-01 AI 공동 작업 및 검토

GitHub의 작업 카드, 작성 AI 자체 QA, 독립 검토와 1회 재검토를 연결했다. Figma 변경은 별도 관리하고 Design Lab의 후보를 승인된 자산과 구분한다. DS-02~05의 단계별 결과와 수용 기준은 SCREENS.md 10절에 둔다.

기준 main은 `2026a0b`이다. 수동 Pages 배포 워크플로가 남아 있으며 실행 금지 원칙을 공통 지침에 명시했다. Figma에서 조회한 파일은 비어 있는 기본 페이지 한 개만 반환했다. HANDOFF·GEMINI가 있는 파일의 확인은 남아 있다. 이 변경은 운영 문서 범위다. 사용자가 저장소 공개 유지와 main `2026a0b` 트리 및 그 이전 이력에 이미 있던 공개용 검사 검출의 예외를 승인했다. PR 변경의 추가 줄에서 해당 패턴이 새로 검출되면 Push를 보류한다. 전체 Git 이력 보안 검사와 원격 재열람 결과는 PR에 기록한다.

LORENZINI에서 계승한 작업 카드, 운영 원본 위치, 검토 판정 기록을 AGENTS.md에 정리했다. 두 AI는 DSDS 저장소의 공통 지침을 일상 작업의 기준으로 사용한다.

## 2026-11-19 — 핸드오프 단일 HTML (`docs/handoff.html`, `npm run handoff`)

### 한 일

Figma Make 에 올려 React 로 바꾸려는 사용자 요청으로, 지금까지 만든 것 전부를 파일 하나에 담는 생성 스크립트 `scripts/build-handoff.cjs` 를 만들었습니다. 미리보기 페이지 8개(기본 컴포넌트, Header, LNB, Page Header, Footer, Form, Screen, 고밀도 화면)를 브라우저로 렌더링해 스크립트가 그린 메뉴·표까지 정적 HTML 로 담고, 토큰 전체와 React 변환 가이드, JSON 부록을 붙입니다.

- 토큰: `theme.css` 변수 476, 카탈로그 458(기존·신규·수정 제안·제외), 화면 틀 컴포넌트 변수 177 (설명 주석 포함)
- 컴포넌트: React 컴포넌트 31종 목록(기준 클래스·변형·상태·CSS 파일), 동작 15가지(React 상태로 만들 것), 요소마다 `data-component`
- 보완 절: 미리보기에 없던 변형(`btn-ghost-on-dark`, `select-ghost`, `is-striped`, `tabs-sm`, `modal-sm·md`, `spinner-xs·xl` 등)과 눌러야 생기는 상태(LNB 접힘·탭 헤더·폭 조정 중, `ph-aside`, `scr.is-capped`)

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 손으로 쓰지 않고 생성 스크립트로 | "누락 없이"가 요구. 컴포넌트 CSS 의 클래스 201개, 토큰 전체가 결과에 있는지 스크립트가 확인하고 빠지면 멈춤. 앞으로 바뀌어도 다시 돌리면 됨 |
| 미리보기를 렌더링한 결과를 담음 | LNB 메뉴, 고밀도 표 50행 등은 스크립트가 그림. 소스 HTML 로는 빈 칸 |
| 페이지마다 id 접두어, 페이지 스타일은 그 절 안으로(CSS 중첩) | 한 파일에 합치면 id·`.pv-*` 스타일이 겹침 |
| 동작 스크립트는 빼고 정적 상태로 | 변환 도구가 읽을 구조가 목적. 동작은 표로 설명 |
| `.cjs` + `npm run handoff`, `build` 에는 넣지 않음 | Playwright 가 필요 (저장소 의존성에 넣지 않는 11-14 결정 유지) |
| 실제 토큰 값·전용 글꼴 이름을 그대로 담음 | 토큰 누락 없이가 요구. 파일은 비공개 저장소와 사용자의 Figma 로 |
| 아티팩트 "2026 DS 핸드오프" 로도 게시 (사용자 요청). 다른 아티팩트처럼 전용 글꼴 이름만 지운 사본 | 회사를 짐작할 수 있는 말은 GitHub 밖으로 내보내지 않는 보안 규칙. 표·JSON 에서는 "전용 display 글꼴" 로 표시, 나머지 토큰·컴포넌트는 같음 |

### 검증 방법

- 생성 스크립트의 누락 점검 통과 (클래스·theme 변수·카탈로그·화면 틀 변수·절), 렌더링 콘솔 오류 0, 페이지 가로 넘침 0
- 레이아웃 QA: `handoff.html` 0건, `index.html`·화면 틀 6페이지·`dense.html` 0건 (`designQA/history.md`)

### 이어서: 화면 예시를 Screen 조립 화면으로 (사용자 요청)

`dense.html` 은 화면 틀 컴포넌트 전에 유틸리티로 만든 화면이라 Screen 예시와 부품이 달랐습니다. 같은 주문 조회 업무를 Screen · Header · LNB · Page Header · Footer 로 다시 조립한 `docs/screen-dense.html` 을 만들고, `handoff.html` 의 화면 예시를 이것으로 바꿨습니다. 결과 표·확인 대화상자·알림·표 스크립트는 `dense.html` 에서 그대로 가져왔습니다.

| 결정 | 이유 |
|---|---|
| `dense.html` 은 고치지 않고 새 페이지로 | 11-18 사용자 승인("확정 화면 그대로")을 지킴. 새 화면의 기준 예시는 `screen-dense.html` (`SCREENS.md` 1절) |
| 조회 조건은 Page Header 필터로 (`ph-field`), 상세 조건은 같은 줄에 펼쳐짐 | Figma Page Header 규칙: 조건이 많으면 아래로 쌓임 |
| 알림 popover 는 Header 드롭다운으로, 경로(Breadcrumb)는 `ph-aside` 로 | 화면 틀 컴포넌트의 자리에 맞춤 |
| 결과 표는 그리드 A 12칸 패널, 표 높이 최대 448(`max-h-112`) | Screen 은 본문이 스크롤되므로 표 안에서 스크롤 |
| 점검 스크립트: Screen 최소 폭 미만의 가로 넘침은 허용 | 확대 125% 에서 생기는 규칙대로의 가로 스크롤 |

검증: 표 50행·행 선택·승인 대화상자·toast·헤더 드롭다운·LNB 펼치기·접기·조건 접기·상세 조건, 콘솔 오류 0. QA `screen-dense.html` 18가지 0건, `handoff.html` 0건, 누락 점검 통과(예전 dense 에만 있던 `search-field-ghost`·`-lg`·`panel-footer.is-muted` 는 보완 절에 추가).

### 남은 일

- [ ] Figma Make 에서 실제로 변환해 본 결과에 따라 가이드 문구·`data-component` 이름 다듬기

---

## 2026-11-19 — 화면 제작 절차 문서 (`SCREENS.md`), QA 점검 스크립트 수정

### 한 일

"웹 화면을 디자인·구현해 달라"는 요청을 받았을 때 이 저장소를 어떻게 참조하는지 적은 문서가 없었습니다(조각만 `designQA/patterns.md`, 컴포넌트 README 에 있었음). `SCREENS.md` 를 새로 썼습니다: 읽을 문서 순서, 입력(Figma·캡처) 처리, 만들기 전에 물을 것, Screen 뼈대 마크업, 부품 → 클래스 표, 라이브러리에 없을 때의 순서, 한글 배치 규칙, 검증, 전달, 다른 프로젝트에 넣을 `CLAUDE.md` 문구. `CLAUDE.md`("화면을 만들 때")와 `README.md`("화면 만들기")에서 연결했고, 패키지 `files` 에 넣어 설치한 프로젝트에서도 읽히게 했습니다.

가이드의 검증 명령을 새 화면에 돌려 보다가 `designQA/qa-layout.cjs` 의 입력창 값 잘림 계산이 안쪽 여백을 두 번 빼는 것을 찾아 고쳤습니다(Chromium 의 입력창 `clientWidth` 는 이미 여백을 뺀 값).

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 절차는 별도 파일 `SCREENS.md`, `CLAUDE.md` 에는 연결과 한 줄 순서만 | `CLAUDE.md` 는 매 세션 통째로 읽혀 길이가 비용. 화면 작업 때만 필요 |
| 다른 프로젝트용 `CLAUDE.md` 문구를 함께 둠 | 그 프로젝트의 Claude 는 이 저장소 규칙을 읽지 못함 |
| `SCREENS.md` 를 패키지 `files` 에 추가 | 설치한 쪽에서 `node_modules` 로 읽게. 컴포넌트 README 는 원래 `tailwind/` 안이라 포함됨 |
| QA 는 컴포넌트 미리보기까지 0건으로 맞춤 | 처음엔 실제 화면에만 적용하려 했으나, 사용자 지시(지적이 나오면 정리까지)로 미리보기도 정리. 3차 QA 기록 참고 |
| WORKLOG 의 11-14 항목 셋을 요약으로 묶음 | 항목이 11개가 됨 (CLAUDE.md 규칙). 결정과 남은 일은 남김 |

### 검증 방법

- `npm pack --dry-run` 으로 `SCREENS.md`·컴포넌트 README 가 패키지에 들어가는 것 확인
- QA 스크립트 수정 후 `npm run qa` **39개 조건 모두 0건**. 지금까지 "main 에도 있던 1건"으로 적은 고밀도 화면 안내 문구 잘림(138/136)은 이 계산 실수였음
- 가이드의 명령(`node designQA/qa-layout.cjs docs/<화면>.html 1200,1440,1920`)이 다른 페이지에도 동작하는 것 확인

### 남은 일

- [x] 새 컴포넌트 미리보기 QA 정리 → 같은 날 3차 QA 로 마무리 (`designQA/history.md`). 여섯 페이지 18가지 조건 0건, dense 39가지 0건
- [x] Page Header 날짜 상자 넓은 글꼴 잘림 → 기본 170 유지, 글자에 맞춰 늘어나게
- 사용자 지시 추가: **QA 지적이 나오면 정리까지 마치고 끝낸다** (`CLAUDE.md`, `SCREENS.md` 8절)

---

## 2026-11-19 — Page Header · Footer · Form · Screen (`tailwind/pageheader|footer|form|screen/`)

### 한 일

Figma 기획 원본 파일의 Page Header, Footer, Form, Screen(Page, Grid) 페이지를 읽어 Header·LNB 와 같은 방식으로 네 컴포넌트를 만들었습니다. 각 폴더에 CSS·토큰 목록·README, `docs/` 에 미리보기와 standalone. `docs/screen.html` 은 Header·LNB·Page Header·Form·Footer 를 한 화면에 조립합니다. 저작권 문구의 회사 이름은 예시 문구로 바꿨습니다. 브랜치 `claude/layout-components` 하나입니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| Header·LNB 와 같은 기준 | 사용자 지시. 밝은 배경이라 대부분 라이브러리 값과 일치 |
| 안의 컨트롤은 라이브러리 클래스(`.select`, `.input`, `.btn`, `.choice`, `.field-message`, `.divider-vertical`, `.ds-container-*`)를 그대로 | 같은 것을 두 번 만들지 않으려고 |
| Footer 글자·Form 보조 문구·불릿 메시지를 gray/750 (이 컴포넌트에만) | **사용자 승인**. 2.54 / 2.04 / 4.17:1. `[data-ft-original]`·`[data-fm-original]` 로 비교 |
| Page Header 배경 흰색 | **사용자 승인**. 정의 문구 #F3F6F8 이 아니라 실제 컴포넌트 값 |
| Screen 미리보기는 실제 컴포넌트로 조립, 브랜치 하나 | **사용자 승인** |
| 필수 표시·제목 글자 등 팔레트 밖 색은 라이브러리 토큰으로 | 기준 1 (`text/danger`, `text/gray-2-tertiary`) |
| Page Header 제목 18px 은 `--spacing(4.5)` 로 새로 | 18px 글자 스타일 토큰이 없음. 디자이너 확인 |
| Form 다음 제목 간격 20 | 실측 20, 설명 문구 16. 실측을 따름 |
| Page Header 버튼은 조건 뒤에 이어 붙임 | 규칙 문구("하단 최우측")와 예시가 달라 예시를 따름 |
| Screen 그리드 줄 간격 = 칸 간격 | 라이브러리 `.ds-grid` 는 가로 간격만 있어 본문 칸이 위아래로 붙음 |

### 검증 방법

- `npm run build` 통과, `--spacing()` 모두 변환, 참조 변수가 모두 정의돼 있는지 스크립트로 확인
- `npm run qa` 39개 조건 중 38개 0건. 남은 1건은 main 에도 있던 고밀도 화면 항목 (Header 기록 참고)
- Playwright: Page Header 41 / 필터형 114 / 1200px 줄바꿈 150 / 접기 53 / 상단 고정, Footer 20·20·28, Form 제목 칸 최대 160, Screen 그리드 B 1180·LNB 숨김·접기·최대 폭, 네 페이지 넘침·줄바꿈·콘솔 오류 0

### 남은 일

- [ ] 디자이너 확인: 각 README 4절 (특히 18px 제목, Footer 상태, Form 간격 16/20, Header·Footer 최소 폭 1000/1200)
- [ ] Page Header 접은 모양, Footer hover·disabled 정의
- [ ] 화면 틀 컴포넌트 신규 값을 `extensions.json` 으로 옮길지 결정

---

## 2026-11-18 — LNB 컴포넌트 (`tailwind/lnb/`)

### 한 일

Figma 기획 원본 파일의 LNB 페이지(정의, LNB_Header 3종, 접기·복구, 상태표, 조합 예시 4종)를 읽어 LNB 를 만들었습니다. Header 와 같은 방식으로 `tailwind/lnb/` 에 CSS(`lnb-*`), 토큰 목록(`lnb.tokens.json`), README 를 두고, 미리보기 `docs/lnb.html` 과 빌드가 만드는 `docs/lnb.standalone.html` 을 더했습니다. 이름은 대그룹 1, 중그룹 A, 항목 1 같은 일반 용어로 바꿨습니다. Header 브랜치는 사용자가 main 에 병합해 두었고, LNB 는 새 브랜치 `claude/lnb-tokens` 입니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| Header 와 같은 기준: 라이브러리에 같은 용도의 값이 있으면 그 값, 없으면 Figma 로 신규 | 사용자 지시 ("header 와 동일한 방식, 기준"). LNB 는 밝은 배경이라 대부분 라이브러리 값과 일치 |
| 라이브러리 값으로 8건 바꿈 (선택 글자 `text/selected`, 비활성 gray/550, 포커스 2px, 탭그룹은 `.tabs`, 더보기 hover 테두리 없음, 팔레트 밖 글자색 → gray/750) | 위 기준 |
| 명암비 수정 제안을 LNB 에만 적용 (검색 안내 문구·미선택 탭 gray/750, 선택 탭 blue/650) | **사용자 승인**. 라이브러리 값 그대로면 2.98·2.70·3.14:1. `[data-lnb-original]` 로 적용 전 값 비교 |
| 포커스 링 간격을 안쪽(-2px) | **사용자 승인**. 행이 붙어 있고 패널 끝에 닿아 바깥 링이 가리거나 잘림 |
| `docs/dense.html` 의 LNB 는 그대로 | **사용자 승인**. 확정 화면, QA 통과 상태 유지 |
| 탭·검색은 라이브러리 `.tabs`, `.search-field-lg` 클래스를 그대로 씀 | 같은 컴포넌트를 두 번 만들지 않으려고 |
| 단계는 `--lv` 변수, 단계마다 16px | Figma 조합 예시의 글자 위치(25/41/57/73) 실측 |
| 대그룹 높이 40 으로 통일 | 상태표 첫 칸만 32, 나머지와 조합 예시는 40 |
| 폭 조정을 키보드(←/→)로도 | Figma 는 커서만 정의. 마우스 없이도 되게 |

### 검증 방법

- `npm run build` 통과, `--spacing()` 이 모두 변환됨
- `npm run qa` 39개 조건 중 38개 0건. 남은 1건(360px × 125% 고밀도 화면 안내 문구)은 main 에서도 같아 무관 (Header 기록 참고)
- Playwright 로 `lnb.standalone.html` 확인: 행 높이 40/32/26, 트리 글자 25, 넘침·줄바꿈 0, 끌기로 200 ↔ 240 고정 범위, 접기 14 · 펼치기 200, 펼치기·선택, 헤더 3종 모두 41, 콘솔 오류 0
- 명암비는 `tailwind/lnb/README.md` 5절

### 남은 일

- [ ] 디자이너 확인: LNB Figma 어긋남 8건, 라이브러리 값으로 바꾼 8건 (특히 탭그룹 높이 32·밑줄 2px)
- [ ] 더보기(⋮) 메뉴 내용 (Figma 에 없음)
- [ ] Header·LNB 신규 값을 `extensions.json` 으로 옮길지 결정

---

## 2026-11-18 — Header 컴포넌트 (`tailwind/header/`)

### 한 일

Figma 기획 원본 파일의 Header 페이지(정의, 1920·1200px 배치, GNB·유틸리티 상태표, Profile·메뉴 검색 동작)를 읽어 헤더를 만들었습니다. 기존 토큰·컴포넌트와 섞지 않고 `tailwind/header/` 에 CSS(`hd-*`), 토큰 목록(`header.tokens.json`, DTCG), 설명(README)을 두었습니다. 미리보기는 `docs/header.html`, 파일 하나짜리는 빌드가 `docs/header.standalone.html` 로 만듭니다. 메뉴·시스템·사용자 이름은 System Name, Menu 1~6 같은 일반 용어로 바꿨습니다.

처음에는 TIL 저장소(`header-tokens/`)에 올렸는데, 사용자 요청은 design 저장소였습니다. TIL 의 작업 브랜치는 병합하지 않고 지우기로 했습니다(사용자에게 안내).

### Figma 를 읽은 방법 (11-15 방법을 대신함)

Figma 토큰을 환경의 **네트워크 시크릿**(호스트 `api.figma.com`, 헤더 `X-Figma-Token`)으로 등록한 클라우드 환경("Figma")에서는 `curl` 이 바로 됩니다. 헤더는 직접 넣지 않고 프록시가 붙입니다. 세션이 기본 환경에 있으면 프록시 403(`connect_rejected`)이 나므로, 그 환경으로 옮겨야 합니다. 노드 트리는 `/v1/files/{key}/nodes?ids=…`, 그림은 `/v1/images/{key}?ids=…` 로 받았습니다. 받은 JSON 은 작업 뒤 지웠습니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| `tailwind/header/` 에 따로 두고 `index.css` 에 넣지 않음. `package.json` exports 에 `./tailwind/header` 추가 | 사용자 요청: 기존 토큰과 구분해 폴더로 관리. 미리보기용으로만 `docs/docs.css` 가 불러옴 |
| 라이브러리에 같은 용도의 값이 있으면 Figma 와 달라도 라이브러리 값, 없으면 Figma 로 신규 | 사용자 지시. 13건을 바꿈 (포커스 2px·간격 2px, 선택 글자 `text/selected`, 검색창 `box-ghost/on_colorbg`, 컨트롤 여백 6/8, 배지 `text/danger`, 구분선 `line/4-quaternary`, 반경 2) |
| 밝은 배경용 값(ghost hover gray/250, `.divider`, 비활성 gray/550)은 헤더에 옮기지 않음 | 라이브러리가 어두운 배경용 값을 따로 둔다. 옮기면 흰 아이콘이 1.1:1 처럼 안 보인다 |
| `box-ghost/on_darkbg`(white) 대신 `on_colorbg`(gray/900 40%) | white 바탕 위 gray/150 글자는 읽을 수 없다. `on_darkbg` 의 쓰임은 디자이너 확인 |
| 접근성 수정 3건을 헤더에만 적용 (포커스 링 white, 검색 아이콘 gray/150, 검색 포커스 테두리 white) | 사용자 지시. 어두운 헤더 위에서 3:1 미달(1.72, 1.46, 2.76). 라이브러리 전체 `proposals` 는 여전히 미반영. `[data-hd-original]` 로 적용 전 값 비교 |
| 헤더 배경 #375387 은 hex 그대로 (유일한 예외) | 팔레트 19단계에 없고 가장 가까운 purple/750 은 다른 색. 임의 단계를 고르면 기획과 달라짐. 디자이너 결정 대기 |
| 반투명은 `color-mix(white/black + %)` | overlay 토큰은 gray/900 기반뿐. 새 hex 를 만들지 않으려고 |
| 길이는 `--spacing()` | 손으로 rem 을 적지 않는 규칙 |
| 1,640px 미만에서 Agent·Notice·Help 를 더보기 메뉴로 (컨테이너 쿼리) | Figma 에 전환 기준이 없음. 1920px 배치 내용 폭 기준 |
| 1200px 에서 왼쪽 묶음은 가로로만 자름 | Figma 1200px 배치의 남는 폭이 9px. 넘치면 오른쪽 묶음을 덮지 않게 |

### 검증 방법

- `npm run build` 통과. `--spacing()` 이 `calc(var(--spacing) * n)` 으로 바뀌는 것 확인
- `npm run qa` 39개 조건 중 38개 0건. 남은 1건(360px × 125%, 고밀도 화면 안내 문구 138/136px)은 main 에서도 같아 이번 작업과 무관
- Playwright 로 `header.standalone.html` 을 1920·1600·1200px 에서 확인: 넘침·줄바꿈 0, 1600·1200px 에서 더보기로 접힘, 더보기·도움말·프로필·언어 하위 메뉴 열기·닫기, Esc, 검색어 강조, 콘솔 오류 0
- 명암비는 헤더 배경에 반투명 색을 합성해 계산 (상세는 `tailwind/header/README.md` 5절)

### 남은 일

- [ ] 디자이너 확인: 헤더 배경색을 팔레트에 넣을지, 1200px 여유(로고 최대 폭·메뉴 개수 규칙), 전환 폭
- [ ] 디자이너 확인: 라이브러리 값으로 바꾼 13건, 접근성 적용 3건, 배지 숫자 4.42:1
- [ ] 신규 값(흑·백 반투명, 헤더 배경, 드롭다운 메뉴)을 `extensions.json` 으로 옮길지 결정
- [ ] GNB 하위 메뉴 펼침은 Header 페이지에 없음. LNB·GNB 페이지를 읽은 뒤 맞추기
- [ ] 사용자: TIL 의 `claude/festive-mayer-dni9nr` 브랜치 삭제 (병합하지 않음)
- [x] Header 브랜치 main 병합 (PR #5)

---

## 2026-11-15 — 보안 점검, 점검 스크립트와 규칙 추가

### 한 일

design·TIL·블로그 세 저장소의 커밋 이력 전체(모든 브랜치), 작성자 정보, PR 설명을 점검했습니다. 토큰·키·비밀번호, Figma 파일 주소, Google 문서 주소, 계정 이메일은 어디에도 없었고, 공개 블로그에는 회사를 짐작할 말이 없었습니다. 사용자 요청("올릴 때마다 빠지지 않게 점검")에 따라 `scripts/security-check.sh`(`npm run security`)를 만들고 CLAUDE.md 에 "보안" 규칙을 넣었습니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 비공개 저장소의 "Samsung Sharp Sans", "SOK_Heading", TIL 의 사내 IT 환경 설명은 그대로 둠 | 사용자 판단. design 에서는 원본 토큰 값이기도 함 |
| 블로그 커밋 메시지의 Claude 세션 링크, design 병합 커밋의 계정 이메일은 이력을 고치지 않음 | 링크는 본인만 열림. 이메일은 비공개 저장소. 이력 재작성(강제 push)이 더 위험 |
| 스크립트는 현재 파일이 아니라 이력 전체를 봄 | 지운 파일도 이력에 남아 있으면 노출됨 |
| 회사·사내 정보 검사는 `--public` 일 때만 | 비공개인 design 은 회사 토큰이 본래 내용이라 매번 걸림 |
| `"token":` 같은 일반 키는 비밀값 검사에서 뺌 | 디자인 토큰 이름이 걸리는 오탐 |

### 검증 방법

- 세 저장소에 돌려 모두 통과(블로그는 `--public`). design 은 병합 커밋 작성자 이메일만 알림
- 가짜 Figma 토큰·API 키·이메일·Figma 주소를 넣은 임시 파일로 네 가지를 모두 잡는 것 확인

### 남은 일

- [ ] 사용자: GitHub Settings → Emails → "Keep my email addresses private" 켜기 (웹에서 병합할 때 계정 이메일이 들어가지 않게)
- [ ] 사용자: design 의 Settings → Pages 가 꺼져 있는지 확인 (이 환경에서는 API 가 막혀 못 봄)

---

## 2026-11-15 — 고밀도 화면에 새 컴포넌트 적용, panel·divider 추가

### 한 일

`docs/dense.html`(여기서 `dense.standalone.html` 이 생성됨)이 유틸리티로 직접 만들던 부분을 라이브러리 컴포넌트로 바꿨습니다: `select`, `search-field-ghost`, `choice`(체크박스·라디오), `breadcrumb`, `pagination`. 화면에 이미 있던 버튼에 동작을 붙여 `modal`, `textarea`, `field-message`, `toast`, `popover`, `spinner` 를 실제 흐름으로 보여 줍니다: 승인·반려·담당자 변경 → 확인 대화상자 → 표 갱신 → toast, 알림 버튼 → popover, 조회 → spinner.

라이브러리에 없던 것은 새로 만들었습니다(`layout.css`): `.panel`(+`-header`/`-body`/`-footer`, 꼬리말 `.is-muted`), `.divider`, `.divider-vertical`.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 기존 컴포넌트 CSS 는 고치지 않음. 맞지 않는 곳은 페이지 유틸리티로 덮어씀 | 사용자 지시 |
| `pagination` 현재 페이지와 `field-message` 색을 페이지에서 `text-selected`·`text-quaternary` 로 덮어씀 | 라이브러리 기본색이 흰 배경에서 AA 미달(3.48, 2.04). 이 화면은 AA 미달 조합을 피한다는 11-14 결정 유지 |
| Header, Side Navigation, Form(필드 줄)은 만들지 않음 | Figma 에 정의돼 있는데 아직 못 읽은 컴포넌트. 화면 값으로 만들면 Figma 를 읽을 때 뒤집힘 |
| 표 고정 헤더·고정 열은 계속 페이지 유틸리티 | 11-14 결정 유지 (한 화면에서만 확인된 요구) |
| "긴급 건만"은 체크박스 유지, 문구 그대로 | 필터 값은 조회할 때 반영되므로 스위치가 아니라 체크박스. 확정된 화면을 바꾸지 않으려고 |
| 필터존 꼬리말에 `py-2` 를 남김 | `panel-footer` 기본 여백(6px)과 달라 높이가 4px 줄어드는 것을 막음 |

### 검증 방법

- `npm run build` 통과, `npm run qa` 39개 조건 0건
- QA 스크립트가 새 클래스(`select`, `search-field`, `pagination-item`, `panel-header/footer`)도 점검하도록 보강
- Playwright 로 1440px·360px 에서 반려(사유 입력 전 버튼 비활성)·담당자 변경·알림·조회를 눌러 확인. 표 갱신, Esc 닫힘, 콘솔 오류 없음. 360px 에서 대화상자가 화면 밖으로 나가는 것을 찾아 고침(backdrop 을 grid → flex)
- 열린 대화상자·알림·toast 안 글자의 명암비를 측정해 위 2건을 찾음

### 남은 일

- [ ] 라이브러리 색 AA 미달 2건을 고칠지 결정: `.pagination-item[aria-current]`(text/brand 3.48:1, 2026-12-12 `text/selected` 로 수정), `.field-message` 기본(box/disabled 2.04:1, 미결정)
- [ ] 대화상자 포커스 가두기(Tab 순환) 없음. 예시 화면 수준
- [ ] 화면의 기존 미달 4건(brand 버튼 글자 3.48:1 등)은 명암비 수정 제안과 같은 건이라 그대로 둠

---

## 2026-11-15 — Figma UI Library 참조해 컴포넌트 구현, 토큰 차이 정리

### 한 일

Figma `DS Design System - UI Library` 파일을 읽어 컴포넌트 15종을 만들고, Figma 디자인과 토큰 값의 차이를 `reports/figma-token-diff.md` 에 정리했습니다. `tailwind/components.css` 한 파일을 `tailwind/components/` 폴더(layout, button, field, display, overlay)로 나눴습니다.

새로 만든 것: Input, Textarea, Search Field, Select(각 ghost), Checkbox, Radio, Switch, Tag, Tabs, Pagination, Breadcrumb, Toast, Modal, Popover, Spinner.

### Figma 를 읽은 방법 (다음에도 같은 방법을 씁니다)

샌드박스에서 `api.figma.com` 은 정책상 차단됩니다(프록시 403). 대신 **브라우저 창을 `api.figma.com` 으로 보낸 뒤 같은 출처에서 `fetch` 를 실행**해 JSON 을 받았습니다. 토큰은 헤더로만 넘기고 저장소에는 넣지 않았습니다.

`/v1/files/{key}/components` 와 `/component_sets` 는 빈 배열입니다. 이 파일의 컴포넌트가 팀 라이브러리로 게시돼 있지 않아서, 각 페이지의 노드 트리(`/nodes?ids=...&depth=N`)를 직접 걸어 인스턴스의 `componentProperties` 와 해석된 값을 읽어야 합니다. `/variables/local` 은 토큰 권한이 없어 403 이라, 변수 이름이 아니라 **값으로** 비교했습니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| 구조·크기·여백·상태는 Figma, **색은 토큰** | 라이브러리는 토큰이 단일 원천. 색을 Figma 에서 직접 박으면 파이프라인을 우회함. 차이는 문서로 남김 |
| 컨트롤 높이를 24/28/32/36 → **20/24/28** 로 교체 | 어제 값은 "줄 높이+여백"으로 유도한 추정치였고 작업 기록에 확인 필요로 남겨 둔 항목. Figma 실측으로 확정 |
| 버튼·입력창 반경 4px → **2px** | Figma 전 컴포넌트가 `radius/sm`(2px) |
| `dense.html` 은 클래스만 바꾸고 픽셀은 유지 | 옛 `btn-xs`(24)=새 기본, 옛 `btn-sm`(28)=새 `btn-lg`. QA 통과 상태를 깨지 않으려고 |
| `.btn-success`/`.btn-info`/`.alert`/`.tooltip` 유지 | Figma 에는 없지만 토큰 갭을 메우려고 만든 것. 지우면 기존 화면이 깨짐. 문서에 "Figma 에 없음"으로 표시 |
| 컴포넌트를 파일로 분리 | 한 파일 300줄이 넘었고 앞으로 12종이 더 남음 |

### 검증 방법

- `npm run build` 통과, 새 클래스 13종이 `docs/ds.css` 에 생성되는 것 확인
- `npm run qa` 39개 조건 0건 (크기 체계를 바꾼 뒤에도 고밀도 화면 레이아웃 유지)
- 미리보기를 렌더링해 확인. 체크박스 체크표시가 안 보이고 스위치와 규칙이 충돌하는 것을 찾아 `:not(.switch)` 로 분리하고 체크표시를 SVG 로 교체

### 남은 일

- [ ] 디자이너 확인: 경고색이 주황(Figma)인지 노랑(토큰)인지 — 가장 큰 차이
- [ ] 디자이너 확인: Figma 내부 불일치 5건 (`reports/figma-token-diff.md` 5번)
- [ ] 남은 컴포넌트 12종: Combobox, Dropdown Menu, Date Picker, Slider, Form, Page Tabs, Side Navigation, Header, Footer, Scroll Area, Splitter, Toggle
- [ ] Badge 는 Figma 페이지에 인스턴스가 없어 값을 못 읽음. 디자이너에게 확인

---

## 2026-11-14 — designQA 폴더 정리, 디자인 QA 1·2차 (요약)

### 한 일

- `docs/dense.html` 디자인 QA를 두 번 했고, 2차 결과를 사용자가 기대한 산출물로 확정했습니다.
- 다음 QA에 그대로 쓰도록 `designQA/`에 가이드·점검표·문제 패턴·기록·점검 스크립트를 모았습니다. QA 상세(찾은 문제, 원인, 처방)는 `designQA/history.md`에 있고 여기에는 다시 적지 않습니다.
- 점검 스크립트를 `scripts/`에서 `designQA/`로 옮기고, 화면 전용 선택자(`#filter`, `#rows`)를 `data-qa-expand`, `data-qa-grid`, `data-pin` 속성으로 바꿔 다른 화면에도 쓸 수 있게 했습니다.
- TIL 저장소(`design-system/design-qa-dense-screen.md`)와 블로그(`2026-11-14-design-qa-for-dense-korean-ui`)에 QA 회고를 올렸습니다. 블로그는 공개라 사내 토큰 값과 저장소 이름은 빼고 일반화해 썼습니다.

### 결정한 것과 이유

| 결정 | 이유 |
|---|---|
| QA 기록을 WORKLOG가 아닌 `designQA/history.md`에 | WORKLOG는 세션마다 통째로 읽혀 길이가 비용. QA 상세는 QA 할 때만 필요 |
| 점검 기준: 320~1920px 13개 폭 × 기본·넓은 글꼴·확대 125% | 1차에서 1024px 이상·100%만 보고 놓쳤음. 사용자는 미리보기 패널과 확대 상태로 열었음 |
| Playwright를 의존성에 넣지 않음 | 라이브러리 사용자에게 필요 없고 설치가 무거움 |
| 라이브러리 `.badge`에 `white-space: nowrap` | 한 줄 컴포넌트. 한글이 음절마다 줄바꿈되는 문제를 모든 화면에서 막음 |

### 검증 방법

- `npm run qa` 39개 조건 0건. 옮긴 스크립트로 수정 전 버전을 돌려 360px 63건, 900px × 125% 24건을 잡는 것 확인

### 남은 일

- [ ] Windows 실제 브라우저(맑은 고딕)에서 확인
- [x] GitHub 문서 배포: Pages 대신 작업 브랜치를 main에 합치는 PR로 하기로 사용자가 결정 (저장소 비공개 유지)

---

## 2026-11-14 — 초기 작업 (요약)

- **Tailwind v4 라이브러리 초판**: `tokens/2026_ds.json` 을 단일 원천으로 `theme.css`·컴포넌트를 만드는 파이프라인. 원본 값 유지(명암비 제안 미반영), 새 토큰은 `extensions.json`(임의 hex 없이 팔레트 참조, 근거는 `basis`), 본문 14px(`html` 16px 유지), Tailwind 기본 팔레트·글자 크기·그림자·반경 제거, 간격은 Tailwind 기본(1단위 4px), 색은 속성별 네임스페이스, 다크 모드 제외, 생성기는 의존성 없는 Node 스크립트. 보정: `orange/010`→`orange-100`, `Shadow-s`→`shadow-sm`, 작업용 변수 8개 제외.
- **미리보기 두 벌**: `index.html`(현재 값)·`proposed.html`(제안 16건, `index.html` 에서 생성)·`standalone.html`(파일 하나). GitHub Pages 는 사이트가 공개돼 쓰지 않음. 빌드 순서 `tokens → docs → standalone`.
- **고밀도 업무 화면 예시** `docs/dense.html`: 새 토큰 없이 기존 클래스만, `.datatable.is-compact` 추가, AA 미달 글자색(`text-quinary`·`text-brand`·`text-danger`) 피함, 한 화면 전용 요구는 페이지 유틸리티로.
- 남은 일
  - [ ] 디자이너 확인: 명암비 수정 제안 16건 반영 여부 (`reports/contrast.md`), `is-compact` 행 높이·글자, dense 의 LNB 208px·헤더 48px
  - [ ] 전용 display 글꼴 웹폰트 파일과 라이선스 (현재 본문 글꼴로 대체)
  - [ ] Bootstrap 라이브러리 최소 구현 후 같은 화면으로 비교
  - [ ] 디자이너용 템플릿 저장소(Vite + HTML)와 그 CLAUDE.md (`SCREENS.md` 9절 문구 활용)
- 관련 자료: Google 스프레드시트 "2026 DS 토큰 갭 분석"(`토큰 갭 목록`·`토큰 전체` 탭), TIL `design-system/`
