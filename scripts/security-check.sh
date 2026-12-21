#!/usr/bin/env bash
# 보안 점검: GitHub 에 올리기 전에 돌린다. 커밋 이력 전체(모든 브랜치)와 작업 중인 파일을 본다.
#   bash scripts/security-check.sh [저장소 경로] [--public]
#   bash scripts/security-check.sh [저장소 경로] --added [기준, 기본 origin/main]
#   --public  공개 저장소(블로그 등)용. 회사를 짐작할 수 있는 말과 사내 저장소 이름도 막는다.
#   --added   push 전 추가 줄 검사. 기준 이후 커밋마다 더한 줄(병합 커밋은 어느 부모에도 없던 줄), 스테이징한 변경, 작업 파일 변경, 새 파일을 본다.
#             뒤 커밋에서 지운 줄도 이력에는 남으므로 최종 diff 가 아니라 커밋 단위로 본다(2026-12-21, PR #38). 종료 코드 0 통과, 1 검출, 2 검사 실패
# 막는 것(종료 코드 1): 토큰·키·비밀번호, 개인 이메일, 비공개 서비스 주소(Figma 파일, Google 문서, Claude 대화·아티팩트)
# 알리기만 하는 것: 커밋 작성자 이메일
set -u
dir="${1:-.}"; mode="${2:-}"; base="${3:-origin/main}"
case "$dir" in --public|--added) base="${2:-origin/main}"; mode="$dir"; dir=".";; esac
cd "$dir" || exit 2
fail=0

RE_SECRET='figd_[A-Za-z0-9_-]{10,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9_-]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY|(password|passwd|client[_-]?secret|api[_-]?key|access[_-]?token|auth[_-]?token)["'"'"' ]*[:=] *["'"'"'][^"'"'"' ]{8,}'
RE_EMAIL='[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}'
RE_EMAIL_OK='noreply@|@example\.|username@domain\.com|@users\.noreply\.github\.com'
RE_URL='figma\.com/(design|file|proto)/|docs\.google\.com/|drive\.google\.com/|claude\.ai/(artifact|chat|public|share)/'
# 공개 저장소에는 회사를 짐작할 수 있는 말을 쓰지 않는다 (11-15 점검에서 정함)
RE_PUBLIC='Samsung|삼성|Sharp ?Sans|SOK_|Bedrock|lorenzinisignal/(design|TIL)|2026_ds'

if [ "$mode" = "--added" ]; then
  # 종료 코드: 0 통과, 1 검출, 2 검사하지 못함(git·파일 읽기 실패, 잘못된 기준). 2 이면 통과로 보지 않는다
  set -o pipefail
  git rev-parse --git-dir >/dev/null 2>&1 || { echo "검사 실패: git 저장소가 아닙니다"; exit 2; }
  git rev-parse -q --verify "$base^{commit}" >/dev/null || { echo "기준 $base 를 찾지 못했습니다 (git fetch origin main)"; exit 2; }
  tmp=$(mktemp -d) || { echo "검사 실패: 임시 폴더를 만들지 못했습니다"; exit 2; }
  trap 'rm -rf "$tmp"' EXIT
  meta="$tmp/meta"; body="$tmp/body"; { : > "$meta" && : > "$body"; } || { echo "검사 실패: 임시 파일을 만들지 못했습니다"; exit 2; }
  err=0
  oops() { echo "검사 실패: $*" >&2; err=1; }
  # 사용자 설정(색, 외부 diff, textconv, 경로 표기)에 흔들리지 않게 고정하고, 경로는 글자 그대로(pathspec 해석 없이) 넘긴다
  g() { git --literal-pathspecs -c core.quotePath=false -c color.ui=false "$@"; }
  # 제외: 이 스크립트(정규식 정의)와 package-lock.json. 실제 파일 경로가 같을 때만 뺀다
  skip() { [ "$1" = scripts/security-check.sh ] || [ "$1" = package-lock.json ]; }
  # diff 한 파일분 → 추가 줄. 첫 @@ 이전은 머리줄, 이후 + 로 시작하는 줄은 모두 본문("+++ " 로 시작해도).
  # 병합(부모 n 개)의 결합 diff 는 앞 n 칸이 모두 + 인 줄, 곧 어느 부모에도 없던 줄만 본다.
  # 위치는 meta, 내용은 body 에 같은 줄 번호로 나눠 적어 정규식이 경로를 보지 않게 한다
  parse() {  # 위치 표시, 부모 수 (환경 변수 P 에 경로)
    LOC="$1" N="$2" awk '
      BEGIN { n = ENVIRON["N"] + 0; if (n < 1) n = 1; pl = ""; for (i = 0; i < n; i++) pl = pl "+"; p = ENVIRON["P"]; gsub(/\n/, "\\n", p); loc = ENVIRON["LOC"]; M = ENVIRON["META"]; B = ENVIRON["BODY"] }
      /^@@/ { h = 1; k = split($0, a, " "); for (i = 2; i <= k && a[i] !~ /^@+$/; i++) if (a[i] ~ /^\+/) { split(substr(a[i], 2), b, ","); ln = b[1] + 0 }; next }
      !h { next }
      { col = substr($0, 1, n) }
      col ~ /-/ || /^\\/ { next }
      col == pl { print loc " " p ":" ln >> M; print substr($0, n + 1) >> B; ln++; next }
      { ln++ }'
  }
  file_diff() {  # 위치, 부모 수, 경로, git 인자... → meta/body 에 덧붙임
    local loc="$1" n="$2" path="$3" out="$tmp/diff"; shift 3
    skip "$path" && return 0
    g "$@" -- "$path" < /dev/null > "$out" || { oops "$loc $path 의 diff 를 읽지 못했습니다"; return 0; }
    P="$path" META="$meta" BODY="$body" parse "$loc" "$n" < "$out" || oops "$loc $path 를 해석하지 못했습니다"
  }
  each_path() {  # NUL 로 나뉜 경로 목록 파일 → 경로마다 명령 실행
    local list="$1"; shift
    while IFS= read -r -d '' path; do "$@" "$path"; done < "$list"
  }

  # 1) 기준 이후 커밋마다. 병합 커밋은 어느 부모에도 없던 줄(충돌 해결 등)만 본다
  commits=0; merges=0
  g rev-list --reverse "$base"..HEAD > "$tmp/revs" || { echo "검사 실패: 커밋 목록을 읽지 못했습니다"; exit 2; }
  while read -r c; do
    commits=$((commits + 1))
    np=$(g rev-list --parents -n 1 "$c" | awk '{ print NF - 1 }') || { oops "$c 의 부모를 읽지 못했습니다"; continue; }
    short=$(g rev-parse --short "$c") || short=$c
    if [ "$np" -gt 1 ]; then
      merges=$((merges + 1))
      g diff-tree -r -z -c --name-only --no-commit-id "$c" > "$tmp/files" || { oops "$short 의 파일 목록을 읽지 못했습니다"; continue; }
      one() { file_diff "$short" "$np" "$1" diff-tree -c -p -U0 --no-commit-id --no-ext-diff --no-textconv "$c"; }
    else
      g diff-tree -r -z --name-only --no-commit-id --root --no-renames "$c" > "$tmp/files" || { oops "$short 의 파일 목록을 읽지 못했습니다"; continue; }
      one() { file_diff "$short" 1 "$1" diff-tree -p -U0 --no-commit-id --root --no-renames --no-ext-diff --no-textconv "$c"; }
    fi
    each_path "$tmp/files" one
  done < "$tmp/revs"

  # 2) 커밋하지 않은 변경. index(HEAD 대비)와 작업 파일(index 대비)을 따로 본다.
  #    일반 commit 은 index 를 올리므로, 스테이징한 줄을 작업 파일에서 되돌려도 잡는다. 한 줄은 둘 중 한쪽에만 나온다
  g diff --cached -z --name-only --no-renames > "$tmp/staged" || { echo "검사 실패: 스테이징한 변경을 읽지 못했습니다"; exit 2; }
  st() { file_diff "index" 1 "$1" diff --cached -U0 --no-renames --no-ext-diff --no-textconv; }
  each_path "$tmp/staged" st
  g diff -z --name-only --no-renames > "$tmp/work" || { echo "검사 실패: 작업 파일 변경을 읽지 못했습니다"; exit 2; }
  wk() { file_diff "작업파일" 1 "$1" diff -U0 --no-renames --no-ext-diff --no-textconv; }
  each_path "$tmp/work" wk

  # 3) 추적하지 않는 새 파일. 바이너리는 기존 검사처럼 건너뛴다
  g ls-files --others --exclude-standard -z > "$tmp/new" || { echo "검사 실패: 새 파일 목록을 읽지 못했습니다"; exit 2; }
  nf() {
    local path="$1" rc
    skip "$path" && return 0
    if [ -L "$path" ]; then readlink -- "$path" | awk '{ print "1:" $0 }' > "$tmp/nf" || { oops "새파일 $path 를 읽지 못했습니다"; return 0; }
    elif [ -d "$path" ]; then return 0
    else grep -nI '' -- "$path" > "$tmp/nf"; rc=$?; [ $rc -le 1 ] || { oops "새파일 $path 를 읽지 못했습니다"; return 0; }
    fi
    P="$path" META="$meta" BODY="$body" awk '{ i = index($0, ":"); p = ENVIRON["P"]; gsub(/\n/, "\\n", p); print "새파일 " p ":" substr($0, 1, i - 1) >> ENVIRON["META"]; print substr($0, i + 1) >> ENVIRON["BODY"] }' "$tmp/nf" || oops "새파일 $path 를 해석하지 못했습니다"
  }
  each_path "$tmp/new" nf

  echo "추가 줄 검사: $base 이후 커밋 ${commits}개(병합 ${merges}개는 어느 부모에도 없던 줄만) + 스테이징·작업 파일 변경 + 새 파일, 추가 줄 $(awk 'END { print NR }' "$body")줄"
  scan() {  # 제목, 정규식, [허용 정규식]. 내용(body)에만 맞춰 보고, 일치한 부분마다 허용 여부를 따진다. 내용은 출력하지 않는다
    # 결과는 임시 파일이 아니라 변수에 담는다. 파일 쓰기·복사 실패(리다이렉트 실패는 grep 의 「일치 없음」과 같은 종료 1)를 미검출로 읽지 않게(PR #39 M3-R)
    local rc hits loc cnt
    hits=$(grep -noE -- "$2" "$body"); rc=$?
    [ $rc -le 1 ] || { oops "$1 검사를 실행하지 못했습니다"; return; }
    if [ -n "$hits" ] && [ -n "${3:-}" ]; then
      hits=$(printf '%s\n' "$hits" | grep -vE -- "$3"); rc=$?
      [ $rc -le 1 ] || { oops "$1 허용 목록을 적용하지 못했습니다"; return; }
    fi
    [ -n "$hits" ] || { echo "✓ $1 0건"; return; }
    # 여기부터는 검출이 1건 이상이다. 위치·건수를 얻지 못하면 0건이 아니라 검사 실패로 본다
    loc=$(printf '%s\n' "$hits" | awk -F: 'NR == FNR { if (!($1 in k)) { k[$1] = 1; o[++m] = $1 }; next } { L[FNR] = $0 } END { for (i = 1; i <= m; i++) print L[o[i]] }' - "$meta") || { oops "$1 결과를 정리하지 못했습니다"; return; }
    cnt=$(printf '%s\n' "$loc" | awk 'END { print NR }') || { oops "$1 결과를 세지 못했습니다"; return; }
    case "$cnt" in ''|*[!0-9]*|0) oops "$1 결과를 세지 못했습니다"; return;; esac
    [ -n "$loc" ] || { oops "$1 결과를 정리하지 못했습니다"; return; }
    fail=1; echo "✗ $1 ${cnt}건"
    printf '%s\n' "$loc" | awk 'NR <= 10 { print "    " $0 }' || oops "$1 위치를 출력하지 못했습니다"
  }
  scan "토큰·키·비밀번호" "$RE_SECRET"
  scan "개인 이메일" "$RE_EMAIL" "$RE_EMAIL_OK"
  scan "비공개 서비스 주소" "$RE_URL"
  scan "회사·사내 정보 (공개용)" "$RE_PUBLIC"
  if [ $err != 0 ]; then echo "추가 줄 검사를 끝내지 못했습니다(위 검사 실패). 통과로 보지 말고 push 를 보류하세요"; exit 2; fi
  [ $fail = 0 ] && echo "추가 줄 검사 통과" || echo "추가 줄 검사 실패: 위치만 적었습니다(내용은 그 줄을 열어 확인). push 하지 마세요. 아직 push 하지 않은 커밋이면 지우는 커밋을 덧붙이지 말고 그 커밋을 고쳐 다시 만드세요(AGENTS.md 「Push 전 보안 검사」)"
  exit $fail
fi
revs=$(git rev-list --all 2>/dev/null)

# 이력 전체 + 작업 중인 파일에서 찾는다. 결과는 "파일:줄: 내용" 으로 줄인다
find_all() {
  { [ -n "$revs" ] && git grep -nIE "$1" $revs -- . ':!package-lock.json' 2>/dev/null | sed -E 's/^[0-9a-f]{40}://'
    git grep -nIE --untracked "$1" -- . ':!package-lock.json' 2>/dev/null; } | sort -u
}
check() {  # 제목, 정규식, [허용 정규식]
  local hits; hits=$(find_all "$2")
  [ -n "${3:-}" ] && hits=$(printf '%s\n' "$hits" | grep -vE "$3")
  hits=$(printf '%s\n' "$hits" | grep -v '^$' | grep -v 'scripts/security-check.sh')
  if [ -n "$hits" ]; then
    echo "✗ $1"; printf '%s\n' "$hits" | cut -c1-160 | head -10 | sed 's/^/    /'; fail=1
  else echo "✓ $1"; fi
}

check "토큰·키·비밀번호" "$RE_SECRET"
check "개인 이메일" "$RE_EMAIL" "$RE_EMAIL_OK"
check "비공개 서비스 주소 (Figma 파일, Google 문서, Claude 대화·아티팩트)" "$RE_URL"

if [ "$mode" = "--public" ]; then
  check "회사·사내 정보 (공개 저장소)" "$RE_PUBLIC"
fi

# 커밋 작성자 이메일은 알리기만 한다 (GitHub 웹에서 병합하면 계정 이메일이 들어간다)
authors=$(git log --all --format='%ae%n%ce' | sort -u | grep -vE 'noreply')
[ -n "$authors" ] && { echo "! 커밋 작성자 이메일 (알림만): $(echo $authors)"; echo "    GitHub Settings → Emails → Keep my email addresses private 를 켜면 앞으로는 noreply 주소가 들어갑니다"; }

[ $fail = 0 ] && echo "보안 점검 통과" || echo "보안 점검 실패: 위 항목을 지운 뒤 다시 돌리세요. 이미 올라간 이력에 있다면 사용자에게 먼저 알리세요"
exit $fail
