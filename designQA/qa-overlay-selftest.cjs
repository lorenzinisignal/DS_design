// 겹침 점검(qa-layout.cjs 8)의 자가 점검. 작은 합성 화면마다 잡아야 할 것과 잡지 말아야 할 것을 확인한다.
// 사용: npm run qa:overlay   (Playwright 필요. 실패한 경우가 있으면 종료 코드 1)
// 경우는 PR #36 독립 검토·재검토의 재현(M1~M5, M1-R·M2-R, M1-R2·M2-R2)과 정상 겹침(표 고정 칸, 표와 바깥 고정 머리줄)이다.
// 화면은 data: 주소로 열어 저장소에 파일을 두지 않는다. 그래도 이 파일의 낱말이 유틸리티로 잡히지 않게
// docs/docs.css 에서 Tailwind 스캔 대상에서 뺐다.
const { chromium } = require('playwright');
const { prepare, reopen, checkOverlay, modes } = require('./qa-layout.cjs');

const page = (body, script = '') => `<!doctype html><html><head><meta charset="utf-8"><style>
  body { margin: 0; font: 14px sans-serif; } button { font: inherit; }
</style></head><body>${body}<script>${script}</script></body></html>`;
const long = '<div style="height:2000px"></div>';
const toggle = `document.querySelectorAll('[data-qa-open]').forEach((b) => b.addEventListener('click', () => {
  const m = document.getElementById(b.getAttribute('aria-controls')); m.hidden = !m.hidden; }));`;

const cases = [
  // ── 잡아야 하는 것 ──
  {
    name: 'M1 같은 화면의 fixed 끼리 가림',
    expect: /고정 요소 .*#a.* 를 .*#b/,
    html: page(`<button id="a" style="position:fixed;left:20px;top:20px;width:140px;height:50px">A</button>
      <button id="b" style="position:fixed;left:20px;top:20px;width:140px;height:50px;z-index:2">B</button>`),
  },
  {
    name: 'M1 같은 스크롤 영역의 sticky 끼리 가림',
    expect: /고정 요소 .*#a/,
    html: page(`<div id="sc" style="height:200px;overflow:auto">
      <div id="a" style="position:sticky;top:0;height:40px;background:#ddd;z-index:1">A</div>
      <div id="b" style="position:sticky;top:0;height:40px;background:#bbb;z-index:2">B</div>${long}</div>`),
  },
  {
    name: 'M2 닫히지 않는 메뉴',
    expect: /메뉴가 닫히지 않음/,
    html: page(`<button data-qa-open aria-controls="m">메뉴</button><div id="m" hidden><button>항목</button></div>`,
      `document.querySelector('[data-qa-open]').onclick = () => { document.getElementById('m').hidden = false; };`),
  },
  {
    name: 'M2 먼저 연 대화상자가 남아도 둘째 버튼은 따로 본다',
    expect: [/대화상자가 닫히지 않음.*"첫째"/, /대화상자가 열리지 않음.*"둘째"/],
    html: page(`<button id="m1" data-qa-modal>첫째</button><button id="m2" data-qa-modal>둘째</button>
      <div id="bd" hidden style="position:fixed;inset:0;z-index:100;background:#0006"><div role="dialog" aria-modal="true" style="margin:100px;background:#fff;height:100px">대화상자</div></div>`,
      `document.getElementById('m1').onclick = () => { document.getElementById('bd').hidden = false; };`),
  },
  {
    name: 'M3 가려진 메뉴 버튼',
    expect: /메뉴 버튼 .* 위에 div#cover/,
    html: page(`<div style="position:relative"><button data-qa-open aria-controls="m" style="width:80px;height:30px">메뉴</button>
      <div id="cover" style="position:absolute;left:0;top:0;width:80px;height:30px"></div></div>
      <div id="m" hidden style="position:absolute;top:40px;left:200px;z-index:5;background:#fff"><button>항목</button></div>`, toggle),
  },
  {
    name: 'M2-R 가려진 메뉴 버튼을 본 뒤에도 스크롤을 되돌림',
    expect: /메뉴 버튼 .* 위에 div#cover/,
    after: 'scrollY === 0',
    html: page(`<div style="height:1000px"></div><div style="position:relative"><button data-qa-open aria-controls="m" style="width:80px;height:30px">메뉴</button>
      <div id="cover" style="position:absolute;left:0;top:0;width:80px;height:30px"></div></div>
      <div id="m" hidden><button>항목</button></div><div style="height:1000px"></div>`, toggle),
  },
  {
    name: 'M1-R 같은 표 안 같은 방향 고정 머리글끼리 가림',
    expect: /고정 요소 th#a .*를 th#b/,
    html: page(`<div style="height:200px;width:300px;overflow:auto"><table style="border-collapse:separate;border-spacing:0;width:280px">
      <thead><tr><th id="a" style="position:sticky;top:0;height:40px;background:#ddd;z-index:1">A</th></tr>
      <tr><th id="b" style="position:sticky;top:0;height:40px;background:#bbb;z-index:2">B</th></tr></thead>
      <tbody>${'<tr><td>값</td></tr>'.repeat(40)}</tbody></table></div>`),
  },
  {
    name: 'M1-R2 다른 행의 머리글이 방향을 더해 같은 축 머리글을 가림',
    expect: /고정 요소 th#a .*를 button "B"/,
    html: page(`<div style="height:200px;width:300px;overflow:auto"><table style="width:300px;border-spacing:0"><thead>
      <tr><th id="a" style="position:sticky;top:0;height:40px;z-index:1;background:#ddd"><button>A</button></th></tr>
      <tr><th id="b" style="position:sticky;top:0;left:0;height:40px;z-index:2;background:#bbb"><button>B</button></th></tr></thead>
      <tbody>${'<tr><td style="height:30px">X</td></tr>'.repeat(40)}</tbody></table></div>`),
  },
  {
    name: 'M1-R2 고정 열 본문 칸이 머리글 위로(쌓임 역전)',
    expect: /고정 요소 th#h .*를 td/,
    html: page(`<div style="height:200px;width:300px;overflow:auto"><table style="width:300px;border-spacing:0">
      <thead><tr><th id="h" style="position:sticky;top:0;height:40px;z-index:1;background:#ddd">H</th></tr></thead>
      <tbody>${'<tr><td style="position:sticky;left:0;height:30px;z-index:5;background:#fee">X</td></tr>'.repeat(40)}</tbody></table></div>`),
  },
  {
    name: 'M1-R2 작은 영역에서 머리글과 합계 행이 서로 가림',
    expect: /고정 요소 (th#h|td#f) .*를 (td#f|th#h)/,
    html: page(`<div style="height:60px;width:300px;overflow:auto"><table style="width:300px;border-spacing:0">
      <thead><tr><th id="h" style="position:sticky;top:0;height:40px;z-index:1;background:#ddd">H</th></tr></thead>
      <tbody>${'<tr><td style="height:30px">X</td></tr>'.repeat(10)}</tbody>
      <tfoot><tr><td id="f" style="position:sticky;bottom:0;height:40px;z-index:2;background:#eed">합계</td></tr></tfoot></table></div>`),
  },
  {
    name: 'M2-R2 가로 전용 영역의 메뉴를 열고 닫은 뒤 가로 위치를 되돌림',
    expect: null,
    after: 'sc.scrollLeft === 0 && sc.scrollTop === 0',
    html: page(`<div id="sc" style="width:300px;height:100px;overflow-x:auto;overflow-y:hidden"><div style="position:relative;width:1000px;height:80px">
      <button data-qa-open aria-controls="m" style="position:absolute;left:800px;top:0;width:80px;height:30px">메뉴</button>
      <div id="m" hidden style="position:absolute;left:800px;top:30px"><button>항목</button></div></div></div>`, toggle),
  },
  {
    name: 'M2-R2 가로 전용 영역의 가려진 버튼 뒤에도 가로 위치를 되돌림',
    expect: /메뉴 버튼 .* 위에 div#cover/,
    after: 'sc.scrollLeft === 0 && sc.scrollTop === 0',
    html: page(`<div id="sc" style="width:300px;height:100px;overflow-x:auto;overflow-y:hidden"><div style="position:relative;width:1000px;height:80px">
      <button data-qa-open aria-controls="m" style="position:absolute;left:800px;top:0;width:80px;height:30px">메뉴</button>
      <div id="cover" style="position:absolute;left:800px;top:0;width:80px;height:30px"></div>
      <div id="m" hidden style="position:absolute;left:800px;top:30px"><button>항목</button></div></div></div>`, toggle),
  },
  {
    name: 'M3 부드러운 스크롤 영역에서 sticky 를 덮는 내용',
    expect: /고정 요소 .*#hd/,
    html: page(`<div style="height:200px;overflow:auto;scroll-behavior:smooth">
      <div id="hd" style="position:sticky;top:0;height:40px;background:#ddd">머리</div>
      <div style="height:80px"></div><div id="over" style="position:relative;z-index:5;height:120px;background:#f88">내용</div>${long}</div>`),
  },
  {
    name: 'M5 대화상자 배경 위의 static flex 항목',
    expect: /배경이 .*#flexbtn.* 를 덮지 못함/,
    html: page(`<div style="display:flex;padding:3px"><button id="flexbtn" style="z-index:300;width:36px;height:20px;padding:0">x</button></div>
      <button id="open" data-qa-modal>열기</button>
      <div id="bd" hidden style="position:fixed;inset:0;z-index:100;background:#0006"><div role="dialog" aria-modal="true" style="margin:100px;background:#fff;height:100px">대화상자</div></div>`,
      `const bd = document.getElementById('bd');
       document.getElementById('open').onclick = () => { bd.hidden = false; };
       addEventListener('keydown', (e) => { if (e.key === 'Escape') bd.hidden = true; });`),
  },
  {
    name: '가려진 메뉴 항목(같은 z 의 뒤 요소)',
    expect: /메뉴 .* 항목 1\/1개 가려짐/,
    html: page(`<div style="position:relative;z-index:10"><button data-qa-open aria-controls="m">메뉴</button>
      <div id="m" hidden style="position:absolute;top:24px;left:0;background:#fff"><button>항목</button></div></div>
      <div style="position:relative;z-index:10;height:100px;background:#eee">뒤에 오는 같은 층</div>`, toggle),
  },
  // ── 잡지 말아야 하는 것 ──
  {
    name: 'M3 늦게 열리는 메뉴(250ms)',
    expect: null,
    html: page(`<button data-qa-open aria-controls="m">메뉴</button><div id="m" hidden><button>항목</button></div>`,
      `const m = document.getElementById('m');
       document.querySelector('[data-qa-open]').onclick = () => { if (m.hidden) setTimeout(() => { m.hidden = false; }, 250); else m.hidden = true; };`),
  },
  {
    name: '정상: 표 고정 머리글·고정 열·모서리 칸(같은 표의 교차 고정, 가로로도 스크롤한 상태)',
    expect: null,
    // 가로로 150 옮긴 상태에서 모서리 칸이 같은 행 머리글 H2 를 실제로 덮었는지
    after: 'document.elementFromPoint(25, 10).id === "corner"',
    html: page(`<div id="sc" style="height:200px;width:300px;overflow:auto"><table style="border-collapse:separate;border-spacing:0;table-layout:fixed;width:800px">
      <thead><tr><th id="corner" style="position:sticky;top:0;left:0;width:100px;background:#ddd;z-index:3">모서리</th><th style="position:sticky;top:0;width:100px;background:#ddd;z-index:2">H2</th><th>H3</th></tr></thead>
      <tbody>${'<tr><td style="position:sticky;left:0;background:#fff;z-index:1">고정</td><td>값</td><td>값</td></tr>'.repeat(40)}</tbody></table></div>`,
      'sc.scrollLeft = 150;'),
  },
  {
    name: '정상: 표 머리글이 페이지 고정 머리줄 밑으로',
    expect: null,
    html: page(`<div id="pagehd" style="position:sticky;top:0;height:50px;background:#ccd;z-index:10">페이지 머리줄</div>
      <div style="height:100px"></div><div style="height:300px;overflow:auto"><table><thead><tr><th style="position:sticky;top:0;background:#eee">H</th></tr></thead>
      <tbody>${'<tr><td>값</td></tr>'.repeat(40)}</tbody></table></div>${long}`),
  },
  {
    name: '정상: 아래쪽 메뉴를 열고 닫은 뒤 스크롤을 되돌림',
    expect: null,
    after: 'scrollY === 0',
    html: page(`<div style="height:1000px"></div><div style="position:relative;z-index:20"><button data-qa-open aria-controls="m">메뉴</button>
      <div id="m" hidden style="position:absolute;top:24px;left:0;background:#fff"><button>항목</button></div></div><div style="height:1000px"></div>`, toggle),
  },
  {
    name: '정상: 메뉴 열고 닫기, 대화상자 Esc 로 닫힘',
    expect: null,
    html: page(`<div style="position:relative;z-index:20"><button data-qa-open aria-controls="m">메뉴</button>
      <div id="m" hidden style="position:absolute;top:24px;left:0;background:#fff"><button>항목</button></div></div>
      <button id="open" data-qa-modal>열기</button>
      <div id="bd" hidden style="position:fixed;inset:0;z-index:100;background:#0006"><div role="dialog" aria-modal="true" style="margin:100px;background:#fff;height:100px">대화상자</div></div>`,
      `${toggle} const bd = document.getElementById('bd');
       document.getElementById('open').onclick = () => { bd.hidden = false; };
       addEventListener('keydown', (e) => { if (e.key === 'Escape') bd.hidden = true; });`),
  },
];

(async () => {
  const browser = await chromium.launch();
  let failed = 0;
  try {
    for (const c of cases) {
      const p = await browser.newPage({ viewport: { width: 800, height: 600 } });
      const url = 'data:text/html;charset=utf-8,' + encodeURIComponent(c.html);
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.goto(url);
      await prepare(p, modes[0]);
      const { issues } = await checkOverlay(p, () => reopen(p, url, modes[0]));
      // 점검이 끝난 뒤의 화면 상태(스크롤 복원 등)
      if (c.after && !await p.evaluate(c.after)) errors.push(`점검 뒤 상태가 다름: ${c.after} (scrollY ${await p.evaluate('scrollY')})`);
      await p.close();
      const wants = c.expect === null ? [] : [].concat(c.expect);
      const ok = !errors.length && (wants.length
        ? wants.every((re) => issues.some((i) => re.test(i)))
        : issues.length === 0);
      if (!ok) failed++;
      console.log(`${ok ? '통과' : '실패'}  ${c.name}`);
      if (!ok || process.argv.includes('-v')) [...errors.map((e) => '오류: ' + e), ...issues].forEach((i) => console.log('      ' + i));
    }
  } finally {
    await browser.close();
  }
  console.log(failed ? `실패 ${failed}/${cases.length}` : `모두 통과 ${cases.length}건`);
  process.exitCode = failed ? 1 : 0;
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
