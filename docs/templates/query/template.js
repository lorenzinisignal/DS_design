// 조회 템플릿 동작. records 와 열, 상세 항목을 업무 데이터로 교체한다.
// 화면 전용 CSS 없이 라이브러리 클래스의 상태(hidden, aria-*, is-selected)만 바꾼다.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ── 예시 데이터: 2026-11-08 ~ 11-14 알람 24건 ──
const equipments = [['이송 설비 01', 'A 라인'], ['세정 설비 02', 'A 라인'], ['검사 설비 03', 'B 라인'], ['노광 설비 04', 'B 라인']];
const levels = [['경고', 'badge badge-danger'], ['주의', 'badge badge-warning'], ['정보', 'badge']];
const records = Array.from({ length: 24 }, (_, i) => {
  const [equipment, line] = equipments[i % equipments.length];
  const [level] = levels[(i * 7) % levels.length];
  const day = 14 - Math.floor(i / 4);
  const minute = 59 - ((i * 13) % 60);
  return {
    id: `AL-${String(124 - i).padStart(3, '0')}`,
    equipment,
    line,
    at: `2026-11-${String(day).padStart(2, '0')} ${String(9 + (i % 8)).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    level,
    status: i % 3 === 0 ? '확인 필요' : '확인 완료',
    minutes: 3 + ((i * 11) % 40),
  };
});
// 상태 배지는 의미로 고른다 (patterns/result.html 2절): 사람의 확인을 기다림 → warning, 정상 완료 → success
const statusBadge = { '확인 필요': 'badge badge-warning', '확인 완료': 'badge badge-success' };
const levelBadge = Object.fromEntries(levels);

const form = $('#filters');
const results = $('#results');
const rows = $('#rows');
const summary = $('#summary');
const tablePanel = $('#table-panel');
const loading = $('#loading');
const empty = $('#empty');
const error = $('#error');
const paging = $('#paging');
const pages = $('#pages');
const range = $('#range');
const pageSizeSelect = $('#page-size');
const detail = $('#detail');
const detailTitle = $('#detail-title');
const detailList = $('#detail-list');
const checkAll = $('#check-all');
const selBadge = $('#sel-badge');
const selCount = $('#sel-count');
const confirmSelected = $('#confirm-selected');

let matches = records;
let page = 1;
let sort = { key: 'at', dir: 'descending' };
const selected = new Set();
let opener;

// ── 결과 상태: 표·로딩·빈 결과·오류 중 하나만 보인다 ──
function showState(name) {
  tablePanel.hidden = name !== 'results';
  loading.hidden = name !== 'loading';
  empty.hidden = name !== 'empty';
  error.hidden = name !== 'error';
  paging.hidden = name !== 'results';
  results.dataset.qaState = name;
  if (name === 'loading') results.setAttribute('aria-busy', 'true'); else results.removeAttribute('aria-busy');
  // 첫 표시가 끝났음을 QA에 알린다 (로딩·오류 예시 화면도 그 상태로 준비된 것)
  document.body.setAttribute('data-qa-ready', '');
}

function sorted(list) {
  const factor = sort.dir === 'ascending' ? 1 : -1;
  return [...list].sort((a, b) => (a[sort.key] < b[sort.key] ? -1 : a[sort.key] > b[sort.key] ? 1 : 0) * factor);
}

function cell(row, content, className) {
  const td = row.insertCell();
  if (className) td.className = className;
  if (content instanceof Node) td.append(content); else td.textContent = content;
  return td;
}

function badge(text, className) {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  return span;
}

function createRow(record) {
  const row = document.createElement('tr');
  const isSelected = selected.has(record.id);
  row.classList.toggle('is-selected', isSelected);

  const label = document.createElement('label');
  label.className = 'choice';
  const check = document.createElement('input');
  check.type = 'checkbox';
  check.checked = isSelected;
  check.setAttribute('aria-label', `${record.id} 선택`);
  check.addEventListener('change', () => {
    if (check.checked) selected.add(record.id); else selected.delete(record.id);
    row.classList.toggle('is-selected', check.checked);
    syncSelection();
  });
  label.append(check);
  cell(row, label, 'datatable-select');
  cell(row, record.id, 'tabular-nums');
  cell(row, record.equipment);
  cell(row, record.line);
  cell(row, record.at, 'tabular-nums');
  cell(row, badge(record.level, levelBadge[record.level]));
  cell(row, badge(record.status, statusBadge[record.status]));
  cell(row, String(record.minutes), 'is-num');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-secondary';
  button.textContent = '상세';
  button.setAttribute('aria-label', `${record.id} 상세 보기`);
  button.addEventListener('click', () => openDetail(record, button));
  cell(row, button);
  return row;
}

function syncSelection() {
  const pageIds = $$('input', rows).map((i) => i.getAttribute('aria-label').replace(' 선택', ''));
  const onPage = pageIds.filter((id) => selected.has(id)).length;
  checkAll.checked = pageIds.length > 0 && onPage === pageIds.length;
  checkAll.indeterminate = onPage > 0 && onPage < pageIds.length;
  selCount.textContent = String(selected.size);
  selBadge.hidden = selected.size === 0;
  confirmSelected.disabled = selected.size === 0;
}

function pageButton(label, target, { current = false, disabled = false, ariaLabel } = {}) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'pagination-item';
  b.textContent = label;
  if (ariaLabel) b.setAttribute('aria-label', ariaLabel);
  if (current) b.setAttribute('aria-current', 'page');
  b.disabled = disabled;
  b.addEventListener('click', () => {
    page = target;
    renderResults();
    $(`#pages [aria-current="page"]`)?.focus();
  });
  return b;
}

function renderPaging(pageCount, start, end) {
  range.textContent = `${start + 1}–${end} / ${matches.length}`;
  pages.replaceChildren(
    pageButton('‹', page - 1, { disabled: page === 1, ariaLabel: '이전 페이지' }),
    ...Array.from({ length: pageCount }, (_, i) => pageButton(String(i + 1), i + 1, { current: i + 1 === page })),
    pageButton('›', page + 1, { disabled: page === pageCount, ariaLabel: '다음 페이지' }),
  );
}

function renderResults() {
  const size = Number(pageSizeSelect.value);
  const pageCount = Math.max(1, Math.ceil(matches.length / size));
  page = Math.min(page, pageCount);
  const start = (page - 1) * size;
  const list = sorted(matches).slice(start, start + size);

  rows.replaceChildren(...list.map(createRow));
  summary.innerHTML = `총 <strong>${matches.length.toLocaleString('ko-KR')}</strong>건`;
  showState(matches.length ? 'results' : 'empty');
  if (matches.length) renderPaging(pageCount, start, start + list.length);
  syncSelection();
  detail.hidden = true;
}

function search() {
  const f = new FormData(form);
  const equipment = f.get('equipment').trim();
  const from = f.get('from') || '0000-00-00';
  const to = f.get('to') || '9999-99-99';
  matches = records.filter((r) => {
    const day = r.at.slice(0, 10);
    return r.equipment.includes(equipment)
      && day >= from && day <= to
      && (!f.get('status') || r.status === f.get('status'))
      && (!f.get('line') || r.line === f.get('line'))
      && (!f.get('level') || r.level === f.get('level'));
  });
  page = 1;
  selected.clear();
  renderResults();
}

// ── 상세: 목록은 그대로 두고 아래 패널을 연다. 닫으면 누른 버튼으로 포커스를 돌린다 ──
function openDetail(record, button) {
  opener = button;
  const items = [['이력 ID', record.id], ['설비', record.equipment], ['라인', record.line], ['발생 시각', record.at],
    ['등급', badge(record.level, levelBadge[record.level])], ['상태', badge(record.status, statusBadge[record.status])],
    ['지속', `${record.minutes}분`]];
  detailList.replaceChildren(...items.flatMap(([name, value]) => {
    const dt = document.createElement('dt');
    dt.textContent = name;
    const dd = document.createElement('dd');
    if (value instanceof Node) dd.append(value); else dd.textContent = value;
    if (name === '이력 ID' || name === '발생 시각') dd.className = 'tabular-nums';
    return [dt, dd];
  }));
  detailTitle.textContent = `알람 상세 · ${record.id}`;
  detail.hidden = false;
  detailTitle.focus();
}
$('#close-detail').addEventListener('click', () => {
  detail.hidden = true;
  opener?.focus();
});

// ── 조회 조건 ──
form.addEventListener('submit', (e) => { e.preventDefault(); search(); });
form.addEventListener('reset', () => setTimeout(() => { pickRange(rangeDefault); search(); }));
$('#empty-reset').addEventListener('click', () => { form.reset(); form.elements.equipment.focus(); });
$('#retry').addEventListener('click', () => { search(); $('#results-title').focus(); });

// 빠른 기간: 끝 날짜에서 기간을 빼고 하루 더한다 (1주: 11-14 → 11-08). 날짜를 직접 바꾸면 선택을 푼다
const rangeFrom = $('[data-range-from]');
const rangeTo = $('[data-range-to]');
const rangeDefault = $('[data-range].is-selected');
const localToday = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const rangeStart = (end, r) => {
  const d = new Date(`${end}T00:00:00Z`);
  const n = parseInt(r, 10);
  if (r.endsWith('m')) d.setUTCMonth(d.getUTCMonth() - n); else d.setUTCDate(d.getUTCDate() - n);
  if (n) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
function pickRange(b) {
  $$('[data-range]').forEach((x) => {
    x.classList.toggle('is-selected', x === b);
    x.setAttribute('aria-pressed', String(x === b));
  });
}
$$('[data-range]').forEach((b) => b.addEventListener('click', () => {
  if (Number.isNaN(Date.parse(rangeTo.value))) rangeTo.value = localToday();
  rangeFrom.value = rangeStart(rangeTo.value, b.dataset.range);
  pickRange(b);
}));
[rangeFrom, rangeTo].forEach((i) => i.addEventListener('input', () => pickRange(null)));

// 상세 조건 펼치기·접기
const detailToggle = $('#detail-toggle');
detailToggle.addEventListener('click', () => {
  const open = detailToggle.getAttribute('aria-expanded') !== 'true';
  detailToggle.setAttribute('aria-expanded', String(open));
  detailToggle.setAttribute('aria-label', open ? '상세 조건 접기' : '상세 조건 펼치기');
  $$('.ph-field.is-detail').forEach((el) => { el.hidden = !open; });
});

// 조회 조건 접기 손잡이
const phToggle = $('.ph-toggle');
phToggle.addEventListener('click', () => {
  const open = phToggle.getAttribute('aria-expanded') !== 'true';
  phToggle.setAttribute('aria-expanded', String(open));
  phToggle.setAttribute('aria-label', open ? '조회 조건 접기' : '조회 조건 펼치기');
  form.hidden = !open;
  $('.ph-divider').hidden = !open;
});

// ── 표: 정렬·전체 선택·표시 건수 ──
$$('th[data-sort]').forEach((th) => $('.datatable-sort', th).addEventListener('click', () => {
  const key = th.dataset.sort;
  sort = { key, dir: sort.key === key && sort.dir === 'descending' ? 'ascending' : 'descending' };
  $$('th[data-sort]').forEach((x) => x.setAttribute('aria-sort', x === th ? sort.dir : 'none'));
  renderResults();
  $('.datatable-sort', th).focus();
}));
checkAll.addEventListener('change', () => {
  const on = checkAll.checked;
  $$('input', rows).forEach((i) => { if (i.checked !== on) i.click(); });
});
pageSizeSelect.addEventListener('change', () => { page = 1; renderResults(); });
confirmSelected.addEventListener('click', () => {
  records.forEach((r) => { if (selected.has(r.id)) r.status = '확인 완료'; });
  selected.clear();
  renderResults();
  // 누른 버튼이 비활성으로 바뀌므로 결과 제목으로 포커스를 옮긴다
  $('#results-title').focus();
});

// ── LNB: 그룹 펼치기, 접기·펼치기 ──
$('#lnb-nav').addEventListener('click', (e) => {
  const b = e.target.closest('.lnb-tree-btn');
  if (!b) return;
  const open = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', String(open));
  const panel = $(`#${b.getAttribute('aria-controls')}`);
  panel.hidden = !open;
  panel.nextElementSibling?.classList.toggle('has-upper', open);
});
$('#lnb-collapse').addEventListener('click', () => { $('#lnb').classList.add('is-collapsed'); $('#lnb-expand').focus(); });
$('#lnb-expand').addEventListener('click', () => { $('#lnb').classList.remove('is-collapsed'); $('#lnb-collapse').focus(); });

// ── 상태 확인용 URL: ?state=loading · empty · error ──
switch (new URLSearchParams(location.search).get('state')) {
  case 'loading':
    summary.textContent = '불러오는 중';
    showState('loading');
    break;
  case 'error':
    summary.textContent = '';
    showState('error');
    break;
  case 'empty':
    // 입력 필드와 표시 결과가 같은 조건을 보여 준다
    form.elements.equipment.value = '미등록';
    search();
    break;
  default:
    search();
}
