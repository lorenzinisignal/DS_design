// Figma variable2json 원본 + extensions.json → Tailwind v4 테마, 토큰 목록, 명암비 리포트
// 실행: npm run tokens
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const write = (p, s) => { mkdirSync(dirname(resolve(root, p)), { recursive: true }); writeFileSync(resolve(root, p), s); };

const source = read('tokens/2026_ds.json');
const ext = read('tokens/extensions.json');

// ───────── 규칙 ─────────
// 라이브러리에 넣지 않는 작업용 변수
const EXCLUDE = new Set(['SOK_Heading', 'margin', 'section', 'Guide-Section', 'Guide-Margin', 'color/guide', 'color/text/text', 'colors/alpha']);
// 원본 이름 오류 보정 (값은 그대로)
const NAME_FIXES = { 'colors/orange/010': 'colors/orange/100' };
// semantic 색상 분류 → Tailwind 네임스페이스와 클래스 접두어
const NS = {
  bg: ['--background-color-', 'bg-'],
  component: ['--background-color-', 'bg-'],
  text: ['--text-color-', 'text-'],
  line: ['--border-color-line-', 'border-line-'],
  border: ['--border-color-', 'border-'],
  icon: ['--color-icon-', 'text-icon-'],
  shape: ['--color-', 'bg-'],
};
// 이름 정리 뒤 적용하는 개별 치환 (중복 단어, 쉼표 이름)
const RENAMES = [
  [/^button-ghost-ghostbtn-/, 'button-ghost-'],
  [/^box-box-/, 'box-'],
  [/^box-ghost-ghost-box-/, 'box-ghost-'],
  [/^tooltip-bg$/, 'tooltip'],
  [/^box-enabled-disabled-selected$/, 'box-enabled'],
  [/^box-hover-selected-hover$/, 'box-hover'],
  [/^button-on-danger-disabled$/, 'button-danger-disabled'],
];
const WEIGHTS = { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 };

// ───────── 도구 ─────────
const rem = (px) => (px === 0 ? '0' : `${+(px / 16).toFixed(4)}rem`);
const kebab = (s) => s.toLowerCase().replace(/[,\s_/]+/g, '-').replace(/-+/g, '-');
const cleanSemantic = (rest) => {
  let s = kebab(rest).replace(/(^|-)gray-\d-/, '$1').replace(/(^|-)\d-/, '$1');
  for (const [re, to] of RENAMES) s = s.replace(re, to);
  return s;
};
const rgb = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1);
};
const lum = (hex) => {
  const [r, g, b] = rgb(hex).map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return +((x + 0.05) / (y + 0.05)).toFixed(2);
};

// ───────── 원본 읽기 (light 모드만) ─────────
const coll = (name, mode) => {
  const c = source.collections.find((c) => c.name === name);
  return (mode ? c.modes.find((m) => m.name === mode) : c.modes[0]).variables;
};
const prims = coll('primitives(atomic)', 'light');
const sem = coll('tokens(color)', 'light');
const spc = coll('tokens(spacing)');
const typo = coll('Typography');
const fx = coll('Effects');
const grids = coll('Grids');

const primValue = Object.fromEntries(prims.map((v) => [v.name, v.value]));
const semByName = Object.fromEntries(sem.map((v) => [v.name, v]));
// alias를 끝까지 따라가 primitive 이름과 값을 돌려준다 (tokens → tokens → primitives)
const resolveAlias = (v) => {
  let cur = v, hops = 0;
  while (cur.isAlias) {
    const t = cur.value;
    if (t.collection === 'primitives(atomic)') {
      if (!(t.name in primValue)) throw new Error(`깨진 alias: ${v.name} → ${t.name}`);
      return { prim: t.name, value: primValue[t.name], via: hops ? cur.name : null };
    }
    cur = semByName[t.name];
    if (!cur || ++hops > 10) throw new Error(`깨진 alias: ${v.name}`);
  }
  return { prim: null, value: cur.value, via: null };
};

const theme = [];      // @theme 줄
const rootVars = [];   // :root 줄 (--ds-*)
const rows = [];       // 토큰 목록 (시트·문서용)
const cssOf = {};      // 원본 이름 → CSS 변수
const seen = new Map();
const claim = (css, name) => {
  if (seen.has(css)) throw new Error(`이름 충돌: ${css} ← ${seen.get(css)} / ${name}`);
  seen.set(css, name);
};
const row = (r) => rows.push({ status: '기존', layer: '', group: '', name: '', value: '', ref: '', css: '', cls: '', proposed: '', ratio: '', note: '', ...r });

// ───────── 1. primitive 색상 ─────────
theme.push('  /* 기본 팔레트를 지우고 토큰 팔레트만 쓴다 */', '  --color-*: initial;');
const primCss = (name) => {
  const fixed = NAME_FIXES[name] ?? name;
  const p = fixed.split('/');
  if (p[1] === 'overlay') return `--color-overlay-${p[2].replace('gray-900-', '')}`;
  if (p.length === 2) return `--color-${p[1]}`;
  return `--color-${p[1]}-${parseInt(p[2], 10)}`;
};
for (const v of prims) {
  const base = { layer: 'primitive', name: v.name, value: String(v.value) };
  if (EXCLUDE.has(v.name)) { row({ ...base, status: '제외', group: '작업용', note: v.name === 'colors/alpha' ? 'Tailwind 내장 transparent 사용' : '테스트·가이드용 변수' }); continue; }
  if (v.type === 'color') {
    const css = primCss(v.name); claim(css, v.name); cssOf[v.name] = css;
    theme.push(`  ${css}: ${v.value};`);
    row({ ...base, group: v.name.split('/')[1], css, cls: `bg-${css.slice(8)}`, note: NAME_FIXES[v.name] ? `이름 오타 추정: ${NAME_FIXES[v.name]}로 변환` : '' });
  } else if (v.name.startsWith('spacing/')) {
    row({ ...base, group: 'spacing', value: `${v.value}px`, css: `calc(var(--spacing) * ${v.value / 4})`, cls: `p-${v.value / 4}`, note: 'Tailwind 기본 간격 규칙 사용 (1단위 = 4px)' });
  } else if (v.name.startsWith('radius/')) {
    row({ ...base, group: 'radius', value: `${v.value}px`, note: 'semantic radius 토큰으로 사용' });
  }
}

// ───────── 2. semantic 색상·반경·간격 ─────────
const semLines = { color: [], radius: [] };
for (const v of sem) {
  const base = { layer: 'semantic', name: v.name };
  if (EXCLUDE.has(v.name)) { row({ ...base, status: '제외', group: '작업용', value: v.isAlias ? '' : v.value, ref: v.isAlias ? v.value.name : '', note: '테스트·가이드용 변수' }); continue; }
  const r = resolveAlias(v);
  if (v.type === 'color') {
    const [, cat, ...restParts] = v.name.split('/');
    const [ns, pre] = NS[cat];
    const key = cat === 'shape' ? 'brand' : cleanSemantic(restParts.join('/'));
    const css = ns + key; claim(css, v.name); cssOf[v.name] = css;
    semLines.color.push(`  ${css}: var(${cssOf[r.prim]});`);
    row({ ...base, layer: cat === 'component' ? 'component' : 'semantic', group: cat, value: r.value, ref: r.via ? `${r.via} → ${r.prim}` : r.prim, css, cls: pre + key });
  } else if (v.name.startsWith('radius/')) {
    const css = `--radius-${v.name.split('/')[1]}`; claim(css, v.name);
    semLines.radius.push(`  ${css}: ${rem(r.value)};`);
    row({ ...base, group: 'radius', value: `${r.value}px`, ref: r.prim, css, cls: `rounded-${v.name.split('/')[1]}` });
  } else if (v.name.startsWith('spacing/')) {
    const css = `--ds-space-${v.name.split('/')[1]}`; claim(css, v.name);
    rootVars.push(`  ${css}: ${rem(r.value)};`);
    row({ ...base, group: 'spacing', value: `${r.value}px`, ref: r.prim, css, cls: `p-${r.value / 4}`, note: 'Tailwind --spacing-* 에는 등록하지 않음 (max-w-* 등과 이름 충돌 방지)' });
  }
}

// ───────── 3. 컴포넌트 간격 ─────────
for (const v of spc) {
  const r = resolveAlias(v);
  const [, , kind, size] = v.name.split('/');
  const css = `--ds-control-${kind}-${size}`; claim(css, v.name);
  rootVars.push(`  ${css}: ${rem(r.value)};`);
  row({ layer: 'component', group: 'spacing', name: v.name, value: `${r.value}px`, ref: r.prim, css, cls: `${kind === 'gap' ? 'gap' : kind}-${r.value / 4}`, note: 'btn, input 컴포넌트 클래스가 사용' });
}

// ───────── 4. 타이포그래피 ─────────
const typoLines = ['  /* 기본 글자 크기 단계를 지우고 토큰 스타일만 쓴다 */', '  --text-*: initial;'];
for (const v of typo) {
  const t = v.value;
  const key = v.name.replace('/', '-').replace(/-\d+-\d+$/, '');
  const css = `--text-${key}`; claim(css, v.name);
  const lh = t.lineHeightUnit === 'PIXELS' ? +(t.lineHeight / t.fontSize).toFixed(4) : +(t.lineHeight / 100).toFixed(4);
  const weight = WEIGHTS[t.fontWeight];
  if (!weight) throw new Error(`모르는 굵기: ${t.fontWeight}`);
  typoLines.push(`  ${css}: ${rem(t.fontSize)};`, `  ${css}--line-height: ${lh};`, `  ${css}--font-weight: ${weight};`);
  if (t.letterSpacing) typoLines.push(`  ${css}--letter-spacing: ${+(t.letterSpacing / t.fontSize).toFixed(4)}em;`);
  const display = t.fontFamily !== 'Pretendard GOV';
  row({ layer: 'typography', group: v.name.split('/')[0], name: v.name, value: `${t.fontSize}px / ${lh} / ${weight} / ${t.fontFamily}`, css, cls: `text-${key}${display ? ' font-display' : ''}`, note: display ? 'font-display 클래스와 함께 사용' : '' });
}

// ───────── 5. 그림자 ─────────
const fxLines = ['  --shadow-*: initial;'];
for (const v of fx) {
  const key = v.name.replace('Shadow-', '').replace(/^s$/, 'sm');
  const css = `--shadow-${key}`; claim(css, v.name);
  const val = v.value.effects.map((e) => `${e.offset.x}px ${e.offset.y}px ${e.radius}px ${e.spread}px rgb(${e.color.r} ${e.color.g} ${e.color.b} / ${e.color.a})`).join(', ');
  fxLines.push(`  ${css}: ${val};`);
  row({ layer: 'effect', group: 'shadow', name: v.name, value: val, css, cls: `shadow-${key}`, note: key === 'sm' ? '이름 s → sm' : '' });
}

// ───────── 6. 그리드 ─────────
const [fluid, fixed, table] = grids.map((g) => g.value.layoutGrids[0]);
const gridVars = {
  '--ds-grid-columns': fluid.count,
  '--ds-grid-fluid-gutter': rem(fluid.gutterSize),
  '--ds-grid-fluid-margin': rem(fluid.offset),
  '--ds-grid-fixed-gutter': rem(fixed.gutterSize),
  '--ds-grid-fixed-column': rem(fixed.sectionSize),
  '--ds-datatable-gutter': rem(table.gutterSize),
  '--ds-datatable-margin': rem(table.offset),
};
for (const [k, val] of Object.entries(gridVars)) rootVars.push(`  ${k}: ${val};`);
grids.forEach((g, i) => {
  const l = g.value.layoutGrids[0];
  row({ layer: 'grid', group: 'grid', name: g.name, value: `${l.count}컬럼, gutter ${l.gutterSize}px${l.offset ? `, 여백 ${l.offset}px` : ''}${l.sectionSize ? `, 컬럼 폭 ${l.sectionSize}px` : ''}`, css: ['--ds-grid-fluid-*', '--ds-grid-fixed-*', '--ds-datatable-*'][i], cls: ['ds-container-fluid + ds-grid', 'ds-container-fixed + ds-grid', 'datatable'][i] });
});

// ───────── 7. 신규 토큰 (extensions.json) ─────────
const newColor = [], newTheme = [];
for (const n of ext.new) {
  const base = { status: '신규', name: n.name, note: n.basis, gap: n.gap };
  if (n.ref) {
    if (!(n.ref in primValue)) throw new Error(`신규 토큰의 참조가 없음: ${n.name} → ${n.ref}`);
    const [, cat, ...restParts] = n.name.split('/');
    let css = n.css, cls = n.class;
    if (!css) { const [ns, pre] = NS[cat]; const key = cleanSemantic(restParts.join('/')); css = ns + key; cls = pre + key; }
    claim(css, n.name); cssOf[n.name] = css;
    newColor.push(`  ${css}: var(${cssOf[n.ref]});`);
    row({ ...base, layer: cat === 'component' ? 'component' : 'semantic', group: cat, value: primValue[n.ref], ref: n.ref, css, cls });
  } else {
    claim(n.css, n.name);
    const px = /^(\d+)px$/.exec(n.value);
    const out = px && !n.css.includes('width') && !n.css.includes('offset') ? rem(+px[1]) : n.value;
    (n.css.startsWith('--ds-') ? rootVars : newTheme).push(`  ${n.css}: ${out};`);
    row({ ...base, layer: n.name.split('/')[0], group: n.name.split('/').slice(0, -1).join('/'), value: n.value, css: n.css, cls: n.class ?? '' });
  }
}

// ───────── 8. 수정 제안 (라이브러리에는 반영하지 않음) ─────────
const report = [];
const overrides = [];   // docs/proposed.css 전용. tailwind/ 에는 넣지 않는다.
for (const p of ext.proposals) {
  const r = rows.find((x) => x.name === p.token);
  if (!r) throw new Error(`수정 제안 대상이 없음: ${p.token}`);
  const need = p.threshold ?? 4.5;
  const before = contrast(r.value, primValue[p.against]);
  const after = p.proposed ? contrast(primValue[p.proposed], primValue[p.against]) : null;
  if (after !== null && after < need) throw new Error(`제안값도 기준 미달: ${p.token} ${after}`);
  r.status = '수정 제안';
  r.proposed = p.proposed ? `${p.proposed} (${primValue[p.proposed]})` : '값 유지 (용도 규칙)';
  r.ratio = after !== null ? `${before} → ${after}` : `${before}`;
  r.note = `${p.note}. 기준 ${need}:1, 상대색 ${p.against}`;
  report.push({ ...p, current: r.ref, before, after, need, css: r.css, cls: r.cls });
  if (p.proposed) overrides.push(`  ${r.css}: var(${cssOf[p.proposed]});`);
}

// ───────── 출력 ─────────
const header = '/* 자동 생성 파일. 직접 고치지 말고 tokens/*.json 을 고친 뒤 npm run tokens 를 실행한다. */\n';
write('tailwind/theme.css', `${header}
@theme static {
${theme.join('\n')}

  /* semantic 색상 (원본) */
${semLines.color.join('\n')}

  /* semantic 색상 (신규) */
${newColor.join('\n')}

  /* 모서리 반경 */
  --radius-*: initial;
${semLines.radius.join('\n')}

${typoLines.join('\n')}

  /* 그림자 */
${fxLines.join('\n')}

  /* 신규: 글꼴, 브레이크포인트, 컨테이너, 전환 */
${newTheme.join('\n')}
}

:root {
${rootVars.join('\n')}
}
`);
write('tokens/catalog.json', JSON.stringify(rows, null, 2) + '\n');

const count = (s) => rows.filter((r) => r.status === s).length;
const md = [
  '# 명암비 리포트', '',
  '자동 생성 파일. `npm run tokens` 로 다시 만든다. 수정 제안은 라이브러리에 반영되지 않는다.', '',
  `- 토큰: 기존 ${count('기존')}개, 신규 ${count('신규')}개, 수정 제안 ${count('수정 제안')}개, 제외 ${count('제외')}개`, '',
  '## 수정 제안', '',
  '| 토큰 | 현재 | 제안 | 상대색 | 기준 | 현재 명암비 | 제안 명암비 | 비고 |', '|---|---|---|---|---|---|---|---|',
  ...report.map((p) => `| ${p.token} | ${p.current} | ${p.proposed ?? '값 유지'} | ${p.against} | ${p.need}:1 | ${p.before} | ${p.after ?? '—'} | ${p.note} |`), '',
];
write('reports/contrast.md', md.join('\n'));

// 미리보기 전용 오버레이. 라이브러리(tailwind/)는 원본 값을 그대로 둔다.
write('docs/proposed.css', `${header}
:root {
${overrides.join('\n')}
}
`);

// docs/proposed.html 은 docs/index.html 에서 통째로 생성한다.
// 두 페이지가 같은 화면이어야 비교가 되므로, 손으로 두 벌 고치지 않는다.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const chip = (prim) => prim
  ? `<span class="inline-flex items-center gap-1"><i class="inline-block size-3 rounded-xs border border-line-quaternary align-middle" style="background:${primValue[prim]}"></i><code>${esc(prim)}</code></span>`
  : '값 유지 (용도 규칙)';
const trs = report.map((p) => `          <tr><td><code>${esc(p.token)}</code></td><td>${chip(p.current)}</td><td>${chip(p.proposed)}</td>` +
  `<td class="text-right">${p.before}</td><td class="text-right">${p.after ?? '—'}</td><td class="text-right">${p.need}:1</td>` +
  `<td>${esc(p.note)}</td></tr>`).join('\n');

const swap = (s, from, to) => {
  if (!s.includes(from)) throw new Error(`docs/index.html 이 바뀌어 proposed.html 을 만들 수 없음: ${from.slice(0, 60)}`);
  return s.replace(from, to);
};
let page = readFileSync(resolve(root, 'docs/index.html'), 'utf8');
page = swap(page, '<title>2026 DS · Tailwind 라이브러리 미리보기</title>',
  '<!-- 자동 생성 파일. docs/index.html 을 고친 뒤 npm run tokens 를 실행한다. -->\n  <title>2026 DS · 수정 제안 적용 미리보기</title>');
page = swap(page, '<link rel="stylesheet" href="./ds.css">',
  '<link rel="stylesheet" href="./ds.css">\n  <link rel="stylesheet" href="./proposed.css">');
page = swap(page, '<span class="badge badge-success">현재 토큰 값</span>',
  '<span class="badge badge-warning">수정 제안 적용 · 라이브러리 미반영</span>');
page = swap(page, '<a class="btn btn-secondary btn-sm" href="./proposed.html">수정 제안 화면 보기</a>',
  '<a class="btn btn-secondary btn-sm" href="./index.html">현재 토큰 값 화면 보기</a>');
page = swap(page, '<main class="ds-container-fixed px-5 py-8 flex flex-col gap-10">', `<main class="ds-container-fixed px-5 py-8 flex flex-col gap-10">

    <!-- banner:start -->
    <div class="alert alert-warning">
      <p class="text-label-lg">이 화면은 명암비 수정 제안 ${report.length}건을 적용해 본 것입니다. 라이브러리에는 반영돼 있지 않습니다.</p>
      <p class="text-label-md">현재 토큰 값은 <a href="./index.html">이쪽 화면</a>에서 봅니다. 두 화면은 같은 내용이라 탭으로 번갈아 보면 차이가 드러납니다. 제안을 반영하려면 <code>tokens/extensions.json</code> 의 <code>proposals</code> 항목을 <code>new</code> 로 옮긴 뒤 다시 빌드합니다.</p>
    </div>
    <!-- banner:end -->

    <section class="flex flex-col gap-4">
      <h2 class="text-heading-md">수정 제안 ${report.length}건</h2>
      <div class="bg-surface-primary rounded-xl shadow-xs overflow-x-auto">
        <table class="datatable is-bordered">
          <thead><tr><th>토큰</th><th>현재</th><th>제안</th><th class="text-right">현재 비율</th><th class="text-right">제안 비율</th><th class="text-right">기준</th><th>근거</th></tr></thead>
          <tbody>
${trs}
          </tbody>
        </table>
      </div>
    </section>
`);
write('docs/proposed.html', page);
console.log(`기존 ${count('기존')} / 신규 ${count('신규')} / 수정 제안 ${count('수정 제안')} / 제외 ${count('제외')} → 총 ${rows.length}행`);
