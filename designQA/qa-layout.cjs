// 화면 레이아웃 QA. 여러 화면 폭과 글꼴 조건에서 아래를 찾는다.
//   넘침     글자나 요소가 자기 컴포넌트(버튼·배지·입력창·칸·카드) 밖으로 나감
//   말줄임   잘렸는데 말줄임(…)이 없거나, 말줄임인데 전체 값을 볼 방법(title)이 없음
//   줄바꿈   한 줄이어야 하는 컴포넌트 글자가 두 줄 이상
//   높이     같은 줄의 컨트롤 높이가 다름, 표의 행 높이가 행마다 다름, 고정 높이보다 내용이 큼
//   고정 열  표를 가로로 넘길 때 고정 열이 밀리거나 틈이 생김
//   빈칸     필터존 줄 중간에 빈칸
//   겹침     고정 요소(sticky·fixed)를 스크롤한 내용이 덮음, 연 메뉴가 다른 요소에 가려짐, 대화상자 배경이 고정 요소를 덮지 못함
// 사용: node designQA/qa-layout.cjs [HTML 경로 또는 HTTP(S) URL] [폭,폭,...]   (npm run qa 는 docs/screens/screen-dense/index.html)
// 화면에 붙이는 표시 (자세한 내용은 designQA/README.md):
//   data-qa-expand  점검 전에 눌러 펼칠 버튼 (aria-expanded="false" 인 것만)
//   data-qa-grid    필드가 줄지어 놓이는 그리드. 같은 줄 세로 위치와 빈칸을 본다
//   data-pin        표의 고정 열 셀
//   data-qa-open    눌러서 메뉴를 여는 버튼 (aria-controls 로 메뉴를 가리킴). 연 메뉴의 항목이 맨 위에 보이는지 본다
//   data-qa-modal   눌러서 대화상자를 여는 버튼. data-qa-before="선택자" 가 있으면 버튼이 비활성일 때 그것을 먼저 누른다
// Playwright 가 필요하다 (저장소 의존성에는 넣지 않음). 문제가 있으면 종료 코드 1.
const { chromium } = require('playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

const target = process.argv[2] || 'docs/screens/screen-dense/index.html';
// 파일 경로에도 주소 조건(?w=1200 등)을 붙일 수 있다
const page = /^https?:\/\//i.test(target) ? target
  : pathToFileURL(resolve(target.split('?')[0])).href + (target.includes('?') ? '?' + target.split('?').slice(1).join('?') : '');
const widths = (process.argv[3] || '320,360,480,640,768,900,1024,1152,1280,1366,1440,1600,1920').split(',').map(Number);
// 글꼴 조건: 기본(웹폰트), 넓은 글꼴 흉내(맑은 고딕은 Pretendard보다 넓다 → 자간 +6%), 브라우저 확대 125%
const modes = [
  { name: '기본', css: '' },
  { name: '넓은 글꼴', css: 'html { letter-spacing: 0.06em }' },
  { name: '확대 125%', zoom: 1.25 },
];

async function checkDataScreen(page, issues) {
  if (await page.locator('body[data-qa-expect="ready"]').count() === 0) return;

  try {
    await page.locator('body[data-qa-ready]').waitFor({ state: 'attached', timeout: 3000 });
  } catch {
    issues.push('데이터 화면 준비 시간 초과: data-qa-ready 없음');
    return;
  }

  const results = page.locator('[data-qa-results]');
  if (await results.count() !== 1) {
    issues.push('결과 영역은 data-qa-results 하나로 지정해야 함');
    return;
  }

  const hasRows = await results.locator('tbody tr:visible').count() > 0;
  const isEmpty = await results.getAttribute('data-qa-state') === 'empty';
  const emptyMessage = results.locator('[data-qa-empty]').filter({ visible: true, hasText: /\S/ });
  if (new URL(page.url()).searchParams.get('state') === 'empty' && !isEmpty) {
    issues.push('빈 결과 시나리오에 data-qa-state="empty" 없음');
  }
  if (isEmpty && hasRows) issues.push('빈 결과 상태에 데이터 행이 표시됨');
  if (!hasRows && (!isEmpty || await emptyMessage.count() === 0)) {
    issues.push('초기 결과 행 없음: 빈 결과 상태와 안내를 확인할 수 없음');
  }
}

function isExternalFont(request, target) {
  const url = new URL(request.url());
  if (url.origin === new URL(target).origin || !/^https?:$/.test(url.protocol)) return false;

  // 미리보기의 글꼴 전용 CSS는 Chromium에서 font가 아니라 stylesheet로 분류된다.
  return request.resourceType() === 'font'
    || (request.resourceType() === 'stylesheet'
      && url.hostname === 'cdn.jsdelivr.net'
      && /^\/gh\/orioncactus\/pretendard@[^/]+\/packages\/pretendard-gov\/dist\/web\/static\/pretendard-gov\.css$/.test(url.pathname));
}

function monitorErrors(page, issues) {
  const resourceFailures = new Map();
  const consoleErrors = [];
  const warnings = [];

  function reportResource(request, reason) {
    const url = request.url();
    const externalFont = isExternalFont(request, page.url());
    resourceFailures.set(url, externalFont);
    const location = new URL(url);
    location.username = '';
    location.password = '';
    location.search = '';
    location.hash = '';
    const message = `${reason}: ${location.href}`;
    if (externalFont) warnings.push(message);
    else issues.push('리소스 로드 실패: ' + message);
  }

  page.on('requestfailed', (request) => {
    reportResource(request, request.failure().errorText);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) reportResource(response.request(), 'HTTP ' + response.status());
  });
  page.on('pageerror', (error) => issues.push('페이지 실행 오류: ' + error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message);
  });

  return () => {
    for (const error of consoleErrors) {
      const message = error.text();
      const { url, lineNumber, columnNumber } = error.location();
      // Chromium의 네트워크 콘솔 메시지는 요청 이벤트에서 이미 처리했다.
      if (message.startsWith('Failed to load resource:')
          && lineNumber === 0 && columnNumber === 0 && resourceFailures.has(url)) continue;
      const fontCors = message.match(/^Access to (?:font|CSS stylesheet) at '([^']+)'/);
      if (fontCors && resourceFailures.get(fontCors[1]) === true) continue;
      issues.push('콘솔 오류: ' + message);
    }
    return warnings;
  };
}

async function run(b) {
  let total = 0;
  const fontWarnings = new Set();
  for (const mode of modes) {
    for (const w0 of widths) {
      // 확대는 CSS 폭을 줄인 것과 같다
      const w = Math.round(w0 / (mode.zoom || 1));
      const p = await b.newPage({ viewport: { width: w, height: Math.round(900 / (mode.zoom || 1)) }, locale: 'ko-KR' });
      const issues = [];
      const collectErrors = monitorErrors(p, issues);

      const notes = [];
      try {
        const response = await p.goto(page, { timeout: 15000 });
        if (response && response.status() >= 400) {
          issues.push('페이지 열기 실패: HTTP ' + response.status());
        } else {
          await checkDataScreen(p, issues);
          await prepare(p, mode);
          issues.push(...await p.evaluate(check));
          const overlay = await checkOverlay(p, () => reopen(p, page, mode));
          issues.push(...overlay.issues);
          notes.push(...overlay.notes);
        }
      } catch (error) {
        issues.push('화면 점검 실패: ' + error.message);
      } finally {
        for (const warning of collectErrors()) fontWarnings.add(warning);
        await p.close();
      }

      const uniqueIssues = [...new Set(issues)];
      total += uniqueIssues.length;
      console.log(`[${mode.name}] ${w0}px: ${uniqueIssues.length}건`);
      uniqueIssues.forEach((issue) => console.log('  ' + issue));
      notes.forEach((note) => console.log('  참고: ' + note));
    }
  }
  for (const warning of fontWarnings) console.warn('경고: 외부 글꼴 로드 실패 — ' + warning);
  return total ? 1 : 0;
}

// 화면을 연 뒤의 공통 준비. 겹침 점검이 상태를 되돌릴 때(reopen)도 같은 준비를 다시 한다
async function prepare(p, mode) {
  if (mode.css) await p.addStyleTag({ content: mode.css });
  // 미리보기 배율과 움직이는 요소를 고정해 실제 상자 크기를 잰다. 부드러운 스크롤도 끈다.
  await p.addStyleTag({ content: '[style*="zoom"] { zoom: 1 !important; }' });
  await p.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }' });
  await p.evaluate(() => document.fonts.ready);
  for (const t of await p.$$('[data-qa-expand][aria-expanded=false]')) await t.click();
  await p.waitForTimeout(200);
}

// 처음 주소로 다시 열고 준비한다(대화상자를 본 뒤, 닫히지 않는 메뉴가 있을 때)
async function reopen(p, url, mode) {
  await p.goto(url, { timeout: 15000 });
  if (await p.locator('body[data-qa-expect="ready"]').count()) {
    await p.locator('body[data-qa-ready]').waitFor({ state: 'attached', timeout: 3000 });
  }
  await prepare(p, mode);
}

if (require.main === module) {
  (async () => {
    const browser = await chromium.launch();
    try {
      process.exitCode = await run(browser);
    } finally {
      await browser.close();
    }
  })().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

function check() {
  const out = [];
  const label = (el) => {
    const t = (el.value || el.innerText || el.placeholder || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 20);
    const c = [...el.classList].find((k) => /^(btn|badge|input|select|search-field|choice|pagination|breadcrumb|panel|datatable)/.test(k));
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${c ? '.' + c : ''} "${t}"`;
  };
  const vis = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && getComputedStyle(el).visibility !== 'hidden' && !el.closest('.sr-only, [hidden]');
  const scroller = (el) => /(auto|scroll)/.test(getComputedStyle(el).overflowX) || /(auto|scroll)/.test(getComputedStyle(el).overflowY);
  const inScroller = (el) => { for (let a = el.parentElement; a; a = a.parentElement) if (scroller(a)) return a; return null; };
  const R = (el) => el.getBoundingClientRect();
  const all = [...document.querySelectorAll('body *')].filter((el) => !el.closest('script, svg *, option') && vis(el));

  // 1) 넘침: 글자를 가진 요소의 내용이 자기 폭보다 넓음 (스크롤 영역 자체는 제외)
  for (const el of all) {
    if (scroller(el) || el.matches('input, select, textarea, svg, table, tbody, thead, tfoot, tr')) continue;
    if (!el.innerText || !el.innerText.trim()) continue;
    const over = el.scrollWidth - el.clientWidth;
    if (el.clientWidth && over > 1) {
      const cs = getComputedStyle(el);
      if (cs.overflowX === 'hidden' && cs.textOverflow === 'ellipsis') {
        if (!el.title) out.push(`말줄임에 전체 값 없음(title): ${label(el)}`);
      } else out.push(`넘침 ${over}px (말줄임 없음): ${label(el)}`);
    }
  }
  // 1b) 값 잘림: 입력창·선택창의 값이나 안내 문구가 창보다 김
  const ctx = document.createElement('canvas').getContext('2d');
  for (const el of document.querySelectorAll('input:not([type=checkbox]):not([type=radio]), select')) {
    if (!vis(el)) continue;
    if (el.tagName === 'SELECT') {
      // 선택창은 브라우저가 가장 긴 항목에 맞춘 폭(width:auto)보다 좁으면 잘린 것
      const now = el.getBoundingClientRect().width, w0 = el.style.width;
      el.style.width = 'auto'; const need = el.getBoundingClientRect().width; el.style.width = w0;
      if (need > now + 0.5) out.push(`값 잘림 ${need.toFixed(0)}/${now.toFixed(0)}px: ${label(el)}`);
      continue;
    }
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    ctx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    let text = el.tagName === 'SELECT' ? [...el.options].reduce((a, o) => (o.text.length > a.length ? o.text : a), '') : el.value || el.placeholder;
    if (el.type === 'date') text = '2026. 10. 15.';
    const icon = el.tagName === 'SELECT' || el.type === 'date' ? 24 : 0; // 화살표·달력 아이콘 자리
    // 입력창의 clientWidth 는 브라우저에 따라 안쪽 여백을 이미 뺀 값이라, 바깥 폭에서 테두리·여백을 한 번씩만 뺀다
    const avail = el.getBoundingClientRect().width - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth)
      - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - icon;
    const need = ctx.measureText(text).width;
    if (need > avail + 0.5) out.push(`값 잘림 ${need.toFixed(0)}/${avail.toFixed(0)}px: ${label(el)} "${text}"`);
  }
  // 2) 넘침: 요소가 부모 박스 밖으로 나감. 부모가 스크롤 영역이면 그 방향은 정상
  // display: contents 인 부모는 상자가 없으므로, 상자가 있는 가장 가까운 조상과 비교한다
  const boxParent = (el) => { let a = el.parentElement; while (a && getComputedStyle(a).display === 'contents') a = a.parentElement; return a; };
  for (const el of all) {
    const style = getComputedStyle(el);
    if (style.display === 'contents') continue;
    const par = boxParent(el);
    if (!par || par === document.body || el.matches('td, th, tr, tbody, thead, tfoot, option')) continue;
    if (style.position === 'absolute' || style.position === 'fixed') continue;
    const r = R(el), pr = R(par);
    if (!r.width || !r.height) continue;
    const right = r.right - pr.right, bottom = r.bottom - pr.bottom, left = pr.left - r.left, top = pr.top - r.top;
    const parentStyle = getComputedStyle(par);
    const sx = /(auto|scroll)/.test(parentStyle.overflowX);
    const sy = /(auto|scroll)/.test(parentStyle.overflowY);
    // 인라인 글자 상자는 글꼴에 따라 줄 상자보다 크다. 잘리지 않는 경우는 세로 넘침으로 세지 않는다.
    const inlineInk = style.display === 'inline' && parentStyle.overflowY === 'visible';
    if ((!sx && (right > 1 || left > 1)) || (!sy && !inlineInk && (bottom > 1 || top > 1)))
      out.push(`영역 벗어남: ${label(el)} → 부모 ${label(par)} (오른쪽 ${right.toFixed(0)} 아래 ${bottom.toFixed(0)})`);
  }
  // 3) 줄바꿈: 한 줄이어야 하는 컴포넌트의 글자가 두 줄
  const oneLine = '.btn, .badge, label, th, td, h1, h2, nav a, #lnb a, #lnb button, ol li, header span, [role=group] *, .pagination-item, .breadcrumb-item';
  for (const el of document.querySelectorAll(oneLine)) {
    if (!vis(el)) continue;
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!n.textContent.trim() || n.parentElement.closest('option, select')) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      const rs = [...rg.getClientRects()].filter((x) => x.width > 0).sort((a, b) => a.top - b.top);
      let lines = rs.length ? 1 : 0;
      for (let i = 1; i < rs.length; i++) if (rs[i].top >= rs[i - 1].bottom - 1) lines++;
      if (lines > 1) { out.push(`줄바꿈 ${lines}줄: ${label(el)}`); break; }
    }
  }
  // 4) 높이: 고정 높이 박스보다 내용이 큼
  for (const el of all) {
    if (scroller(el) || el.matches('input, select, textarea, svg, img')) continue;
    if (el.scrollHeight - el.clientHeight > 1 && el.clientHeight) out.push(`높이 넘침 ${el.scrollHeight - el.clientHeight}px: ${label(el)}`);
  }
  // 4b) 높이: 한 줄로 늘어선 컨트롤(버튼·입력창)의 높이가 다름
  for (const row of document.querySelectorAll('.flex:not(.flex-col), .panel-header, .panel-footer, .pagination')) {
    if (!vis(row)) continue;
    const ctrls = [...row.children].filter((c) => vis(c) && c.matches('.btn, .input, .select, .search-field, .pagination-item, select'));
    const hs = [...new Set(ctrls.map((c) => Math.round(R(c).height)))];
    const tops = [...new Set(ctrls.map((c) => Math.round(R(c).top)))];
    if (hs.length > 1 && tops.length === 1) out.push(`같은 줄 컨트롤 높이 다름 ${hs.join('/')}px: ${label(row)}`);
  }
  // 4c) 높이: 표 본문 행 높이가 행마다 다름
  document.querySelectorAll('table').forEach((t, ti) => {
    const hset = [...new Set([...t.querySelectorAll('tbody tr')].filter(vis).map((tr) => Math.round(R(tr).height)))];
    if (hset.length > 1) out.push(`표 ${ti + 1} 행 높이 제각각: ${hset.join('/')}px`);
  });
  // 4d) 높이: 필터존 같은 줄 필드의 가운데 선이 어긋남
  for (const g of document.querySelectorAll('[data-qa-grid]')) {
    if (!vis(g)) continue;
    const rows = {};
    [...g.children].filter(vis).forEach((e) => { const t = Math.round(R(e).top); (rows[t] ||= []).push(e); });
    Object.values(rows).forEach((fs) => {
      const mids = [...new Set(fs.map((f) => { const c = f.querySelector('.input, .select, select, .btn, input') || f; const r = R(c); return Math.round(r.top + r.height / 2); }))];
      if (mids.length > 1) out.push(`필터존 같은 줄 필드 세로 위치 어긋남: ${fs.map(label).join(', ')}`);
    });
    // 5) 빈칸
    const cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
    const used = Object.values(rows).map((fs) => fs.reduce((s, e) => { const ge = getComputedStyle(e).gridColumnEnd; return s + (ge === '-1' ? cols : parseInt(ge.replace('span ', '')) || 1); }, 0));
    used.slice(0, -1).forEach((u, i) => { if (u < cols) out.push(`필터존 ${i + 1}번째 줄 빈칸 ${cols - u}`); });
  }
  // 6) 고정 열: 라이브러리 표식(.datatable.is-sticky .is-pinned)과 예전 표식([data-pin]) 모두
  for (const grid of [...document.querySelectorAll('table')].filter((t) => t.querySelector('tbody :is([data-pin], .is-pinned)'))) {
    const sc = inScroller(grid);
    if (!sc) continue;
    const pins = () => [...grid.querySelectorAll('tbody tr:first-child :is([data-pin], .is-pinned)')].map(R);
    const before = pins(); sc.scrollLeft = 400; const after = pins(); sc.scrollLeft = 0;
    if (sc.scrollWidth > sc.clientWidth) {
      before.forEach((r, i) => { if (Math.abs(r.left - after[i].left) > 1) out.push(`고정 열 ${i + 1} 이 스크롤에 밀림`); });
      for (let i = 1; i < after.length; i++) if (Math.abs(after[i].left - after[i - 1].right) > 0.5) out.push(`고정 열 ${i}·${i + 1} 사이 틈/겹침`);
    }
  }
  // 7) 페이지 자체 가로 넘침
  // Screen(.scr)이 최소 폭(1200)을 선언했고 창이 그보다 좁으면, 그 차이만큼의 가로 스크롤은 규칙대로의 동작이다
  const scr = document.querySelector('.scr');
  const minW = scr ? parseFloat(getComputedStyle(scr).minWidth) || 0 : 0;
  const allowed = Math.max(0, minW - innerWidth);
  const over = document.documentElement.scrollWidth - innerWidth;
  if (over > allowed + 1) out.push(`페이지 가로 넘침 ${over}px` + (allowed ? ` (최소 폭 때문에 허용 ${Math.round(allowed)}px)` : ''));
  return [...new Set(out)];
}

// 8) 겹침: 화면을 실제로 스크롤하고 메뉴·대화상자를 열어, 그 자리의 맨 위 요소(elementFromPoint)를 본다.
//    - 고정 요소(sticky·fixed): 처음 상태와 스크롤 영역마다 세로로 200px·끝까지 내린 상태에서, 그 요소가 보여야 할
//      자리(가운데와 네 모서리 안쪽)를 다른 요소가 덮으면 문제. 정상으로 보는 것은 셋뿐이다:
//      ① 바깥 스크롤 영역의 고정 요소가 덮음(표 머리글이 페이지를 내릴 때 Page Header 밑으로 들어감)
//      ② 같은 표 안의 고정 칸끼리(고정 열이 고정 머리글 밑으로 들어감) ③ 자기를 품은 고정 요소의 내용
//    - 메뉴(data-qa-open): 버튼이 가려지지 않았는지 보고 실제로 클릭해 연다. 열린 메뉴의 항목 가운데가 가려지거나
//      화면 밖이면 문제(2026-12 Header 드롭다운이 Page Header 에 가려진 결함). 다시 누르거나 Esc 로 닫히는지도 본다.
//    - 대화상자(data-qa-modal): 그 버튼으로 새로 열린 대화상자의 배경이 화면 전체(Header·Page Header·LNB 포함)를
//      덮어야 한다. Esc 나 닫기 버튼으로 닫히는지도 본다. 대화상자를 본 뒤에는 화면을 다시 열어 선택 등을 되돌린다.
//    열리고 닫히는 것은 OVERLAY_WAIT 안에서 기다린다. 닫히지 않으면 진단하고 화면을 다시 열어 다음 점검과 섞이지 않게 한다.
const OVERLAY_WAIT = 1500;

async function checkOverlay(p, restore) {
  const out = [];
  const notes = [];
  const install = () => p.evaluate(installOverlay);
  const fresh = async () => { await restore(); await install(); };
  await install();
  out.push(...await p.evaluate(() => window.__qaOverlay.layers('처음')));
  out.push(...await p.evaluate(() => window.__qaOverlay.scrolls()));

  const until = (fn, arg) => p.waitForFunction(fn, arg, { timeout: OVERLAY_WAIT }).then(() => true, () => false);
  // 사람 손에 닿는지: 화면 안으로 옮긴 뒤 가운데의 맨 위 요소가 버튼인지. 가렸으면 가린 요소 이름
  const blocker = async (t) => {
    await t.evaluate((e) => e.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    return t.evaluate((e) => window.__qaOverlay.blocker(e));
  };

  // 메뉴
  const menus = p.locator('[data-qa-open]');
  const menuTotal = await menus.count();
  const menuSkip = [];
  let menuRan = 0;
  for (let i = 0; i < menuTotal; i++) {
    const t = menus.nth(i);
    const nm = await t.evaluate((e) => window.__qaOverlay.name(e));
    if (!await t.evaluate((e) => window.__qaOverlay.vis(e))) { menuSkip.push(`${nm} 숨김`); continue; }
    if (await t.isDisabled()) { menuSkip.push(`${nm} 비활성`); continue; }
    if (!await t.evaluate((e) => !!document.getElementById(e.getAttribute('aria-controls') || ''))) {
      out.push(`겹침 점검 못 함: 메뉴 버튼에 aria-controls 대상 없음 ${nm}`);
      continue;
    }
    // 누르기 전부터 보이는 메뉴는 이 버튼이 연 것인지 알 수 없어 세지 않는다
    if (await t.evaluate((e) => window.__qaOverlay.popupOpen(e))) { menuSkip.push(`${nm} 처음부터 열림`); continue; }
    const saved = await p.evaluate(() => window.__qaOverlay.saveScroll());
    // 버튼·메뉴를 보이게 내린 스크롤은 어느 경로로 끝나든 되돌린다(화면을 다시 연 경로는 처음 위치로 돌아간다)
    const back = () => p.evaluate((s) => window.__qaOverlay.restoreScroll(s), saved);
    const block = await blocker(t);
    if (block) { out.push(`겹침: 메뉴 버튼 ${nm} 위에 ${block}`); await back(); continue; }
    const h = await t.elementHandle();
    await t.click({ timeout: OVERLAY_WAIT });
    if (!await until((e) => window.__qaOverlay.popupOpen(e), h)) {
      out.push(`메뉴가 열리지 않음(${OVERLAY_WAIT}ms): ${nm}`);
      await fresh();
      continue;
    }
    menuRan++;
    // 페이지를 내려서 볼 수 있는 메뉴는 화면 밖이 아니다. 메뉴까지 보이게 내린 뒤 잰다
    await t.evaluate((e) => window.__qaOverlay.popupOf(e).scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    out.push(...await t.evaluate((e) => window.__qaOverlay.menu(e)));
    // 닫기: 버튼을 다시 누르고, 안 닫히면 Esc. 그래도 열려 있으면 진단하고 화면을 다시 연다
    if (!await blocker(t)) await t.click({ timeout: OVERLAY_WAIT });
    if (!await until((e) => !window.__qaOverlay.popupOpen(e), h)) {
      await p.keyboard.press('Escape');
      if (!await until((e) => !window.__qaOverlay.popupOpen(e), h)) {
        out.push(`메뉴가 닫히지 않음(버튼·Esc): ${nm}`);
        await fresh();
        continue;
      }
    }
    await back();
  }

  // 대화상자
  const modals = p.locator('[data-qa-modal]');
  const modalTotal = await modals.count();
  const modalSkip = [];
  let modalRan = 0;
  for (let i = 0; i < modalTotal; i++) {
    const t = modals.nth(i);
    const nm = await t.evaluate((e) => window.__qaOverlay.name(e));
    if (!await t.evaluate((e) => window.__qaOverlay.vis(e))) { modalSkip.push(`${nm} 숨김`); continue; }
    const before = await t.getAttribute('data-qa-before');
    if (before && await t.isDisabled()) {
      const pre = p.locator(before).first();
      const preBlock = await pre.count() ? await blocker(pre) : '대상 없음';
      if (preBlock) { out.push(`겹침 점검 못 함: 먼저 누를 ${before} — ${preBlock}`); await fresh(); continue; }
      await pre.click({ timeout: OVERLAY_WAIT });
      await until((e) => !e.disabled, await t.elementHandle());
    }
    if (await t.isDisabled()) {
      out.push(`겹침 점검 못 함: 대화상자 버튼이 비활성 ${nm}`);
      await fresh();
      continue;
    }
    const block = await blocker(t);
    if (block) { out.push(`겹침: 대화상자 버튼 ${nm} 위에 ${block}`); await fresh(); continue; }
    modalRan++;
    await p.evaluate(() => window.__qaOverlay.markModals()); // 이미 열려 있던 대화상자는 결과로 치지 않는다
    await t.click({ timeout: OVERLAY_WAIT });
    if (!await until(() => !!window.__qaOverlay.newModal())) {
      out.push(`대화상자가 열리지 않음(${OVERLAY_WAIT}ms): ${nm}`);
    } else {
      out.push(...await p.evaluate(() => window.__qaOverlay.modal()));
      await p.keyboard.press('Escape');
      if (!await until(() => !window.__qaOverlay.newModal())) {
        await p.evaluate(() => window.__qaOverlay.newModal()?.querySelector('[data-close]')?.click());
        if (!await until(() => !window.__qaOverlay.newModal())) out.push(`대화상자가 닫히지 않음(Esc·닫기 버튼): ${nm}`);
      }
    }
    await fresh(); // 먼저 누른 선택과 대화상자 동작이 바꾼 상태를 되돌린다
  }

  if (menuTotal) notes.push(`겹침 점검 메뉴 ${menuRan}/${menuTotal}` + (menuSkip.length ? ` (건너뜀: ${menuSkip.join(', ')})` : ''));
  if (modalTotal) notes.push(`겹침 점검 대화상자 ${modalRan}/${modalTotal}` + (modalSkip.length ? ` (건너뜀: ${modalSkip.join(', ')})` : ''));
  return { issues: [...new Set(out)], notes };
}

function installOverlay() {
  const vis = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length)
    && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden]');
  const pos = (el) => getComputedStyle(el).position;
  const isLayer = (el) => pos(el) === 'sticky' || pos(el) === 'fixed';
  const scrolls = (el) => /(auto|scroll)/.test(getComputedStyle(el).overflowY + ' ' + getComputedStyle(el).overflowX);
  const scrollerOf = (el) => {
    for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) if (scrolls(a)) return a;
    return null;
  };
  // 고정 요소가 붙는 영역: fixed 는 화면(null), sticky 는 가장 가까운 스크롤 영역(없으면 페이지)
  const scopeOf = (el) => (pos(el) === 'fixed' ? null : scrollerOf(el) || document.scrollingElement);
  // b 가 a 보다 바깥 영역에 붙어 있는가
  const outer = (b, a) => {
    const sb = scopeOf(b), sa = scopeOf(a);
    if (sb === sa) return false;
    if (sb === null) return true;
    if (sa === null) return false;
    return sb.contains(sa);
  };
  // 같은 표 안의 교차 고정. 표의 쌓임 순서는 모서리 칸(위·아래 + 좌우) > 머리글·합계 행(위·아래) > 고정 열(좌우) > 본문이다.
  // b 가 a 보다 높은 단계이고, 같은 축으로 함께 고정됐다면 같은 행(위·아래 축)이나 같은 열(좌우 축)일 때만 설계상 겹침이다.
  // 정상: 머리글이 고정 열을, 모서리 칸이 같은 행의 머리글·같은 열의 고정 열을, 합계 행이 본문을 덮음.
  // 결함: 다른 행의 머리글끼리(방향이 더해져도), 본문·고정 열이 머리글을, 머리글과 합계 행이 서로, 다른 열의 고정 열끼리
  const pins = (el) => ['top', 'right', 'bottom', 'left'].filter((k) => getComputedStyle(el)[k] !== 'auto');
  const rank = (p) => (p.some((k) => k === 'top' || k === 'bottom') ? 2 : 0) + (p.some((k) => k === 'left' || k === 'right') ? 1 : 0);
  const crossPinned = (a, b) => {
    const t = a.closest('table');
    if (!t || t !== b.closest('table')) return false;
    const pa = pins(a), pb = pins(b);
    if (rank(pb) <= rank(pa)) return false;
    const ca = a.closest('th, td'), cb = b.closest('th, td');
    if (!ca || !cb) return false;
    const both = (ks) => ks.some((k) => pa.includes(k) && pb.includes(k));
    if (both(['top', 'bottom']) && ca.parentElement !== cb.parentElement) return false;
    if (both(['left', 'right']) && ca.cellIndex !== cb.cellIndex) return false;
    return true;
  };
  const layerOf = (el) => { for (let a = el; a && a !== document.body; a = a.parentElement) if (isLayer(a)) return a; return null; };
  // z-index 가 실제로 쓰이는 요소: position 이 있거나, flex·grid 의 항목
  const stacked = (el) => {
    if (getComputedStyle(el).zIndex === 'auto') return false;
    if (pos(el) !== 'static') return true;
    const d = el.parentElement && getComputedStyle(el.parentElement).display;
    return /flex|grid/.test(d || '');
  };
  const name = (el) => {
    if (!el) return '(없음)';
    const t = (el.getAttribute('aria-label') || el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 16);
    const c = [...el.classList].slice(0, 2).map((k) => '.' + k).join('');
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${c}${t ? ` "${t}"` : ''}`;
  };
  // 화면과 잘라내는 조상(overflow)으로 줄인 보이는 상자
  const visibleRect = (el) => {
    const r = el.getBoundingClientRect();
    let L = Math.max(r.left, 0), T = Math.max(r.top, 0), Rt = Math.min(r.right, innerWidth), B = Math.min(r.bottom, innerHeight);
    if (pos(el) !== 'fixed') {
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
          const ar = a.getBoundingClientRect();
          L = Math.max(L, ar.left); T = Math.max(T, ar.top); Rt = Math.min(Rt, ar.right); B = Math.min(B, ar.bottom);
        }
        if (pos(a) === 'fixed') break;
      }
    }
    return Rt - L > 6 && B - T > 6 ? { L, T, R: Rt, B } : null;
  };
  const points = (rc) => {
    const i = 3, cx = (rc.L + rc.R) / 2, cy = (rc.T + rc.B) / 2;
    return [[cx, cy], [rc.L + i, rc.T + i], [rc.R - i, rc.T + i], [rc.L + i, rc.B - i], [rc.R - i, rc.B - i]];
  };
  const allLayers = () => [...document.querySelectorAll('body *')].filter((el) => !el.closest('svg') && isLayer(el) && vis(el));

  function layers(state) {
    const out = [];
    for (const a of allLayers()) {
      const rc = visibleRect(a);
      if (!rc) continue;
      for (const [x, y] of points(rc)) {
        const hit = document.elementFromPoint(x, y);
        if (!hit || a.contains(hit)) continue;
        const b = layerOf(hit);
        if (b && (b.contains(a) || outer(b, a) || crossPinned(a, b))) continue;
        out.push(`겹침(${state}): 고정 요소 ${name(a)} 를 ${name(hit)} 가 덮음`);
        break;
      }
    }
    return out;
  }

  const scrollers = () => [document.scrollingElement, ...[...document.querySelectorAll('body *')]
    .filter((el) => vis(el) && scrolls(el) && el.scrollHeight > el.clientHeight + 1)];

  function scrollAll() {
    const out = [];
    for (const s of scrollers()) {
      const prev = s.scrollTop, max = s.scrollHeight - s.clientHeight;
      const label = s === document.scrollingElement ? '페이지' : name(s);
      for (const to of new Set([Math.min(prev + 200, max), max])) {
        // 부드러운 스크롤(scroll-behavior: smooth)이어도 바로 옮기고, 실제로 닿았는지 본다
        s.scrollTo({ top: to, behavior: 'instant' });
        if (Math.abs(s.scrollTop - to) > 1) { out.push(`겹침 점검 못 함: ${label} 를 ${Math.round(to)}px 로 내리지 못함(${Math.round(s.scrollTop)})`); continue; }
        if (s.scrollTop !== prev) out.push(...layers(`${label} 세로 스크롤`));
      }
      s.scrollTo({ top: prev, behavior: 'instant' });
    }
    return out;
  }
  // 메뉴를 보이게 옮길 수 있는 모든 영역(세로·가로, overflow hidden 포함)의 위치를 저장한다
  const saveScroll = () => {
    const all = [document.scrollingElement, ...[...document.querySelectorAll('body *')].filter((el) => {
      const cs = getComputedStyle(el);
      return (cs.overflowX !== 'visible' || cs.overflowY !== 'visible')
        && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1);
    })];
    window.__qaScroll = all.map((s) => [s, s.scrollTop, s.scrollLeft]);
    return 0;
  };
  const restoreScroll = () => { (window.__qaScroll || []).forEach(([s, t, l]) => s.scrollTo({ top: t, left: l, behavior: 'instant' })); };

  // 버튼 가운데의 맨 위 요소가 버튼이 아니면 그 요소 이름
  const blocker = (e) => {
    const r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return '화면 밖';
    const hit = document.elementFromPoint(x, y);
    return hit && e.contains(hit) ? '' : name(hit);
  };

  const popupOf = (t) => document.getElementById(t.getAttribute('aria-controls') || '');
  const popupOpen = (t) => { const m = popupOf(t); return !!m && vis(m); };

  function menu(t) {
    const m = popupOf(t);
    let items = [...m.querySelectorAll('[role=menuitem], [role=option], a, button, input')].filter(vis);
    if (!items.length) items = [m];
    const bad = [];
    for (const it of items) {
      const r = it.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { bad.push(`${name(it)} 화면 밖`); continue; }
      const hit = document.elementFromPoint(x, y);
      if (!it.contains(hit)) bad.push(`${name(it)} 위에 ${name(hit)}`);
    }
    return bad.length ? [`겹침: 메뉴 ${name(t)} 항목 ${bad.length}/${items.length}개 가려짐 — ${bad[0]}`] : [];
  }

  const openModals = () => [...document.querySelectorAll('dialog[open], [aria-modal="true"]')].filter(vis);
  const markModals = () => { openModals().forEach((d) => d.setAttribute('data-qa-was-open', '')); return 0; };
  const newModal = () => openModals().find((d) => !d.hasAttribute('data-qa-was-open')) || null;

  function modal() {
    const d = newModal();
    const host = layerOf(d) || d; // 배경(backdrop)이 있으면 그것, 없으면 대화상자
    const out = [];
    const r = d.getBoundingClientRect(), hit0 = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
    if (!d.contains(hit0)) out.push(`겹침: 대화상자 ${name(d)} 위에 ${name(hit0)}`);
    // 배경은 화면 전체를 덮어야 한다. 화면을 7×7 칸으로 나눈 각 칸 가운데와, z-index 가 쓰이는 요소(Header 처럼 낮은 띠,
    // 칸 사이의 작은 flex·grid 항목도 빠지지 않게)의 가운데를 본다. 덮지 못한 자리는 그 자리를 올린 요소로 알린다
    const pts = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) pts.push([innerWidth * (i + 0.5) / 7, innerHeight * (j + 0.5) / 7]);
    for (const el of document.querySelectorAll('body *')) {
      if (host.contains(el) || el.contains(host) || !stacked(el) || !vis(el)) continue;
      const rc = visibleRect(el);
      if (rc) pts.push(points(rc)[0]);
    }
    const seen = new Set();
    for (const [x, y] of pts) {
      const hit = document.elementFromPoint(x, y);
      if (!hit || host.contains(hit)) continue;
      let top = hit;
      for (let a = hit; a && a !== document.body; a = a.parentElement) if (stacked(a)) { top = a; break; }
      if (seen.has(top)) continue;
      seen.add(top);
      out.push(`겹침: 대화상자 배경이 ${name(top)} 를 덮지 못함`);
    }
    return out;
  }

  window.__qaOverlay = { vis, name, layers, scrolls: scrollAll, saveScroll, restoreScroll, blocker, popupOf, popupOpen, menu, markModals, newModal, modal };
}

module.exports = { prepare, reopen, checkOverlay, modes };
