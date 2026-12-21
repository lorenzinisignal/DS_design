#!/usr/bin/env bash
# security-check.sh --added 회귀 시험. 저장소 밖 임시 git 저장소에서 합성 데이터로만 돈다(push 없음, 끝나면 지움).
#   bash scripts/security-check.test.sh   (npm run security:test)
# 검출 문구는 실행 중에 이어 붙여 만든다. 이 파일 자체에는 검사에 걸리는 글자가 없다
set -u
here=$(cd "$(dirname "$0")" && pwd)
script="$here/security-check.sh"
root=$(mktemp -d) || exit 2
trap 'rm -rf "$root"' EXIT

PUB="SOK""_SAMPLE"                                   # 공개용(회사·사내 정보)
SEC="gh""p_""abcdefghijklmnopqrstuvwxyz0123"          # 토큰
AT="@"
MAIL="someone${AT}corp.test"                         # 개인 이메일
OKMAIL="someone${AT}example.com"                     # 허용 이메일
URL="docs.google"".com/document/d/sample"            # 비공개 서비스 주소

pass=0; failn=0
expect() {  # 이름, 기대 종료 코드, [기대 검출 건수 합계]
  local name="$1" want="$2" wantn="${3:-}" out rc n
  out=$(cd "$repo" && PATH="${XPATH:-$PATH}" bash "$script" . --added base 2>&1); rc=$?
  n=$(printf '%s\n' "$out" | sed -nE 's/^✗ .* ([0-9]+)건$/\1/p' | awk '{ s += $1 } END { print s + 0 }')
  if [ "$rc" = "$want" ] && { [ -z "$wantn" ] || [ "$n" = "$wantn" ]; } && { [ "$rc" != 2 ] || ! printf '%s' "$out" | grep -q '검사 통과'; }; then
    pass=$((pass + 1)); echo "ok   $name (종료 $rc, 검출 $n)"
  else
    failn=$((failn + 1)); echo "FAIL $name: 종료 $rc(기대 $want), 검출 $n(기대 ${wantn:-무관})"; printf '%s\n' "$out" | sed 's/^/       /'
  fi
}
new_repo() {  # 기준 커밋(태그 base)까지 만든 새 저장소
  repo="$root/r$RANDOM$RANDOM"; mkdir -p "$repo"
  (cd "$repo" && git init -q -b main && git config user.name t && git config user.email "t${AT}t.invalid" &&
   printf 'one\ntwo\n' > a.txt && git add a.txt && git commit -qm base && git tag base)
}
in_repo() { (cd "$repo" && "$@") >/dev/null 2>&1; }
commit() { in_repo git add -A && in_repo git commit -qm "$1"; }

# 1 중간 커밋에서 더하고 뒤 커밋에서 지움
new_repo; echo "$PUB" >> "$repo/a.txt"; commit add; in_repo git checkout -q base -- a.txt; commit remove
expect "1 더한 뒤 지움" 1 1
# 2 스테이징만
new_repo; echo "$PUB" >> "$repo/a.txt"; in_repo git add a.txt
expect "2 스테이징" 1 1
# 3 작업 파일만
new_repo; echo "$PUB" >> "$repo/a.txt"
expect "3 작업 파일" 1 1
# 4 스테이징한 뒤 작업 파일을 되돌림(index 에만 남음)
new_repo; printf '%s\ntwo\n' "$PUB" > "$repo/a.txt"; in_repo git add a.txt; printf 'one\ntwo\n' > "$repo/a.txt"
expect "4 index·작업 파일 상쇄" 1 1
# 4b 스테이징하고 그대로 둠 → 한 번만 센다
new_repo; echo "$PUB" >> "$repo/a.txt"; in_repo git add a.txt; echo more >> "$repo/a.txt"
expect "4b 중복 집계 없음" 1 1
# 5 추적하지 않는 새 파일
new_repo; echo "$PUB" > "$repo/n.txt"
expect "5 새 파일" 1 1
# 6 이름 변경 커밋에서 더한 줄
new_repo; in_repo git mv a.txt b.txt; echo "$PUB" >> "$repo/b.txt"; commit rename
expect "6 이름 변경" 1 1
# 7 특수 파일명(대시·공백·콜론) 커밋·새 파일, 다른 새 파일과 함께
new_repo; echo "$PUB" > "$repo/-dash.txt"; echo "$PUB" > "$repo/sp ace.txt"; echo "$PUB" > "$repo/c:olon.txt"; commit special
echo "$PUB" > "$repo/-new.txt"; echo "$PUB" > "$repo/plain.txt"; echo "$PUB" > "$repo/*glob.txt"
expect "7 특수 파일명" 1 6
# 8 바이너리(NUL 포함)는 기존 정책대로 건너뜀
new_repo; printf 'x\000%s\n' "$PUB" > "$repo/bin.dat"; expect "8 바이너리 새 파일" 0 0
commit bin; expect "8 바이너리 커밋" 0 0
# 9 정규식 4종
for v in SEC MAIL URL PUB; do new_repo; echo "${!v}" >> "$repo/a.txt"; commit "$v"; expect "9 정규식 $v" 1 1; done
# 10 허용 이메일, 허용 이메일 모양의 파일명이 본문을 가리지 않음
new_repo; echo "$OKMAIL" >> "$repo/a.txt"; commit ok; expect "10 허용 이메일" 0 0
new_repo; echo "$MAIL" > "$repo/$OKMAIL.txt"; commit name; expect "10 허용 모양 파일명" 1 1
new_repo; echo "$OKMAIL $MAIL" >> "$repo/a.txt"; commit both; expect "10 한 줄에 허용·비허용" 1 1
# 11 diff 머리줄처럼 보이는 본문("+++ " 로 시작)
new_repo; echo "++ $PUB" >> "$repo/a.txt"; expect "11 머리줄 모양(작업 파일)" 1 1
commit hdr; expect "11 머리줄 모양(커밋)" 1 1
# 12 제외 파일명은 실제 경로만. 본문에 적힌 이름은 검사, 경로 자체는 검사하지 않음
new_repo; echo "package-lock.json: $PUB" >> "$repo/a.txt"; echo "scripts/security-check.sh: $PUB" > "$repo/b.txt"; commit body
expect "12 본문에 제외 파일명" 1 2
new_repo; mkdir -p "$repo/scripts"; echo "$PUB" > "$repo/package-lock.json"; echo "$PUB" > "$repo/scripts/security-check.sh"; commit excl
expect "12 실제 제외 파일" 0 0
new_repo; echo plain > "$repo/$PUB.txt"; commit pname; expect "12 경로만 걸리는 파일" 0 0
# 13 검사 명령·파일 읽기 실패 → 2, 통과 문구 없음
fake() {  # 이름, 실패시킬 하위 명령 또는 grep 대상 이름
  mkdir -p "$root/bin-$1"; local real; real=$(command -v "$1")
  printf '#!/usr/bin/env bash\nfor a in "$@"; do case "$a" in %s) echo "fake failure" >&2; exit %s;; esac; done\nexec %s "$@"\n' "$2" "$3" "$real" > "$root/bin-$1/$1"
  chmod +x "$root/bin-$1/$1"; XPATH="$root/bin-$1:$PATH"
}
new_repo; echo "$PUB" > "$repo/n.txt"; echo x >> "$repo/a.txt"
fake git diff-tree 128; commit c; expect "13 diff-tree 실패" 2; unset XPATH
fake git ls-files 128; expect "13 ls-files 실패" 2; unset XPATH
new_repo; echo x >> "$repo/a.txt"; fake git diff 128; expect "13 diff 실패" 2; unset XPATH
new_repo; echo ok > "$repo/bad.txt"; echo "$PUB" > "$repo/good.txt"; fake grep bad.txt 2; expect "13 파일 하나 읽기 실패" 2; unset XPATH
# 13b 결과 처리 단계 실패(PR #39 M3-R): 검출이 있는데 복사·정리·건수 처리가 실패하면 0건·통과가 아니라 2
new_repo; echo "$PUB" >> "$repo/a.txt"
fake cp '*' 1; expect "13b 복사 실패에도 검출 유지" 1 1; unset XPATH
fake awk "*'END { print NR }'*" 2; expect "13b 건수 awk 실패" 2; unset XPATH
fake awk "*'NR == FNR'*" 2; expect "13b 위치 awk 실패" 2; unset XPATH
for tool in awk grep mktemp; do fake "$tool" '*' 2; expect "13b $tool 전체 실패" 2; unset XPATH; done
# 14 정상 main 동기화 병합: main 에서 받은 줄은 다시 잡지 않음
new_repo; in_repo git checkout -qb work; echo w > "$repo/w.txt"; commit w
in_repo git checkout -q main; echo "$PUB" >> "$repo/a.txt"; commit main-approved; in_repo git tag -f base
in_repo git checkout -q work; in_repo git merge -q --no-edit main
expect "14 main 동기화 병합" 0 0
# 15 충돌 해결에서 새 줄을 더한 병합, 그 줄을 뒤 커밋에서 지움
new_repo; in_repo git checkout -qb work; printf 'work\ntwo\n' > "$repo/a.txt"; commit w
in_repo git checkout -q main; printf 'main\ntwo\n' > "$repo/a.txt"; commit m; in_repo git tag -f base
in_repo git checkout -q work; in_repo git merge -q --no-edit main
printf 'merged %s\ntwo\n' "$PUB" > "$repo/a.txt"; in_repo git add a.txt; in_repo git -c core.editor=true commit -q --no-edit
expect "15 충돌 해결에 새 줄" 1 1
printf 'merged\ntwo\n' > "$repo/a.txt"; commit cleanup
expect "15 병합에서 더한 뒤 지움" 1 1
# 16 잘못된 기준
new_repo; in_repo git tag -d base; expect "16 잘못된 기준" 2

echo "통과 $pass, 실패 $failn"
[ "$failn" = 0 ]
