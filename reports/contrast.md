# 명암비 리포트

자동 생성 파일. `npm run tokens` 로 다시 만든다. 수정 제안은 라이브러리에 반영되지 않는다.

- 토큰: 기존 366개, 신규 69개, 수정 제안 16개, 제외 8개

## 수정 제안

| 토큰 | 현재 | 제안 | 상대색 | 기준 | 현재 명암비 | 제안 명암비 | 비고 |
|---|---|---|---|---|---|---|---|
| color/component/button/brand-default | colors/blue/550 | colors/blue/650 | colors/white | 4.5:1 | 3.48 | 5.72 | 흰 글자 버튼. blue/600은 4.44로 0.06 모자람 |
| color/component/button/brand-hover | colors/blue/600 | colors/blue/700 | colors/white | 4.5:1 | 4.44 | 7.36 | 기본을 옮기면 hover도 한 단계 이동 |
| color/component/button/danger-default | colors/red/600 | colors/red/700 | colors/white | 4.5:1 | 3.91 | 5.62 | 흰 글자 버튼. red/650은 4.42로 모자람 |
| color/component/button/danger-hover | colors/red/650 | colors/red/750 | colors/white | 4.5:1 | 4.42 | 7.22 | 기본을 옮기면 hover도 한 단계 이동 |
| color/text/button/warning-default | colors/white | colors/gray/950 | colors/yellow/500 | 4.5:1 | 1.49 | 10.26 | 배경은 두고 글자를 어둡게. 흰 글자는 yellow/750 이하 배경에서만 통과 |
| color/text/warning | colors/yellow/600 | colors/yellow/800 | colors/white | 4.5:1 | 2.03 | 6.81 | yellow/750은 회색 바탕(gray/250)에서 4.15로 떨어짐 |
| color/text/danger | colors/red/650 | colors/red/700 | colors/white | 4.5:1 | 4.42 | 5.62 | 현재 4.42로 0.08 모자람 |
| color/text/brand | colors/blue/550 | colors/blue/650 | colors/white | 4.5:1 | 3.48 | 5.72 | 글자로 쓰는 brand만 진하게. shape/brand(도형)는 유지 |
| color/text/button/secondary-activated | colors/blue/600 | colors/blue/650 | colors/white | 4.5:1 | 4.44 | 5.72 | 현재 4.44로 0.06 모자람 |
| color/text/link-opened | colors/purple/550 | colors/purple/700 | colors/white | 4.5:1 | 3.19 | 7.93 | 방문한 링크 |
| color/text/box/hint | colors/gray/650 | colors/gray/750 | colors/white | 4.5:1 | 2.98 | 6.59 | 입력창 힌트 글자 |
| color/text/box-ghost/hint | colors/gray/650 | colors/gray/750 | colors/gray/250 | 4.5:1 | 2.62 | 5.79 | box-ghost 기본 배경(gray/250) 위 힌트 글자 |
| color/border/box/enabled, disabled, selected | colors/gray/450 | colors/gray/700 | colors/white | 3:1 | 1.54 | 4.17 | 입력창 테두리(비텍스트 3:1). 시각 변화가 커서 디자이너 결정 필요 |
| color/text/gray-4-quinary | colors/gray/700 | 값 유지 | colors/white | 4.5:1 | 4.17 | — | 값 유지, 용도 제한 제안: 18px 이상 큰 글자 전용 (3:1 기준) |
| color/text/gray-5-senary | colors/gray/650 | 값 유지 | colors/white | 4.5:1 | 2.98 | — | 값 유지, 용도 제한 제안: 장식·비활성 전용 (본문 글자 불가) |
| color/icon/enabled-3-muted | colors/gray/150 | 값 유지 | colors/white | 3:1 | 1.09 | — | 흰 바탕에서 거의 안 보임. 어두운 배경 전용인지 용도 확인 필요 |
