// 화면 레이아웃 QA: 여러 화면 폭에서 줄바꿈·값 잘림·영역 이탈·고정 열 어긋남·필터 빈칸을 찾는다.
// 사용: node scripts/qa-layout.cjs [html 경로] [폭,폭,...]   (기본: docs/dense.html, 1024~1920)
// Playwright 가 필요하다 (저장소 의존성에는 넣지 않음). 문제가 있으면 종료 코드 1.
const { chromium } = require('playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const page = pathToFileURL(resolve(process.argv[2] || 'docs/dense.html')).href;
const widths = (process.argv[3] || '1024,1152,1280,1366,1440,1600,1920').split(',').map(Number);
let total = 0;
(async () => {
  const b = await chromium.launch();
  for (const w of widths) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, locale: 'ko-KR' });
    await p.goto(page);
    await p.evaluate(() => document.fonts.ready);
    await p.click('#detail-toggle');
    const issues = await p.evaluate(() => {
      const out = [];
      const name = (el) => (el.id ? '#' + el.id : el.tagName.toLowerCase()) + ' "' + (el.value || el.innerText || el.placeholder || el.getAttribute('aria-label') || '').trim().slice(0, 24).replace(/\n/g, ' ') + '"';
      const vis = (el) => el.offsetParent !== null || el.tagName === 'BODY';
      // 1) 텍스트 노드 하나가 두 줄 이상으로 줄바꿈
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) {
        const el = n.parentElement;
        if (!n.textContent.trim() || !vis(el) || el.closest('script, option, select')) continue;
        const r = document.createRange(); r.selectNodeContents(n);
        const rects = [...r.getClientRects()].filter(x => x.width > 0).sort((a, b) => a.top - b.top);
        let lines = rects.length ? 1 : 0;
        for (let i = 1; i < rects.length; i++) if (rects[i].top >= rects[i - 1].bottom - 1) lines++;
        if (lines > 1) out.push(`줄바꿈 ${lines}줄: ${name(el)}`);
      }
      // 1b) 가로로 나란해야 하는 형제가 다음 줄로 밀림 (flex-wrap 아닌 곳)
      for (const el of document.querySelectorAll('.flex:not(.flex-col):not(.flex-wrap)')) {
        if (!vis(el)) continue;
        const kids = [...el.children].filter(vis).map(k => k.getBoundingClientRect()).filter(r => r.width);
        if (kids.some(k => k.top >= kids[0].bottom - 1)) out.push(`줄 밀림: ${name(el)}`);
      }
      // 1c) 잘린 요소 (truncate, overflow hidden)
      for (const el of document.querySelectorAll('*')) {
        if (!vis(el) || el.matches('input, select, textarea, svg, svg *, html, body, main, aside, section, [class*=overflow-auto], [class*=overflow-auto] > table')) continue;
        if (el.closest('.sr-only')) continue;
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible' && !el.title)
          out.push(`잘림(전체 값 확인 불가): ${name(el)} ${el.scrollWidth - el.clientWidth}px`);
      }
      // 2) 입력값·placeholder가 입력창보다 김 (값이 잘림)
      const c = document.createElement('canvas').getContext('2d');
      for (const el of document.querySelectorAll('input:not([type=checkbox]), select')) {
        if (!vis(el)) continue;
        const cs = getComputedStyle(el); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        let text = el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : (el.value || el.placeholder);
        if (el.type === 'date') text = '2026. 10. 15.';
        const extra = el.tagName === 'SELECT' || el.type === 'date' ? 24 : 0; // 화살표·달력 아이콘
        const avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - extra;
        const need = c.measureText(text).width;
        if (need > avail + 0.5) out.push(`값 잘림: ${name(el)} 필요 ${need.toFixed(0)}px / 가능 ${avail.toFixed(0)}px`);
      }
      // 3) 자식이 부모 박스 밖으로 넘침 (스크롤 영역 제외)
      for (const el of document.querySelectorAll('header *, #filter *, section > div:first-child *, section > div:last-child *, #lnb *')) {
        if (!vis(el)) continue;
        const pr = el.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect();
        if (r.width === 0) continue;
        if (r.right > pr.right + 1 || r.left < pr.left - 1 || r.bottom > pr.bottom + 1)
          out.push(`영역 벗어남: ${name(el)} (부모 ${name(el.parentElement)}) 오른쪽 ${(r.right - pr.right).toFixed(0)}px 아래 ${(r.bottom - pr.bottom).toFixed(0)}px`);
      }
      // 4) 문서 전체 가로 스크롤
      if (document.documentElement.scrollWidth > innerWidth) out.push(`페이지 가로 넘침 ${document.documentElement.scrollWidth - innerWidth}px`);
      // 5) 고정 열: 가로 스크롤 뒤에도 같은 자리, 서로 겹치지 않음
      const sc = document.querySelector('#grid').parentElement;
      const pins = () => [...document.querySelectorAll('#rows tr:first-child [data-pin]')].map(td => td.getBoundingClientRect());
      const before = pins(); sc.scrollLeft = 400; const after = pins(); sc.scrollLeft = 0;
      if (sc.scrollWidth > sc.clientWidth) {
        before.forEach((r, i) => { if (Math.abs(r.left - after[i].left) > 1) out.push(`고정 열 ${i + 1} 이 스크롤에 밀림`); });
        for (let i = 1; i < after.length; i++) if (Math.abs(after[i].left - after[i - 1].right) > 0.5) out.push(`고정 열 ${i} 과 ${i + 1} 사이 틈/겹침 ${(after[i].left - after[i - 1].right).toFixed(1)}px`);
      }
      const thPins = [...document.querySelectorAll('thead [data-pin]')].map(th => th.getBoundingClientRect().left);
      before.forEach((r, i) => { if (Math.abs(r.left - thPins[i]) > 1) out.push(`고정 열 ${i + 1} 머리와 본문 어긋남`); });
      // 6) 필터존: 마지막 줄이 아닌데 칸이 비는 줄
      const g = document.querySelector('#filter > div');
      const cols = getComputedStyle(g).gridTemplateColumns.split(' ').length, rows = {};
      [...g.children].filter(vis).forEach(e => { const t = Math.round(e.getBoundingClientRect().top); rows[t] = (rows[t] || 0) + (parseInt(getComputedStyle(e).gridColumnEnd.replace('span ', '')) || 1); });
      Object.values(rows).slice(0, -1).forEach((u, i) => { if (u < cols) out.push(`필터존 ${i + 1}번째 줄 빈칸 ${cols - u}`); });
      return [...new Set(out)];
    });
    total += issues.length;
    console.log(`${w}px: ${issues.length}건`); issues.forEach(i => console.log('  ' + i));
    await p.close();
  }
  await b.close();
  process.exit(total ? 1 : 0);
})();
