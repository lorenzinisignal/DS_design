// DS-05 LOT 이력 조회. 조회 템플릿(templates/query/template.js)의 동작을 따르고, 업무 데이터·열·상세만 바꿨다.
// 화면 전용 CSS 없이 라이브러리 클래스의 상태(hidden, aria-*, is-selected)만 바꾼다.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ── 가상 데이터: 2026-11-01 ~ 11-25 LOT 50건 ──
const processes = [
  ['노광', 'LTH-01', '포토레지스트 도포 및 고해상도 미세 패턴 정렬 보정과 노광 조건 확인'],
  ['식각', 'ETCH-02', '플라스마 식각 및 잔류막 확인'],
  ['증착', 'DEP-03', '박막 증착 및 두께 계측'],
  ['세정', 'CLN-04', '표면 세정 및 건조 검사'],
  ['검사', 'MET-05', '결함 검사 및 공정 결과 검증'],
];
const records = Array.from({ length: 50 }, (_, i) => {
  const [process, equipment, route] = processes[i % processes.length];
  const date = `2026-11-${String(1 + Math.floor(i / 2)).padStart(2, '0')}`;
  return {
    id: `FAB-${String(i + 1).padStart(4, '0')}`,
    process, equipment, route, date,
    started: `${date} ${i % 2 ? '14:30' : '08:10'}`,
    status: ['완료', '진행 중', '보류'][i % 3],
  };
});
// 상태 배지는 의미로 고른다 (patterns/result.html 2절): 정상 완료 → success, 진행 중 → brand, 사람의 판단을 기다림 → warning
const statusBadge = { '완료': 'badge badge-success', '진행 중': 'badge badge-brand', '보류': 'badge badge-warning' };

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
const scrPage = $('.scr-page');

for (const [process, equipment] of processes) {
  form.elements.process.add(new Option(process, process));
  form.elements.equipment.add(new Option(equipment, equipment));
}

let matches = [];
let page = 1;
let sort = { key: 'started', dir: 'descending' };
let submitted = {}; // 마지막으로 제출한 조건. 다시 시도는 이 조건을 쓴다
let requestId = 0;
let failNext = false; // ?state=error: 첫 조회만 실패
const stateParam = new URLSearchParams(location.search).get('state');
let returnTo; // 상세에서 돌아올 때 복원할 LOT와 스크롤

// ── 결과 상태: 표·로딩·빈 결과·오류 중 하나만 보인다 ──
function showState(name) {
  tablePanel.hidden = name !== 'results';
  loading.hidden = name !== 'loading';
  empty.hidden = name !== 'empty';
  error.hidden = name !== 'error';
  paging.hidden = name !== 'results';
  results.dataset.qaState = name;
  if (name === 'loading') results.setAttribute('aria-busy', 'true'); else results.removeAttribute('aria-busy');
  // 첫 결과(또는 오류·빈 결과)가 나오면 QA에 알린다. 로딩 예시 화면(?state=loading)은 로딩 자체가 준비된 상태
  if (name !== 'loading' || stateParam === 'loading') document.body.setAttribute('data-qa-ready', '');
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

function badge(text) {
  const span = document.createElement('span');
  span.className = statusBadge[text];
  span.textContent = text;
  return span;
}

function createRow(record) {
  const row = document.createElement('tr');
  cell(row, record.id, 'tabular-nums');
  cell(row, record.process);
  cell(row, record.equipment);
  cell(row, badge(record.status));
  cell(row, record.started, 'tabular-nums');
  cell(row, record.route);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-secondary';
  button.textContent = '상세';
  button.dataset.lot = record.id;
  button.setAttribute('aria-label', `${record.id} 상세 보기`);
  button.addEventListener('click', () => openDetail(record));
  cell(row, button);
  return row;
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
    $('#pages [aria-current="page"]')?.focus();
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
  tablePanel.scrollTop = 0;
}

// 조회: 로딩을 거쳐 결과를 보인다. 늦게 끝난 이전 요청은 버린다
async function runQuery(criteria) {
  const id = ++requestId;
  closeDetailView();
  summary.textContent = '불러오는 중';
  showState('loading');
  await new Promise((resolve) => setTimeout(resolve, 240));
  if (id !== requestId) return;
  if (failNext) {
    failNext = false;
    summary.textContent = '';
    showState('error');
    return;
  }
  const lot = criteria.lot.trim().toUpperCase();
  const from = criteria.from || '0000-00-00';
  const to = criteria.to || '9999-99-99';
  // 시작일 범위는 양 끝을 포함한다
  matches = records.filter((r) => (!criteria.process || r.process === criteria.process)
    && (!criteria.equipment || r.equipment === criteria.equipment)
    && (!lot || r.id.includes(lot))
    && (!criteria.status || r.status === criteria.status)
    && r.date >= from && r.date <= to);
  page = 1;
  renderResults();
}
function search() {
  submitted = Object.fromEntries(new FormData(form));
  return runQuery(submitted);
}

// ── 상세: 목록 대신 상세 패널을 보이고 기록(history)에 남긴다. 목록으로 돌아오면 조건·정렬·페이지는 그대로이고
//    누른 LOT의 상세 버튼으로 포커스와 스크롤을 돌린다 ──
function fillDetail(record) {
  const items = [['LOT ID', record.id], ['작업 상태', badge(record.status)], ['공정', record.process], ['설비', record.equipment],
    ['작업 시작', record.started], ['공정 경로', record.route]];
  detailList.replaceChildren(...items.flatMap(([name, value]) => {
    const dt = document.createElement('dt');
    dt.textContent = name;
    const dd = document.createElement('dd');
    if (value instanceof Node) dd.append(value); else dd.textContent = value;
    if (name === 'LOT ID' || name === '작업 시작') dd.className = 'tabular-nums';
    return [dt, dd];
  }));
  detailTitle.textContent = `LOT 상세 · ${record.id}`;
}
function showDetailView(record) {
  fillDetail(record);
  results.hidden = true;
  detail.hidden = false;
  scrPage.scrollTop = 0;
  detailTitle.focus();
}
function closeDetailView() {
  if (detail.hidden) return false;
  detail.hidden = true;
  results.hidden = false;
  return true;
}
function openDetail(record) {
  returnTo = { id: record.id, pageTop: scrPage.scrollTop, tableTop: tablePanel.scrollTop, tableLeft: tablePanel.scrollLeft };
  history.pushState({ lot: record.id }, '');
  showDetailView(record);
}
function showList() {
  if (!closeDetailView() || !returnTo) return;
  const target = rows.querySelector(`[data-lot="${returnTo.id}"]`);
  (target || $('#results-title')).focus({ preventScroll: true });
  scrPage.scrollTop = returnTo.pageTop;
  tablePanel.scrollTop = returnTo.tableTop;
  tablePanel.scrollLeft = returnTo.tableLeft;
}
$('#back').addEventListener('click', () => history.back());
history.scrollRestoration = 'manual';
history.replaceState(null, '');
window.addEventListener('popstate', (e) => {
  const record = records.find((r) => r.id === e.state?.lot);
  if (record) showDetailView(record); else showList();
});
$('#nav-list').addEventListener('click', (e) => {
  e.preventDefault();
  if (!detail.hidden) history.back(); else form.elements.lot.focus();
});

// ── 조회 조건 ──
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!detail.hidden) history.back();
  search();
});
form.addEventListener('reset', () => setTimeout(() => { pickRange(rangeDefault); search(); }));
$('#empty-reset').addEventListener('click', () => { form.reset(); form.elements.process.focus(); });
// 다시 시도: 입력란이 바뀌었어도 마지막으로 제출한 조건으로 조회한다
$('#retry').addEventListener('click', () => { runQuery(submitted); $('#results-title').focus(); });

// 시작일이 종료일보다 늦으면 조회하지 않는다
const rangeFrom = $('[data-range-from]');
const rangeTo = $('[data-range-to]');
function validatePeriod() {
  rangeTo.setCustomValidity(rangeFrom.value && rangeTo.value && rangeFrom.value > rangeTo.value
    ? '종료일은 시작일과 같거나 이후여야 합니다.' : '');
}

// 빠른 기간: 끝 날짜에서 기간을 빼고 하루 더한다 (1개월: 11-25 → 10-26). 날짜를 직접 바꾸면 선택을 푼다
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
  validatePeriod();
}
$$('[data-range]').forEach((b) => b.addEventListener('click', () => {
  if (Number.isNaN(Date.parse(rangeTo.value))) rangeTo.value = localToday();
  rangeFrom.value = rangeStart(rangeTo.value, b.dataset.range);
  pickRange(b);
}));
[rangeFrom, rangeTo].forEach((i) => i.addEventListener('input', () => { pickRange(null); }));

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

// ── 표: 정렬·표시 건수 ──
$$('th[data-sort]').forEach((th) => $('.datatable-sort', th).addEventListener('click', () => {
  const key = th.dataset.sort;
  sort = { key, dir: sort.key === key && sort.dir === 'descending' ? 'ascending' : 'descending' };
  $$('th[data-sort]').forEach((x) => x.setAttribute('aria-sort', x === th ? sort.dir : 'none'));
  page = 1;
  renderResults();
  $('.datatable-sort', th).focus();
}));
pageSizeSelect.addEventListener('change', () => { page = 1; renderResults(); });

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

// ── 상태 확인용 URL: ?state=loading · empty · error(첫 조회만 실패, 다시 시도는 같은 조건) ──
switch (stateParam) {
  case 'loading':
    summary.textContent = '불러오는 중';
    showState('loading');
    break;
  case 'empty':
    // 입력 필드와 표시 결과가 같은 조건을 보여 준다
    form.elements.lot.value = 'FAB-9999';
    search();
    break;
  case 'error':
    failNext = true;
    search();
    break;
  default:
    search();
}
