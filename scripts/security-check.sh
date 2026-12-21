#!/usr/bin/env bash
# 보안 점검: GitHub 에 올리기 전에 돌린다. 커밋 이력 전체(모든 브랜치)와 작업 중인 파일을 본다.
#   bash scripts/security-check.sh [저장소 경로] [--public]
#   bash scripts/security-check.sh [저장소 경로] --added [기준, 기본 origin/main]
#   --public  공개 저장소(블로그 등)용. 회사를 짐작할 수 있는 말과 사내 저장소 이름도 막는다.
#   --added   push 전 추가 줄 검사. 기준 이후 이 브랜치의 커밋마다 더한 줄과, 커밋하지 않은 변경·새 파일을 본다.
#             뒤 커밋에서 지운 줄도 이력에는 남으므로 최종 diff 가 아니라 커밋 단위로 본다(2026-12-21, PR #38)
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
  git rev-parse -q --verify "$base^{commit}" >/dev/null || { echo "기준 $base 를 찾지 못했습니다 (git fetch origin main)"; exit 2; }
  # 줄 앞에 "커밋 파일: " 을 붙여 추가 줄만 뽑는다. 이 스크립트(정규식 정의)와 package-lock.json 은 뺀다
  added() {  # git diff/show 출력 → "위치 파일: 내용"
    awk -v at="$1" '/^\+\+\+ /{f=substr($0,7); next} /^\+/{print at " " f ": " substr($0,2)}' |
      grep -vE ' (scripts/security-check\.sh|package-lock\.json): '
  }
  lines=$(
    for c in $(git rev-list --reverse --no-merges "$base"..HEAD); do git show --format= --unified=0 --no-renames "$c" | added "$(git rev-parse --short "$c")"; done
    git diff --unified=0 --no-renames HEAD | added "작업중"
    git ls-files --others --exclude-standard -z | xargs -0 -r grep -HnIE '.' 2>/dev/null | sed -E 's/^([^:]+):[0-9]+:/새파일 \1: /' | grep -vE ' (scripts/security-check\.sh|package-lock\.json): '
  )
  echo "추가 줄 검사: $base 이후 커밋 $(git rev-list --count --no-merges "$base"..HEAD)개(병합 커밋 제외) + 커밋하지 않은 변경"
  scan() {  # 제목, 정규식, [허용 정규식]
    local hits; hits=$(printf '%s\n' "$lines" | grep -E "$2")
    [ -n "${3:-}" ] && hits=$(printf '%s\n' "$hits" | grep -vE "$3")
    hits=$(printf '%s\n' "$hits" | grep -v '^$')
    if [ -n "$hits" ]; then echo "✗ $1 $(printf '%s\n' "$hits" | wc -l)건"; printf '%s\n' "$hits" | cut -c1-160 | head -10 | sed 's/^/    /'; fail=1
    else echo "✓ $1 0건"; fi
  }
  scan "토큰·키·비밀번호" "$RE_SECRET"
  scan "개인 이메일" "$RE_EMAIL" "$RE_EMAIL_OK"
  scan "비공개 서비스 주소" "$RE_URL"
  scan "회사·사내 정보 (공개용)" "$RE_PUBLIC"
  [ $fail = 0 ] && echo "추가 줄 검사 통과" || echo "추가 줄 검사 실패: push 하지 마세요. 아직 push 하지 않은 커밋이면 지우는 커밋을 덧붙이지 말고 그 커밋을 고쳐 다시 만드세요(AGENTS.md 「Push 전 보안 검사」)"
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
