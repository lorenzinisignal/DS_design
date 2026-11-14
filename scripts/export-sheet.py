"""tokens/catalog.json → 스프레드시트용 xlsx. 사용: python3 scripts/export-sheet.py 출력경로.xlsx"""
import json, sys
from pathlib import Path
from openpyxl import Workbook

root = Path(__file__).resolve().parent.parent
rows = json.loads((root / "tokens" / "catalog.json").read_text(encoding="utf-8"))
order = {"신규": 0, "수정 제안": 1, "기존": 2, "제외": 3}
rows.sort(key=lambda r: order[r["status"]])  # 안정 정렬: 구분 안에서는 원본 순서 유지

wb = Workbook()
ws = wb.active
ws.title = "토큰 전체"
ws.append(["구분", "계층", "그룹", "토큰 이름", "값", "참조", "CSS 변수", "Tailwind 클래스",
           "제안값", "명암비 (현재 → 제안)", "근거·비고", "연결된 갭 항목", "디자이너 확인"])
for r in rows:
    ws.append([r["status"], r["layer"], r["group"], r["name"], r["value"], r["ref"], r["css"], r["cls"],
               r["proposed"], r["ratio"], r["note"], r.get("gap", ""), False])
for row in ws.iter_rows(min_row=2, max_col=12):
    for c in row:
        if c.value is not None:
            c.value = str(c.value)
            c.data_type = "s"  # '--color-…', '050' 같은 값이 수식·숫자로 바뀌지 않게 문자열로 고정
wb.save(sys.argv[1])
print(len(rows), "rows")
