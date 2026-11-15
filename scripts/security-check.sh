#!/usr/bin/env bash
# 보안 점검: GitHub 에 올리기 전에 돌린다. 커밋 이력 전체(모든 브랜치)와 작업 중인 파일을 본다.
#   bash scripts/security-check.sh [저장소 경로] [--public]
#   --public  공개 저장소(블로그 등)용. 회사를 짐작할 수 있는 말과 사내 저장소 이름도 막는다.
# 막는 것(종료 코드 1): 토큰·키·비밀번호, 개인 이메일, 비공개 서비스 주소(Figma 파일, Google 문서, Claude 대화·아티팩트)
# 알리기만 하는 것: 커밋 작성자 이메일
set -u
dir="${1:-.}"; mode="${2:-}"
[ "$dir" = "--public" ] && { mode="--public"; dir="."; }
cd "$dir" || exit 2
fail=0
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

check "토큰·키·비밀번호" \
  'figd_[A-Za-z0-9_-]{10,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9_-]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY|(password|passwd|client[_-]?secret|api[_-]?key|access[_-]?token|auth[_-]?token)["'"'"' ]*[:=] *["'"'"'][^"'"'"' ]{8,}'
check "개인 이메일" \
  '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}' \
  'noreply@|@example\.|username@domain\.com|@users\.noreply\.github\.com'
check "비공개 서비스 주소 (Figma 파일, Google 문서, Claude 대화·아티팩트)" \
  'figma\.com/(design|file|proto)/|docs\.google\.com/|drive\.google\.com/|claude\.ai/(artifact|chat|public|share)/'

if [ "$mode" = "--public" ]; then
  # 공개 저장소에는 회사를 짐작할 수 있는 말을 쓰지 않는다 (11-15 점검에서 정함)
  check "회사·사내 정보 (공개 저장소)" \
    'Samsung|삼성|Sharp ?Sans|SOK_|Bedrock|lorenzinisignal/(design|TIL)|2026_ds'
fi

# 커밋 작성자 이메일은 알리기만 한다 (GitHub 웹에서 병합하면 계정 이메일이 들어간다)
authors=$(git log --all --format='%ae%n%ce' | sort -u | grep -vE 'noreply')
[ -n "$authors" ] && { echo "! 커밋 작성자 이메일 (알림만): $(echo $authors)"; echo "    GitHub Settings → Emails → Keep my email addresses private 를 켜면 앞으로는 noreply 주소가 들어갑니다"; }

[ $fail = 0 ] && echo "보안 점검 통과" || echo "보안 점검 실패: 위 항목을 지운 뒤 다시 돌리세요. 이미 올라간 이력에 있다면 사용자에게 먼저 알리세요"
exit $fail
