// 이 목록과 상세 연결을 업무 데이터 및 실제 화면 전환으로 교체한다.
const records = [
  ['AL-106', '이송 설비 01', '09:41', '확인 필요'],
  ['AL-105', '세정 설비 02', '09:27', '확인 완료'],
  ['AL-104', '검사 설비 03', '09:18', '확인 필요'],
  ['AL-103', '이송 설비 01', '09:03', '확인 완료'],
  ['AL-102', '세정 설비 02', '08:52', '확인 완료'],
  ['AL-101', '검사 설비 03', '08:30', '확인 필요'],
];

const form = document.querySelector('#filters');
const results = document.querySelector('#results');
const rows = document.querySelector('#rows');
const summary = document.querySelector('#summary');
const tablePanel = document.querySelector('#table-panel');
const empty = document.querySelector('#empty');
const error = document.querySelector('#error');
const retry = document.querySelector('#retry');
const paging = document.querySelector('#paging');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const pageNumber = document.querySelector('#page-number');
const detail = document.querySelector('#detail');
const detailTitle = document.querySelector('#detail-title');
const detailSummary = document.querySelector('#detail-summary');
const closeDetail = document.querySelector('#close-detail');
const pageSize = 5;
let matches = records;
let page = 1;
let opener;

function openDetail(record, button) {
  const [id, equipment, time, status] = record;
  opener = button;
  detailSummary.textContent = `${id} · ${equipment} · ${time} · ${status}`;
  detail.hidden = false;
  detailTitle.focus();
}

function createRow(record) {
  const row = document.createElement('tr');
  for (const value of record) {
    row.insertCell().textContent = value;
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-sm btn-secondary';
  button.textContent = '상세 보기';
  button.setAttribute('aria-label', `${record[0]} 상세 보기`);
  button.addEventListener('click', () => openDetail(record, button));
  row.insertCell().append(button);
  return row;
}

function renderResults() {
  const start = (page - 1) * pageSize;
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const hasMatches = matches.length > 0;

  rows.replaceChildren(...matches.slice(start, start + pageSize).map(createRow));
  tablePanel.hidden = !hasMatches;
  empty.hidden = hasMatches;
  error.hidden = true;
  paging.hidden = pageCount === 1;
  results.dataset.qaState = hasMatches ? 'results' : 'empty';
  results.removeAttribute('aria-busy');
  summary.textContent = `총 ${matches.length}건`;
  pageNumber.textContent = `${page} / ${pageCount}`;
  previous.disabled = page === 1;
  next.disabled = page === pageCount;
  detail.hidden = true;
  document.body.setAttribute('data-qa-ready', '');
}

function search() {
  const filters = new FormData(form);
  const equipment = filters.get('equipment').trim();
  const status = filters.get('status');
  matches = records.filter((record) => record[1].includes(equipment) && (!status || record[3] === status));
  page = 1;
  renderResults();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  search();
});
form.addEventListener('reset', () => {
  matches = records;
  page = 1;
  renderResults();
});
previous.addEventListener('click', () => {
  page -= 1;
  renderResults();
  if (previous.disabled) next.focus();
});
next.addEventListener('click', () => {
  page += 1;
  renderResults();
  if (next.disabled) previous.focus();
});
closeDetail.addEventListener('click', () => {
  detail.hidden = true;
  opener.focus();
});
retry.addEventListener('click', () => {
  search();
  form.elements.equipment.focus();
});

const state = new URLSearchParams(location.search).get('state');
switch (state) {
  case 'loading':
    results.setAttribute('aria-busy', 'true');
    summary.textContent = '이력을 불러오는 중입니다.';
    break;
  case 'error':
    error.hidden = false;
    break;
  case 'empty':
    // 입력 필드와 표시 결과가 같은 조건을 보여 준다.
    form.elements.equipment.value = '미등록';
    search();
    break;
  default:
    renderResults();
}
