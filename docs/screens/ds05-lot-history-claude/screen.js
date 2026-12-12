// DS-05 LOT 이력 조회 — Claude 비교본. 데이터는 지어낸 값이며, 지연·오류는 PoC 상태 선택으로 흉내 낸다.
const $ = (id) => document.getElementById(id);

// ── 가짜 데이터 50건: 2026-11-01 ~ 11-25, 하루 2건 ──
const PROCESSES = [
  { name: '증착', equipment: ['증착 설비 01', '증착 설비 02'] },
  { name: '노광', equipment: ['노광 설비 01', '노광 설비 02'] },
  { name: '식각', equipment: ['식각 설비 01', '식각 설비 02'] },
  { name: '세정', equipment: ['세정 설비 01'] },
  { name: '검사', equipment: ['검사 설비 01'] },
];
const STATUSES = ['진행 중', '완료', '보류', '재작업 대기'];
const ROUTES = [
  '세정 → 증착 → 노광 → 식각',
  '증착 → 노광 → 식각 → 세정 → 검사',
  '세정 → 산화막 증착 → 감광액 도포 → 노광 → 현상 → 식각',
];
const LOTS = Array.from({ length: 50 }, (_, i) => {
  const process = PROCESSES[i % PROCESSES.length];
  const day = String(Math.floor(i / 2) + 1).padStart(2, '0');
  return {
    id: `FAB-${String(i + 1).padStart(4, '0')}`,
    process: process.name,
    equipment: process.equipment[i % process.equipment.length],
    status: STATUSES[i % STATUSES.length],
    started: `2026-11-${day} ${i % 2 ? '14' : '08'}:${String((i * 7) % 60).padStart(2, '0')}`,
    route: ROUTES[i % ROUTES.length],
  };
});

const PAGE_SIZE = 10;
const form = $('filters');
const tablePanel = $('table-panel');
const results = $('results');

let submitted = readFilters();   // 마지막으로 제출한 조건 (재시도에 사용)
let matches = [];
let sort = { key: 'started', order: 'descending' };
let page = 1;
let requestId = 0;
let returnTo = null;              // 상세에서 돌아올 때 복원할 LOT

// ── 조건 ──
function fillOptions() {
  for (const p of PROCESSES) $('f-process').add(new Option(p.name, p.name));
  fillEquipment('');
}
function fillEquipment(processName) {
  const select = $('f-equipment');
  const keep = select.value;
  select.replaceChildren(new Option('전체', ''));
  for (const p of PROCESSES) {
    if (processName && p.name !== processName) continue;
    for (const e of p.equipment) select.add(new Option(e, e));
  }
  select.value = [...select.options].some((o) => o.value === keep) ? keep : '';
}
function readFilters() {
  return {
    process: $('f-process').value,
    equipment: $('f-equipment').value,
    lot: $('f-lot').value.trim().toUpperCase(),
    from: $('f-from').value,
    to: $('f-to').value,
  };
}
function writeFilters(f) {
  $('f-process').value = f.process;
  fillEquipment(f.process);
  $('f-equipment').value = f.equipment;
  $('f-lot').value = f.lot;
  $('f-from').value = f.from;
  $('f-to').value = f.to;
}
function validatePeriod() {
  const { from, to } = readFilters();
  const invalid = from && to && from > to;
  const msg = $('f-period-msg');
  msg.textContent = invalid ? '종료일은 시작일과 같거나 뒤여야 합니다.' : '';
  msg.classList.toggle('hidden', !invalid);
  for (const id of ['f-from', 'f-to']) $(id).setAttribute('aria-invalid', String(invalid));
  return !invalid;
}
function filterLots(f) {
  return LOTS.filter((lot) => {
    const day = lot.started.slice(0, 10);
    return (!f.process || lot.process === f.process)
      && (!f.equipment || lot.equipment === f.equipment)
      && (!f.lot || lot.id.includes(f.lot))
      && (!f.from || day >= f.from)
      && (!f.to || day <= f.to);
  });
}

// ── 상태 표시 ──
function show(state) {
  results.dataset.qaState = state;
  results.setAttribute('aria-busy', String(state === 'loading'));
  $('loading').classList.toggle('hidden', state !== 'loading');
  $('empty').classList.toggle('hidden', state !== 'empty');
  $('error').classList.toggle('hidden', state !== 'error');
  tablePanel.classList.toggle('hidden', state !== 'results');
  $('paging').classList.toggle('hidden', state !== 'results');
  if (state === 'loading') $('summary').textContent = '조회 중';
  if (state === 'empty') $('summary').textContent = '0건';
  if (state === 'error') $('summary').textContent = '';
}

// ── 목록 ──
function sorted() {
  const dir = sort.order === 'ascending' ? 1 : -1;
  return [...matches].sort((a, b) => (a[sort.key] < b[sort.key] ? -dir : a[sort.key] > b[sort.key] ? dir : 0));
}
function renderList() {
  if (!matches.length) { show('empty'); return; }
  const rows = sorted();
  const pages = Math.ceil(rows.length / PAGE_SIZE);
  page = Math.min(page, pages);
  const start = (page - 1) * PAGE_SIZE;
  const view = rows.slice(start, start + PAGE_SIZE);

  $('rows').replaceChildren(...view.map((lot) => {
    const tr = document.createElement('tr');
    const idCell = document.createElement('td');
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'btn btn-ghost';
    open.dataset.lot = lot.id;
    open.textContent = lot.id;
    open.setAttribute('aria-label', `${lot.id} 상세 보기`);
    open.addEventListener('click', () => openDetail(lot));
    idCell.append(open);
    tr.append(idCell, ...[lot.process, lot.equipment, lot.status, lot.started, lot.route].map((text) => {
      const td = document.createElement('td');
      td.textContent = text;
      td.className = 'whitespace-nowrap';
      return td;
    }));
    return tr;
  }));

  for (const th of document.querySelectorAll('th[data-col]')) {
    const active = th.dataset.col === sort.key;
    th.setAttribute('aria-sort', active ? sort.order : 'none');
    th.querySelector('[aria-hidden]').textContent = active ? (sort.order === 'ascending' ? '▲' : '▼') : '';
  }

  $('summary').textContent = `총 ${rows.length}건`;
  $('range').textContent = `${start + 1}–${start + view.length} / ${rows.length}건`;
  $('pages').replaceChildren(...Array.from({ length: pages }, (_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pagination-item';
    b.textContent = String(i + 1);
    b.setAttribute('aria-label', `${i + 1}페이지`);
    if (i + 1 === page) b.setAttribute('aria-current', 'page');
    b.addEventListener('click', () => {
      page = i + 1;
      renderList();
      $('pages').querySelector('[aria-current]').focus();
    });
    return b;
  }));
  tablePanel.scrollTop = 0;
  show('results');
}

// ── 조회 (지연·오류 흉내) ──
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function query(filters, scenario) {
  const id = ++requestId;
  show('loading');
  await wait(scenario === 'slow' ? 1200 : 150);
  if (id !== requestId) return;               // 늦게 끝난 이전 요청은 버린다
  if (scenario === 'error') { show('error'); markReady(); return; }
  matches = scenario === 'empty' ? [] : filterLots(filters);
  page = 1;
  renderList();
  markReady();
}
function markReady() { document.body.setAttribute('data-qa-ready', ''); }

// ── 상세와 복귀 ──
function openDetail(lot) {
  returnTo = lot.id;
  history.pushState({ lot: lot.id }, '');
  showDetail(lot);
}
function showDetail(lot) {
  $('detail-title').textContent = `LOT 상세 · ${lot.id}`;
  const fields = [['LOT ID', lot.id], ['공정', lot.process], ['설비', lot.equipment], ['작업 상태', lot.status], ['작업 시작', lot.started], ['공정 경로', lot.route]];
  $('detail-fields').replaceChildren(...fields.map(([label, value]) => {
    const group = document.createElement('div');
    group.className = 'fm-group';
    group.innerHTML = '<div class="fm-title"><span class="fm-title-line"><span class="fm-label"></span></span></div><div class="fm-content"><p class="fm-text"></p></div>';
    group.querySelector('.fm-label').textContent = label;
    group.querySelector('.fm-text').textContent = value;
    return group;
  }));
  $('list').classList.add('hidden');
  $('detail').classList.remove('hidden');
  $('detail-title').focus();
}
function showList() {
  $('detail').classList.add('hidden');
  $('list').classList.remove('hidden');
  const target = returnTo && $('rows').querySelector(`[data-lot="${returnTo}"]`);
  (target || $('f-lot')).focus();
}

// ── 이벤트 ──
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validatePeriod()) { $('f-to').focus(); return; }
  submitted = readFilters();
  query(submitted, $('scenario').value);
});
form.addEventListener('reset', () => {
  setTimeout(() => {               // reset 이벤트 뒤에 값이 비워진다
    fillEquipment('');
    validatePeriod();
    $('scenario').value = 'normal';
    submitted = readFilters();
    sort = { key: 'started', order: 'descending' };
    query(submitted, 'normal');
  });
});
$('f-process').addEventListener('change', (e) => fillEquipment(e.target.value));
$('f-from').addEventListener('input', validatePeriod);
$('f-to').addEventListener('input', validatePeriod);
$('retry').addEventListener('click', () => {
  $('scenario').value = 'normal';
  writeFilters(submitted);         // 재시도는 마지막으로 제출한 조건을 쓴다
  query(submitted, 'normal').then(() => $('summary').focus());
});
for (const button of document.querySelectorAll('[data-sort]')) {
  button.addEventListener('click', () => {
    const key = button.dataset.sort;
    sort = { key, order: sort.key === key && sort.order === 'ascending' ? 'descending' : 'ascending' };
    page = 1;
    renderList();
  });
}
$('back').addEventListener('click', () => history.back());
$('nav-list').addEventListener('click', (e) => {
  e.preventDefault();
  if (!$('detail').classList.contains('hidden')) history.back();
  else $('f-process').focus();
});
for (const btn of document.querySelectorAll('.lnb-tree-btn')) {
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    $(btn.getAttribute('aria-controls')).hidden = !open;
  });
}
history.scrollRestoration = 'manual';
history.replaceState(null, '');
window.addEventListener('popstate', (e) => {
  const lot = LOTS.find((l) => l.id === e.state?.lot);
  if (lot) showDetail(lot); else showList();
});

// ── 시작 ──
fillOptions();
const initial = new URLSearchParams(location.search).get('state');
if (['empty', 'error', 'slow'].includes(initial)) $('scenario').value = initial;
query(submitted, $('scenario').value);
