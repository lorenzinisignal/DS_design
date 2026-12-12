const byId = (id) => document.getElementById(id);
const form = byId('filters');
const tableRegion = byId('result-scroll');
const resultsRegion = document.querySelector('[data-qa-results]');
const main = document.querySelector('main');
const scenario = byId('scenario');
const sortButtons = [...document.querySelectorAll('[data-sort]')];
const pageSize = 10;
const processes = [
  ['노광', 'LTH-01', '포토레지스트 도포 및 고해상도 미세 패턴 정렬 보정과 노광 조건 확인'],
  ['식각', 'ETCH-02', '플라스마 식각 및 잔류막 확인'],
  ['증착', 'DEP-03', '박막 증착 및 두께 계측'],
  ['세정', 'CLN-04', '표면 세정 및 건조 검사'],
  ['검사', 'MET-05', '결함 검사 및 공정 결과 검증'],
];
const fixtures = Array.from({ length: 50 }, (_, index) => {
  const [process, equipment, route] = processes[index % processes.length];
  const date = `2026-11-${String(1 + Math.floor(index / 2)).padStart(2, '0')}`;
  return {
    id: `FAB-${String(index + 1).padStart(4, '0')}`,
    process, equipment, route,
    date,
    started: `${date} ${index % 2 ? '14:30' : '08:10'}`,
    status: ['완료', '진행 중', '보류'][index % 3],
  };
});

for (const [process, equipment] of processes) {
  byId('process').add(new Option(process, process));
  byId('equipment').add(new Option(equipment, equipment));
}

let page = 1;
let sort = { key: 'started', order: 'descending' };
let matches = [];
let criteria = readCriteria();
let requestId = 0;
let returnState;

function readCriteria() {
  return Object.fromEntries(new FormData(form));
}

function applyFilters(filters) {
  const id = filters.lot.trim().toUpperCase();
  return fixtures.filter((lot) =>
    (!filters.process || lot.process === filters.process) &&
    (!filters.equipment || lot.equipment === filters.equipment) &&
    (!id || lot.id.includes(id)) &&
    (!filters.from || lot.date >= filters.from) &&
    (!filters.to || lot.date <= filters.to)
  );
}

function displayStatus(text, { busy = false, error = false, empty = false } = {}) {
  byId('status').textContent = text;
  byId('results').setAttribute('aria-busy', String(busy));
  resultsRegion.dataset.qaState = busy ? 'loading' : error ? 'error' : empty ? 'empty' : 'results';
  byId('retry').hidden = !error;
  tableRegion.hidden = busy || error || empty;
  byId('result-footer').hidden = tableRegion.hidden;
}

function renderResults() {
  const ordered = [...matches].sort((first, second) =>
    first[sort.key].localeCompare(second[sort.key]) * (sort.order === 'ascending' ? 1 : -1)
  );
  const start = (page - 1) * pageSize;
  const windowRows = ordered.slice(start, start + pageSize);
  for (const button of sortButtons) {
    const active = button.dataset.sort === sort.key;
    const header = button.closest('th');
    if (active) header.setAttribute('aria-sort', sort.order);
    else header.removeAttribute('aria-sort');
    button.querySelector('span').textContent = active ? (sort.order === 'ascending' ? '↑' : '↓') : '↕';
  }
  byId('rows').replaceChildren(...windowRows.map((lot) => {
    const row = document.createElement('tr');
    const lotCell = row.insertCell();
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'btn btn-ghost';
    link.textContent = lot.id;
    link.dataset.lot = lot.id;
    link.addEventListener('click', () => openDetail(lot));
    lotCell.append(link);
    for (const value of [lot.process, lot.equipment, lot.status, lot.started, lot.route]) {
      row.insertCell().textContent = value;
    }
    return row;
  }));
  const empty = ordered.length === 0;
  displayStatus(empty ? '조회 결과가 없습니다. 조회 조건을 바꿔 다시 조회하세요.' : `조회 결과 ${ordered.length}건`, { empty });
  byId('range').textContent = ordered.length ? `${start + 1}–${start + windowRows.length} / ${ordered.length}건` : '';
  const count = Math.ceil(ordered.length / pageSize);
  byId('pages').replaceChildren(...Array.from({ length: count }, (_, index) => {
    const target = index + 1;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pagination-item';
    button.textContent = String(target);
    button.setAttribute('aria-label', `${target}페이지`);
    if (target === page) {
      button.classList.add('is-selected');
      button.setAttribute('aria-current', 'page');
    }
    button.addEventListener('click', () => {
      page = target;
      renderResults();
      byId('pages').querySelector('[aria-current]').focus();
    });
    return button;
  }));
  tableRegion.scrollTop = 0;
  tableRegion.scrollLeft = 0;
  document.body.setAttribute('data-qa-ready', '');
}

async function runQuery(filters, mode) {
  const sequence = ++requestId;
  displayStatus('LOT 이력을 불러오는 중입니다.', { busy: true });
  await new Promise((resolve) => setTimeout(resolve, mode === 'slow' ? 1000 : 240));
  if (sequence !== requestId) return;
  if (mode === 'error') {
    displayStatus('LOT 이력을 불러오지 못했습니다. 조회 조건을 유지한 채 다시 시도할 수 있습니다.', { error: true });
    return;
  }
  matches = mode === 'empty' ? [] : applyFilters(filters);
  page = 1;
  renderResults();
}

function validatePeriod() {
  const from = byId('from');
  const to = byId('to');
  to.setCustomValidity(from.value && to.value && from.value > to.value
    ? '종료일은 시작일과 같거나 이후여야 합니다.' : '');
}
byId('from').addEventListener('input', validatePeriod);
byId('to').addEventListener('input', validatePeriod);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  criteria = readCriteria();
  runQuery(criteria, scenario.value);
});
byId('reset-filters').addEventListener('click', () => {
  form.reset();
  validatePeriod();
  scenario.value = 'normal';
  criteria = readCriteria();
  runQuery(criteria, 'normal');
});
byId('retry').addEventListener('click', () => {
  scenario.value = 'normal';
  byId('status').focus();
  runQuery(criteria, 'normal');
});
for (const button of sortButtons) {
  button.addEventListener('click', () => {
    const order = sort.key === button.dataset.sort && sort.order === 'ascending' ? 'descending' : 'ascending';
    sort = { key: button.dataset.sort, order };
    page = 1;
    renderResults();
  });
}

function openDetail(lot) {
  returnState = { mainTop: main.scrollTop, tableTop: tableRegion.scrollTop, tableLeft: tableRegion.scrollLeft, id: lot.id };
  history.pushState({ lot: lot.id }, '');
  showDetail(lot);
}

function showDetail(lot) {
  byId('detail-title').textContent = `LOT 상세 · ${lot.id}`;
  const fields = [['LOT ID', lot.id], ['공정', lot.process], ['설비', lot.equipment],
    ['작업 상태', lot.status], ['작업 시작', lot.started], ['공정 경로', lot.route]];
  byId('detail-fields').replaceChildren(...fields.flatMap(([name, value]) => {
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = name;
    description.textContent = value;
    return [term, description];
  }));
  byId('list').hidden = true;
  byId('detail').hidden = false;
  main.scrollTop = 0;
  byId('detail-title').focus();
}

function showList() {
  byId('detail').hidden = true;
  byId('list').hidden = false;
  if (!returnState) return;
  const target = byId('rows').querySelector(`[data-lot="${returnState.id}"]`);
  (target || form.querySelector('button[type=submit]')).focus({ preventScroll: true });
  main.scrollTop = returnState.mainTop;
  tableRegion.scrollTop = returnState.tableTop;
  tableRegion.scrollLeft = returnState.tableLeft;
}
byId('back').addEventListener('click', () => history.back());
byId('nav-list').addEventListener('click', (event) => {
  event.preventDefault();
  if (!byId('detail').hidden) history.back();
  else byId('lot').focus();
});
history.scrollRestoration = 'manual';
history.replaceState(null, '');
window.addEventListener('popstate', (event) => {
  const lot = fixtures.find((item) => item.id === event.state?.lot);
  if (lot) showDetail(lot);
  else showList();
});

const initialState = new URLSearchParams(location.search).get('state');
scenario.value = initialState === 'empty' ? 'empty' : 'normal';
runQuery(criteria, scenario.value);
