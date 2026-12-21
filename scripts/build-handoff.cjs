// docs/의 컴포넌트·패턴·화면 미리보기 + 토큰 + 컴포넌트 CSS → docs/handoff.html
// Figma Make 등에 올려 React 로 옮기기 위한 "파일 하나짜리" 정리본.
//   - 토큰: theme.css 변수 전체, 토큰 카탈로그(catalog.json) 전체, 화면 틀 컴포넌트 변수(--hd-* 등) 전체
//   - 컴포넌트: 라이브러리 기본 컴포넌트 + Header · LNB · Page Header · Footer · Form · Screen + 고밀도 화면 예시
//   - 미리보기를 브라우저로 렌더링한 결과(스크립트가 그린 메뉴·표 포함)를 정적 HTML 로 담는다
//   - 컴포넌트 CSS 에 정의된 클래스가 결과에 모두 쓰였는지 확인하고, 빠지면 멈춘다
// 사용: npm run build 뒤에 npm run handoff  (Playwright 필요. 저장소 의존성에는 넣지 않음)
const { chromium } = require('playwright');
const { readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

const root = resolve(__dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ─────────────── 1. 원천 읽기 ───────────────
const ds = read('docs/ds.css');
const theme = read('tailwind/theme.css');
const catalog = JSON.parse(read('tokens/catalog.json'));
const pkg = JSON.parse(read('package.json'));

const FRAME = ['header', 'lnb', 'pageheader', 'filterzone', 'pagetabs', 'footer', 'form', 'screen'];
const FRAME_TITLE = { header: 'Header', lnb: 'LNB', pageheader: 'Page Header', filterzone: 'Filter Zone', pagetabs: 'PageTabs', footer: 'Footer', form: 'Form', screen: 'Screen' };
const frameTokens = Object.fromEntries(FRAME.map((n) => [n, JSON.parse(read(`tailwind/${n}/${n}.tokens.json`))]));

// theme.css 변수 (initial 줄 제외)
const themeVars = [];
for (const m of theme.matchAll(/^\s*(--[\w-]+)\s*:\s*([^;]+);/gm)) if (m[2].trim() !== 'initial') themeVars.push([m[1], m[2].trim()]);
const themeMap = new Map(themeVars);
const resolveVar = (v, depth = 0) => (depth > 10 ? v : v.replace(/var\((--[\w-]+)\)/g, (all, n) => (themeMap.has(n) ? resolveVar(themeMap.get(n), depth + 1) : all)));

// 화면 틀 컴포넌트 CSS 의 :root 변수와 주석
const frameVars = {};
for (const n of FRAME) {
  const css = read(`tailwind/${n}/${n}.css`);
  const block = (css.match(/:root[^{]*\{([\s\S]*?)\n\s*\}/) || [, ''])[1];
  frameVars[n] = [...block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);[ \t]*(?:\/\*\s*([^*]*?)\s*\*\/)?/g)].map((m) => [m[1], m[2].replace(/\s+/g, ' ').trim(), (m[3] || '').trim()]);
}

// 컴포넌트 CSS 의 클래스 (주석 제외)
const CSS_FILES = [
  ...['button', 'field', 'display', 'overlay', 'layout', 'icon'].map((f) => `tailwind/components/${f}.css`),
  ...FRAME.map((n) => `tailwind/${n}/${n}.css`),
];
const classesOf = (css) => [...new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '').matchAll(/\.([a-z][a-z0-9-]*)(?![\w-]*\()/g)].map((m) => m[1]))];
const fileClasses = Object.fromEntries(CSS_FILES.map((f) => [f, classesOf(read(f))]));
const allClasses = [...new Set(Object.values(fileClasses).flat())];

// ─────────────── 2. React 컴포넌트 매핑 ───────────────
// [기준 클래스, React 이름, 설명, 파일]
const COMPONENTS = [
  ['btn', 'Button', '버튼. variant: brand·secondary·danger·warning·ghost·ghost-link·success·info, size: sm(20)·md(24)·lg(28), iconOnly, 상태 is-activated·is-selected·disabled', 'components/button.css'],
  ['input', 'Input', '한 줄 입력. size sm·lg, ghost, 상태 is-activated·is-populated·is-invalid·is-valid·disabled', 'components/field.css'],
  ['textarea', 'Textarea', '여러 줄 입력. size sm, ghost', 'components/field.css'],
  ['select', 'Select', '선택 상자. size sm·lg, ghost', 'components/field.css'],
  ['search-field', 'SearchField', '검색 입력. size sm·lg, ghost', 'components/field.css'],
  ['choice', 'Checkbox / Radio', '<label class="choice"><input type="checkbox|radio"> 글자</label>', 'components/field.css'],
  ['switch', 'Switch', 'size sm·lg', 'components/field.css'],
  ['field-message', 'FieldMessage', '입력 아래 문구. is-emphasized·is-invalid·is-valid', 'components/field.css'],
  ['datatable', 'DataTable', '표. is-compact(고밀도)·is-bordered·is-striped, 행 is-selected. 업무 표: 선택 열 datatable-select, 정렬 th[aria-sort] > .datatable-sort, 숫자 is-num, 합계 tfoot, 고정 is-sticky + is-pinned(--dt-pin-left)·is-pinned-edge', 'components/display.css'],
  ['badge', 'Badge', 'variant: brand·success·info·warning·danger', 'components/display.css'],
  ['tag', 'Tag', 'capsule, hash, close 버튼', 'components/display.css'],
  ['tabs', 'Tabs / Tab', '.tabs > .tab[aria-selected]. tabs-sm, tabs-text(밑줄 없음)', 'components/display.css'],
  ['pagination', 'Pagination', '.pagination > .pagination-item[aria-current]', 'components/display.css'],
  ['breadcrumb', 'Breadcrumb', '.breadcrumb > .breadcrumb-item + .breadcrumb-separator', 'components/display.css'],
  ['alert', 'Alert', 'variant: brand·success·info·warning·danger', 'components/overlay.css'],
  ['toast', 'Toast', 'toast-success·fail·warning, toast-body·description', 'components/overlay.css'],
  ['modal', 'Modal', '.backdrop > .modal(.modal-xs·sm·md) > modal-header·body·footer', 'components/overlay.css'],
  ['popover', 'Popover', '흰 배경 말풍선 (Toggletip)', 'components/overlay.css'],
  ['tooltip', 'Tooltip', '어두운 배경 말풍선', 'components/overlay.css'],
  ['spinner', 'Spinner', 'size xs·sm·lg·xl, white', 'components/overlay.css'],
  ['icon', 'Icon', '<svg class="icon"><use href="#i-…"/></svg>. 16·icon-sm 14·icon-xs 12, 색은 currentColor. 원본 tailwind/icons/icons.svg', 'components/icon.css'],
  ['result-state', 'ResultState', '결과 상태: result-state(-icon·-title·-desc·-actions), 오류 is-error. 표 자리에 로딩·빈 결과·오류·재시도', 'components/layout.css'],
  ['desc-list', 'DescriptionList', 'dl.desc-list 이름/값 쌍. 이름 칸 120, is-table(선·배경), is-cols-2(한 줄 두 쌍)', 'components/display.css'],
  ['panel', 'Panel', 'panel-header·body·footer(.is-muted). 결과 머리줄: panel-heading(panel-title + panel-meta) + panel-actions(오른쪽, 좁으면 통째로 줄바꿈)', 'components/layout.css'],
  ['divider', 'Divider', '가로 구분선. divider-vertical 세로', 'components/layout.css'],
  ['ds-container-fluid', 'Container (fluid)', '그리드 A: 왼쪽 정렬, 가변폭 12칸 (간격 16, 좌우 20)', 'components/layout.css'],
  ['ds-container-fixed', 'Container (fixed)', '그리드 B: 가운데 정렬, 고정폭 1180 (칸 80, 간격 20)', 'components/layout.css'],
  ['ds-grid', 'Grid', '12칸 그리드. 자식은 col-span-*', 'components/layout.css'],
  ['hd', 'Header', '로고 · GNB · 유틸리티 · 드롭다운. 1200~1920, 1640 미만에서 유틸리티 일부를 더보기로. 2단 구성(.is-2row, 70): 1줄 로고(심볼 .has-symbol)·테넌트(.is-tenant)·유틸리티, 2줄 GNB', 'header/header.css'],
  ['lnb', 'Lnb', 'LNB_Header(일반·탭·검색) · 대그룹 Accordion · 중그룹 Tree · Item · 접기 · 폭 조정 200~240', 'lnb/lnb.css'],
  ['ph', 'PageHeader', '제목 줄 · 조회 조건(줄바꿈) · 접기 손잡이 · 상단 고정', 'pageheader/pageheader.css'],
  ['fz', 'FilterZone', '조회 조건 영역. Page Header 안에 유형 블록을 쌓는다: 단일 행(지속형 · 즉시 실행형 칩 .fz-chips) · 다행 격자(.fz-row.is-more 접힘) · 좌측 레이블 섹션(.fz-section) · 쿼리 빌더(.fz-builder > .fz-rule) · 스코프 리스트(.fz-scope > .fz-pane, 맨 아래). 버튼은 .fz-actions(줄 오른쪽 끝, .is-end 맨 아래 오른쪽)', 'filterzone/filterzone.css'],
  ['pt', 'PageTabs', '열린 화면 탭 줄. Page 맨 아래(Footer 위) 고정. 기본 24(탭 160) · is-lg 28(탭 200). 탭 목록 · 빈 영역 · Tab Control(이전·다음·더보기·전체 닫기)', 'pagetabs/pagetabs.css'],
  ['ft', 'Footer', 'Compact 20 · Cozy 28, 오른쪽·가운데 정렬', 'footer/footer.css'],
  ['fm', 'Form', '제목과 내용 사이 간격. 수직 / 수평(is-horizontal, is-sm·is-lg)', 'form/form.css'],
  ['scr', 'Screen', 'Header · (LNB) · Page Header · 본문 · Footer 배치. 최소 1200, 최대 1920(.is-capped)', 'screen/screen.css'],
];
// 화면 틀 하위 요소 → React 이름 (data-component 로 표시)
const SUB = {
  'hd-logo': 'HeaderLogo', 'hd-gnb': 'HeaderGnb', 'hd-gnb-item': 'HeaderGnbItem', 'hd-util': 'HeaderUtility', 'hd-search': 'HeaderSearch',
  'hd-toggle': 'HeaderModeToggle', 'hd-agent': 'HeaderAgentButton', 'hd-icon-btn': 'HeaderIconButton', 'hd-dropdown': 'HeaderDropdown',
  'hd-dd-item': 'HeaderDropdownItem', 'hd-badge-dot': 'HeaderBadgeDot', 'hd-badge-count': 'HeaderBadgeCount', 'hd-divider': 'HeaderDivider',
  'lnb-header': 'LnbHeader', 'lnb-scale': 'LnbCollapseButton', 'lnb-expand': 'LnbExpandButton', 'lnb-acc-btn': 'LnbAccordion', 'lnb-tree-btn': 'LnbTree',
  'lnb-items': 'LnbItemList', 'lnb-item': 'LnbItem', 'lnb-more': 'LnbMoreButton', 'lnb-divider': 'LnbDivider', 'lnb-resizer': 'LnbResizer',
  'ph-title-row': 'PageHeaderTitle', 'ph-filters': 'PageHeaderFilters', 'ph-field': 'PageHeaderField', 'ph-date': 'DateInput', 'ph-range': 'DateRange',
  'ph-actions': 'PageHeaderActions', 'ph-presets': 'DatePresets', 'ph-detail-toggle': 'DetailFilterToggle', 'ph-toggle': 'PageHeaderToggle', 'fz-row': 'FilterRow', 'fz-actions': 'FilterActions', 'fz-chips': 'FilterChips', 'fz-section': 'FilterSection', 'fz-section-label': 'FilterSectionLabel', 'fz-builder': 'QueryBuilder', 'fz-rule': 'QueryRule', 'fz-rule-remove': 'QueryRuleRemove', 'fz-scope': 'ScopeList', 'fz-pane': 'ScopePane', 'pt-list': 'PageTabList', 'pt-tab': 'PageTab', 'pt-close': 'PageTabCloseButton', 'pt-controls': 'PageTabControls', 'pt-btn': 'PageTabControlButton', 'pt-menu': 'PageTabMenu', 'ft-link': 'FooterLink', 'ft-copy': 'FooterCopyright', 'ft-label': 'FooterLabel',
  'fm-group': 'FormGroup', 'fm-title': 'FormTitle', 'fm-content': 'FormContent', 'fm-messages': 'FormMessages',
  'scr-body': 'ScreenBody', 'scr-page': 'ScreenPage', 'scr-contents': 'ScreenContents',
};
const DATA_COMPONENT = { ...Object.fromEntries(COMPONENTS.map(([c, n]) => [c, n.split(' ')[0]])), 'divider-vertical': 'Divider', backdrop: 'Backdrop', tab: 'Tab', 'pagination-item': 'PaginationItem', 'breadcrumb-item': 'BreadcrumbItem', ...SUB };

// 동작 (React 로 옮길 때 상태로 만들 것)
const BEHAVIOR = [
  ['Header', '드롭다운(도움말·더보기·프로필·언어)', '트리거 aria-expanded 토글, 메뉴 hidden 해제. Esc·바깥 클릭으로 닫기. 하위 메뉴(언어)는 부모 메뉴를 열어 둔 채로'],
  ['Header', '메뉴 검색', '입력하면 결과 목록(listbox) 표시, 검색어를 <mark> 로 강조, 8건 넘으면 "더보기"'],
  ['Header', '모드 토글', 'aria-pressed 토글, 글자 Mode Off/On'],
  ['Header', '좁은 폭', '컨테이너 폭 1640 미만에서 .hd-collapsible 숨기고 .hd-overflow(더보기) 표시 (CSS 컨테이너 쿼리)'],
  ['LNB', '대그룹·중그룹 펼치기', '버튼 aria-expanded 토글, 패널 hidden 해제. 펼친 1단계 트리 끝 구분선에 .has-upper'],
  ['LNB', '항목 선택', '선택 항목 .is-selected + 링크 aria-current="page"'],
  ['LNB', '접기·펼치기', '.lnb 에 .is-collapsed (폭 14, 펼치기 버튼만)'],
  ['LNB', '폭 조정', '.lnb-resizer 끌기 또는 ←/→ 8px. --lnb-w 를 200~240 으로'],
  ['LNB', '헤더 종류', 'lnb-header-main: 일반(아이콘+제목) / 탭(.has-tabs + .tabs) / 검색(.search-field-lg)'],
  ['Page Header', '조건 접기', '.ph-toggle aria-expanded 토글, .ph-filters·.ph-divider hidden'],
  ['Page Header', '즐겨찾기', '아이콘 버튼 aria-pressed 토글 (채운 별)'],
  ['Page Header', '빠른 기간', '.ph-presets 버튼 하나만 .is-selected + aria-pressed. 고르면 기간 입력 갱신, 날짜를 직접 바꾸면 선택 해제'],
  ['Page Header', '상세 조건', '.ph-detail-toggle aria-expanded·aria-label 토글, .ph-field.is-detail hidden (아이콘 180도)'],
  ['Page Header', '스크롤', 'position: sticky; top: 0 (기본). .is-static 이면 고정 안 함'],
  ['Filter Zone', '다행 격자 접기', '.ph-detail-toggle aria-expanded 토글, .fz-row.is-more hidden. 처음에는 첫 줄만(RULE_08). 접어도 값 유지(RULE_09)'],
  ['Filter Zone', '즉시 실행형', '값을 고르면 바로 조회하고 .fz-chips 에 .tag 를 더한 뒤 칸을 「전체」로 되돌림. 조회 버튼 없음(RULE_06). .tag-close·전체 해제로 지움'],
  ['Filter Zone', '좌측 레이블 섹션', 'button.fz-section-label aria-expanded 토글, 같은 섹션의 .fz-row hidden. 핵심 섹션은 글자 이름(접지 않음)'],
  ['Filter Zone', '쿼리 빌더', '조건 추가로 .fz-rule 을 더하고 .fz-rule-remove 로 지움. 첫 줄 논리는 「조건」·NOT, 이후 AND·OR·AND NOT·OR NOT. 값이 빈 조건은 건너뜀. 왼쪽부터 차례로 계산'],
  ['Filter Zone', '연쇄 필터', '상위 값이 바뀌면 하위 값을 비우고, 상위가 「전체」인 동안 하위는 disabled(RULE_05). 스코프 리스트는 .fz-pane.is-disabled'],
  ['PageTabs', '선택·닫기', '탭 제목 버튼을 누르면 .pt-tab.is-selected + aria-current="page". 닫기(.pt-close)는 탭 hover·포커스일 때만 보임. 선택 탭을 닫으면 옆 탭 선택'],
  ['PageTabs', '좌우 이동', '.pt-list scrollLeft 를 탭 하나 폭씩. 넘치지 않으면 둘 다 disabled, 처음·끝에서 한쪽 disabled'],
  ['PageTabs', '더보기·전체 닫기', '더보기 aria-expanded 토글, .pt-menu(열린 탭 목록) 위로 열림, Esc·바깥 클릭으로 닫기. 전체 닫기는 확인 대화상자'],
  ['Screen', '최대 폭', '.scr.is-capped 이면 1920 넘는 부분은 배경만'],
  ['Modal', '열기·닫기', '.backdrop 표시, Esc·닫기 버튼, 포커스를 대화상자 안으로'],
  ['Tabs', '선택', '.tab aria-selected="true"'],
];

// ─────────────── 3. 미리보기 렌더링 ───────────────
const PAGES = [
  { key: 'components', file: 'index.html', title: '기본 컴포넌트 · 타이포 · 색 · 그리드', pick: 'main' },
  ...FRAME.map((n) => ({ key: n, file: `patterns/${n}.html`, title: FRAME_TITLE[n], pick: 'main' })),
  // 화면 예시는 화면 틀 컴포넌트로 조립한 고밀도 업무 화면 (Screen·Header·LNB·Page Header·Footer 로 조립한 주문 조회 업무)
  { key: 'screendense', file: 'screens/screen-dense/index.html', title: '화면 예시: 고밀도 업무 화면 (Screen 조립)', pick: 'body' },
];

async function capture(b, pg) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, locale: 'ko-KR' });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(pathToFileURL(resolve(root, 'docs', pg.file)).href);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(200);
  const out = await p.evaluate(({ pick, map }) => {
    const styles = [...document.querySelectorAll('head style')].map((s) => s.textContent).join('\n');
    const sprite = [...document.querySelectorAll('body > svg')].map((s) => s.outerHTML).join('\n');
    const src = pick === 'main' ? document.querySelector('main') : document.body;
    const node = src.cloneNode(true);
    node.querySelectorAll('script, .pv-controls, body > svg').forEach((e) => e.remove());
    node.querySelectorAll('[style*="zoom"]').forEach((e) => (e.style.zoom = ''));
    // 메뉴·대화상자 겹침 점검 표시는 동작이 있는 원본 화면용이다. 스크립트를 뺀 이 파일에서는 열 수 없어 지운다
    node.querySelectorAll('[data-qa-open], [data-qa-modal]').forEach((e) => ['data-qa-open', 'data-qa-modal', 'data-qa-before'].forEach((a) => e.removeAttribute(a)));
    // React 이름 표시
    for (const [cls, name] of Object.entries(map)) node.querySelectorAll('.' + CSS.escape(cls)).forEach((e) => { if (!e.dataset.component) e.dataset.component = name; });
    return { styles, sprite, html: node.innerHTML, bodyClass: document.body.className, mainClass: src.className };
  }, { pick: pg.pick, map: DATA_COMPONENT });
  await p.close();
  if (errors.length) throw new Error(`${pg.file}: ${errors.join(' / ')}`);
  return out;
}

// 페이지마다 id 가 겹치므로 접두어를 붙인다 (id, href="#", aria-controls 등)
function prefixIds(html, pre) {
  return html
    .replace(/\sid="([^"]+)"/g, (m, id) => ` id="${pre}-${id}"`)
    .replace(/\s(href|xlink:href)="#([^"]+)"/g, (m, a, id) => ` ${a}="#${pre}-${id}"`)
    .replace(/\s(aria-controls|aria-labelledby|aria-describedby|for)="([^"]+)"/g, (m, a, ids) => ` ${a}="${ids.split(/\s+/).map((i) => `${pre}-${i}`).join(' ')}"`)
    .replace(/url\(#([^)]+)\)/g, (m, id) => `url(#${pre}-${id})`);
}
// 페이지 자체 스타일(pv-*)은 그 절 안으로만 (CSS 중첩)
function scopeStyles(css, pre) {
  const body = css.replace(/:root\s*\{/g, '& {').replace(/html,\s*body\s*\{[^}]*\}/g, '').replace(/(^|\})\s*body\s*\{/g, '$1 & {');
  return `#sec-${pre} {\n${body}\n}`;
}


// ─────────────── 3b. 보완: 미리보기에 없거나 눌러야 생기는 변형·상태 ───────────────
const ICON = (d) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CHEV_R = ICON('M6 4l4 4-4 4'), TRI_L = '<svg viewBox="0 0 5 5" width="5" height="5" aria-hidden="true"><path d="M4 0v5L0 2.5Z" fill="currentColor"/></svg>', TRI_R = '<svg viewBox="0 0 5 5" width="5" height="5" aria-hidden="true"><path d="M1 0v5l4-2.5Z" fill="currentColor"/></svg>';
const ROW = 'display:flex;flex-wrap:wrap;align-items:center;gap:0.75rem';
const BOX = 'min-width:0;overflow:auto;display:grid;align-content:start;gap:0.5rem;padding:1rem;border:1px solid var(--border-color-line-quinary);border-radius:var(--radius-lg);background:var(--background-color-surface-primary)';
const CAP = (t) => `<p style="margin:0;font-size:0.8125rem;color:var(--text-color-quaternary)">${t}</p>`;
const EXTRA = `
  <section class="ho-sec" id="sec-extra" data-section="extra">
    <div class="ho-sec-head"><h2>기본 컴포넌트 보완: 미리보기에 없던 변형과, 누르거나 끌어야 생기는 상태</h2></div>
    <p class="ho-lead">위 미리보기에 없던 클래스를 고정 상태로 보여 줍니다. React 에서는 props·상태로 같은 클래스를 붙입니다.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(22rem,1fr));gap:1rem">
      <div style="${BOX}">${CAP('버튼 · 어두운 배경 위 ghost <code>.btn-ghost-on-dark</code>')}
        <div style="${ROW};padding:0.75rem;background:var(--color-gray-900);border-radius:var(--radius-md)"><button class="btn btn-ghost btn-ghost-on-dark" data-component="Button">어두운 배경 버튼</button></div></div>
      <div style="${BOX}">${CAP('입력 · 작은 검색 <code>.search-field-sm</code> · ghost 선택 <code>.select-ghost</code> · 큰 ghost 검색 <code>.search-field-ghost.search-field-lg</code> · 검증 통과 <code>.is-valid</code>')}
        <div style="${ROW}"><input class="search-field search-field-sm" type="search" placeholder="검색" aria-label="검색" data-component="SearchField">
        <select class="select select-ghost" aria-label="ghost 선택" data-component="Select"><option>ghost 선택</option></select>
        <input class="search-field search-field-ghost search-field-lg" type="search" placeholder="큰 ghost 검색" aria-label="큰 ghost 검색" data-component="SearchField"></div>
        <div style="display:grid;gap:0.25rem;max-width:16rem"><input class="input is-valid" value="올바른 값" aria-label="검증 통과" data-component="Input"><span class="field-message is-valid" data-component="FieldMessage">사용할 수 있습니다</span></div></div>
      <div style="${BOX}">${CAP('표 · 줄무늬 <code>.datatable.is-striped</code>')}
        <table class="datatable is-striped" data-component="DataTable"><thead><tr><th>항목</th><th>값</th></tr></thead><tbody>${[1, 2, 3, 4].map((i) => `<tr><td>항목 ${i}</td><td>${i * 10}</td></tr>`).join('')}</tbody></table></div>
      <div style="${BOX}">${CAP('탭 · 작은 탭 <code>.tabs-sm</code>')}
        <div class="tabs tabs-sm" role="tablist" data-component="Tabs"><button class="tab" role="tab" aria-selected="true" data-component="Tab">탭 1</button><button class="tab" role="tab" aria-selected="false" data-component="Tab">탭 2</button><button class="tab" role="tab" aria-selected="false" data-component="Tab">탭 3</button></div></div>
      <div style="${BOX}">${CAP('스피너 · 가장 작은 <code>.spinner-xs</code> · 가장 큰 <code>.spinner-xl</code>')}
        <div style="${ROW}"><span class="spinner spinner-xs" data-component="Spinner"></span><span class="spinner spinner-xl" data-component="Spinner"></span></div></div>
      <div style="${BOX}">${CAP('패널 · 흐린 꼬리말 <code>.panel-footer.is-muted</code>')}
        <section class="panel" data-component="Panel"><div class="panel-header">패널 머리말</div><div class="panel-body" style="padding:0.75rem">본문</div><div class="panel-footer is-muted">흐린 꼬리말 (조회 조건 아래 안내 등)</div></section></div>
      <div style="${BOX}">${CAP('결과 상태 · 오류 <code>.result-state.is-error</code>')}
        <section class="panel" data-component="Panel"><div class="panel-body result-state is-error" data-component="ResultState"><svg class="result-state-icon" aria-hidden="true"><use href="#components-i-info"/></svg><p class="result-state-title" role="alert">불러오지 못했습니다</p><p class="result-state-desc">잠시 후 다시 시도해 주세요.</p><div class="result-state-actions"><button type="button" class="btn btn-secondary" data-component="Button">다시 시도</button></div></div></section></div>
      <div style="${BOX}">${CAP('상세 이름/값 · 표형 두 쌍 <code>.desc-list.is-table.is-cols-2</code>')}
        <dl class="desc-list is-table is-cols-2" data-component="DescriptionList"><dt>이름 1</dt><dd>값 1</dd><dt>이름 2</dt><dd>값 2</dd><dt>이름 3</dt><dd>값 3</dd><dt>이름 4</dt><dd>값 4</dd></dl></div>
      <div style="${BOX}">${CAP('구분선 · 가로 <code>.divider</code>')}
        <p style="margin:0">위 내용</p><hr class="divider" style="margin:0;border-bottom:0;border-left:0;border-right:0" data-component="Divider"><p style="margin:0">아래 내용</p></div>
    </div>
    <div style="${BOX}">${CAP('대화상자 · <code>.modal-sm</code>(600) · <code>.modal-md</code>(800). 실제로는 <code>.backdrop</code>(화면 전체, fixed) 위에 뜬다. 여기서는 틀 안에 가둠')}
      <div style="position:relative;display:grid;gap:1rem;justify-items:center;padding:1.5rem;overflow:auto;border-radius:var(--radius-md)">
        <div class="backdrop" style="position:absolute" data-component="Backdrop"></div>
        <div class="modal modal-sm" style="position:relative" role="dialog" aria-label="작은 대화상자" data-component="Modal"><div class="modal-header">대화상자 제목 (sm)</div><div class="modal-body">내용</div><div class="modal-footer"><button class="btn btn-secondary">닫기</button><button class="btn btn-brand">확인</button></div></div>
        <div class="modal modal-md" style="position:relative" role="dialog" aria-label="중간 대화상자" data-component="Modal"><div class="modal-header">대화상자 제목 (md)</div><div class="modal-body">내용</div><div class="modal-footer"><button class="btn btn-secondary">닫기</button><button class="btn btn-brand">확인</button></div></div>
      </div></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(22rem,1fr));gap:1rem">
      <div style="${BOX}">${CAP('LNB · 접힌 상태 <code>.lnb.is-collapsed</code> · 탭 헤더 <code>.has-tabs</code> · 폭 조정 중 <code>.lnb-resizer.is-dragging</code>')}
        <div style="display:flex;gap:1.5rem;height:9rem">
          <aside class="lnb is-collapsed" aria-label="접힌 LNB" data-component="Lnb"><div class="lnb-header"><div class="lnb-header-main"></div><button class="lnb-scale" aria-label="LNB 접기">${TRI_L}</button></div><button class="lnb-expand" aria-label="LNB 펼치기" data-component="LnbExpandButton">${TRI_R}</button></aside>
          <aside class="lnb" aria-label="탭 헤더 LNB" data-component="Lnb"><div class="lnb-header" data-component="LnbHeader"><div class="lnb-header-main has-tabs"><div class="tabs" role="tablist" data-component="Tabs"><button class="tab" role="tab" aria-selected="true">탭 1</button><button class="tab" role="tab" aria-selected="false">탭 2</button></div></div><button class="lnb-scale" aria-label="LNB 접기">${TRI_L}</button></div>
            <nav class="lnb-body"><button class="lnb-tree-btn" aria-expanded="false">${CHEV_R}<span class="lnb-label">중그룹 A</span></button></nav>
            <div class="lnb-resizer is-dragging" role="separator" aria-orientation="vertical" aria-label="LNB 폭 조정" data-component="LnbResizer"></div></aside>
        </div></div>
      <div style="${BOX}">${CAP('Page Header · 제목 줄 오른쪽 영역 <code>.ph-aside</code> (페이지 전체에 영향을 주는 탭·버튼·Breadcrumb)')}
        <header class="ph is-static" data-component="PageHeader"><div class="ph-title-row" data-component="PageHeaderTitle"><h2 class="ph-title">페이지 제목</h2><div class="ph-aside"><nav class="breadcrumb" aria-label="경로" data-component="Breadcrumb"><span class="breadcrumb-item">메뉴 1</span><span class="breadcrumb-separator">/</span><span class="breadcrumb-item" aria-current="page">페이지</span></nav><button class="btn btn-secondary btn-sm">내보내기</button></div></div></header></div>
      <div style="${BOX}">${CAP('Screen · 최대 1920 <code>.scr.is-capped</code> (넘는 부분은 배경만) · 내용 높이만큼 <code>.scr.is-auto-height</code> (기본은 화면 높이)')}
        <div class="scr is-capped is-auto-height" style="min-height:0" data-component="Screen"><footer class="ft" data-component="Footer"><div class="ft-inner"><a class="ft-link" href="#sec-extra">이용약관</a><span class="ft-copy">2025 Company</span></div></footer></div></div>
    </div>
  </section>`;

// ─────────────── 4. 표 만들기 ───────────────
const isColor = (v) => /^#[0-9a-f]{3,8}$/i.test(v) || /^rgb/.test(v);
const sw = (v) => (isColor(v) ? `<span class="ho-sw"><i style="background:${esc(v)}"></i></span>` : '');
function groupOf(name) {
  const g = [
    ['--color-', '팔레트·의미 색 (--color-*)'], ['--background-color-', '배경 (--background-color-*)'], ['--text-color-', '글자색 (--text-color-*)'],
    ['--border-color-', '선·테두리 (--border-color-*)'], ['--text-', '글자 스타일 (--text-*)'], ['--font-', '글꼴 (--font-*)'], ['--radius-', '모서리 (--radius-*)'],
    ['--shadow-', '그림자 (--shadow-*)'], ['--breakpoint-', '브레이크포인트'], ['--container-', '컨테이너'], ['--ds-', '컨트롤·간격·그리드·z-index (--ds-*)'],
  ].find(([p]) => name.startsWith(p));
  return g ? g[1] : '기타';
}
function themeTable() {
  const groups = {};
  for (const [n, v] of themeVars) (groups[groupOf(n)] ||= []).push([n, v]);
  return Object.entries(groups).map(([g, rows]) => `
      <h4>${esc(g)} <small>${rows.length}개</small></h4>
      <div class="ho-table-wrap"><table class="ho-table"><thead><tr><th>CSS 변수</th><th>값</th><th>최종 값</th></tr></thead><tbody>
      ${rows.map(([n, v]) => { const r = resolveVar(v); return `<tr><td><code>${esc(n)}</code></td><td><code>${esc(v)}</code></td><td>${sw(r)}<code>${esc(r === v ? '' : r)}</code></td></tr>`; }).join('')}
      </tbody></table></div>`).join('');
}
function catalogTable() {
  return `<div class="ho-table-wrap"><table class="ho-table"><thead><tr><th>구분</th><th>층</th><th>그룹</th><th>토큰 이름 (Figma)</th><th>값</th><th>참조</th><th>CSS 변수</th><th>클래스</th><th>수정 제안</th><th>메모</th></tr></thead><tbody>
  ${catalog.map((r) => `<tr><td>${esc(r.status)}</td><td>${esc(r.layer)}</td><td>${esc(r.group)}</td><td><code>${esc(r.name)}</code></td><td>${sw(r.value)}<code>${esc(r.value)}</code></td><td><code>${esc(r.ref)}</code></td><td><code>${esc(r.css)}</code></td><td><code>${esc(r.cls)}</code></td><td><code>${esc(r.proposed || '')}</code></td><td>${esc(r.note || '')}</td></tr>`).join('')}
  </tbody></table></div>`;
}
function frameVarTable(n) {
  return `<div class="ho-table-wrap"><table class="ho-table"><thead><tr><th>CSS 변수</th><th>값 (라이브러리 변수 참조)</th><th>설명 (px · 근거)</th></tr></thead><tbody>
  ${frameVars[n].map(([k, v, c]) => `<tr><td><code>${esc(k)}</code></td><td><code>${esc(v)}</code></td><td>${esc(c)}</td></tr>`).join('')}
  </tbody></table></div>`;
}
function componentTable() {
  return `<div class="ho-table-wrap"><table class="ho-table"><thead><tr><th>React 컴포넌트</th><th>기준 클래스</th><th>변형·상태 클래스</th><th>설명</th><th>CSS 파일</th></tr></thead><tbody>
  ${COMPONENTS.map(([c, n, d, f]) => {
    const mods = (fileClasses[`tailwind/${f}`] || []).filter((k) => k !== c && (k.startsWith(c + '-') || /^(is|has)-/.test(k))).filter((k) => !COMPONENTS.some(([b]) => b !== c && (k === b || k.startsWith(b + '-')) && b.length > c.length));
    return `<tr><td><strong>${esc(n)}</strong></td><td><code>.${esc(c)}</code></td><td>${mods.map((m) => `<code>.${esc(m)}</code>`).join(' ')}</td><td>${esc(d)}</td><td><code>tailwind/${esc(f)}</code></td></tr>`;
  }).join('')}
  </tbody></table></div>`;
}
const behaviorTable = () => `<div class="ho-table-wrap"><table class="ho-table"><thead><tr><th>컴포넌트</th><th>동작</th><th>React 에서 할 일 (상태 · 속성)</th></tr></thead><tbody>
  ${BEHAVIOR.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

// ─────────────── 5. 조립 ───────────────
(async () => {
  const b = await chromium.launch();
  const caps = {};
  for (const pg of PAGES) caps[pg.key] = await capture(b, pg);

  const sections = PAGES.map((pg) => {
    const c = caps[pg.key];
    const inner = prefixIds(c.html, pg.key);
    const sprite = prefixIds(c.sprite, pg.key);
    const vars = FRAME.includes(pg.key) ? `<h3>${FRAME_TITLE[pg.key]} CSS 변수 전체 <small>tailwind/${pg.key}/${pg.key}.css</small></h3>${frameVarTable(pg.key)}` : '';
    const wrapped = pg.key === 'screendense'
      ? `<div class="ho-frame" style="height:56rem">${inner.replace('<div class="scr"', '<div class="scr" style="height:100%"')}</div>`
      : `<div class="${esc(c.mainClass)}">${inner}</div>`;
    return `
  <section class="ho-sec" id="sec-${pg.key}" data-section="${pg.key}">
    <div class="ho-sec-head"><h2>${esc(pg.title)}</h2><code>docs/${pg.file}</code></div>
    ${sprite}
    ${wrapped}
    ${vars}
  </section>`;
  }).join('\n').replace('<section class="ho-sec" id="sec-header"', EXTRA + '\n  <section class="ho-sec" id="sec-header"');
  const pageStyles = PAGES.map((pg) => (caps[pg.key].styles.trim() ? scopeStyles(caps[pg.key].styles, pg.key) : '')).join('\n');

  const tokensJson = {
    package: { name: pkg.name, version: pkg.version, exports: pkg.exports },
    themeCssVariables: Object.fromEntries(themeVars),
    catalog,
    frameComponentTokens: frameTokens,
    frameComponentCssVariables: Object.fromEntries(FRAME.map((n) => [n, Object.fromEntries(frameVars[n].map(([k, v, c]) => [k, { value: v, note: c }]))])),
    components: COMPONENTS.map(([c, n, d, f]) => ({ react: n, class: c, description: d, css: `tailwind/${f}` })),
    behavior: BEHAVIOR.map(([component, action, react]) => ({ component, action, react })),
  };

  const counts = { theme: themeVars.length, catalog: catalog.length, frame: FRAME.reduce((s, n) => s + frameVars[n].length, 0) };
  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>2026 DS 핸드오프 · 토큰 · 컴포넌트 · 레이아웃 (React 변환용)</title>
<!-- 자동 생성 파일. npm run build 뒤 npm run handoff 로 다시 만든다. 손으로 고치지 않는다. -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard-gov/dist/web/static/pretendard-gov.css">
<style>
${ds}
</style>
<style>
/* 핸드오프 문서 틀 (ho-*) */
.ho { max-width: 90rem; margin: 0 auto; padding: 1.5rem 1rem 4rem; display: grid; gap: 2.5rem; font-family: var(--font-sans); color: var(--text-color-primary); }
/* 문서 틀의 제목·문단에만 건다. 안에 담긴 컴포넌트(h2.ph-title 등)에 번지지 않게 */
.ho-title { margin: 0; font-size: 1.75rem; line-height: 1.3; }
.ho-sec-head h2 { margin: 0; font-size: 1.375rem; line-height: 1.4; }
.ho-sec > h3 { margin: 1.5rem 0 0.5rem; font-size: 1.0625rem; }
.ho-sec > h4 { margin: 1.25rem 0 0.5rem; font-size: 0.9375rem; }
.ho-sec > h3 small, .ho-sec > h4 small { font-weight: 400; color: var(--text-color-quaternary); font-size: 0.8125rem; }
#sec-guide p, #sec-guide li, .ho-lead { line-height: 1.6; }
.ho-lead { color: var(--text-color-quaternary); max-width: 60rem; margin: 0.5rem 0 0; }
.ho-toc { display: flex; flex-wrap: wrap; gap: 0.375rem 1rem; padding: 0.75rem 1rem; border: 1px solid var(--border-color-line-quinary); border-radius: var(--radius-lg); background: var(--background-color-surface-primary); }
.ho-toc a { color: var(--color-blue-650); }
.ho-sec { display: grid; gap: 1rem; padding-top: 1.5rem; border-top: 2px solid var(--border-color-line-quaternary); }
.ho-sec-head { display: flex; align-items: baseline; gap: 0.75rem; flex-wrap: wrap; }
.ho-sec-head code { color: var(--text-color-quaternary); font-size: 0.8125rem; }
.ho-table-wrap { overflow-x: auto; border: 1px solid var(--border-color-line-quinary); border-radius: var(--radius-lg); background: var(--background-color-surface-primary); }
.ho-table { width: 100%; border-collapse: collapse; font-size: 0.8125rem; }
.ho-table th, .ho-table td { padding: 0.375rem 0.625rem; border-bottom: 1px solid var(--border-color-line-senary); text-align: left; vertical-align: top; white-space: nowrap; }
.ho-table th { position: sticky; top: 0; background: var(--background-color-surface-secondary); color: var(--text-color-quaternary); font-weight: 500; }
.ho-table code { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.75rem; }
.ho-sw { display: inline-block; width: 0.75rem; height: 0.75rem; margin-right: 0.375rem; vertical-align: -1px; border-radius: 2px; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.15); background: repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 6px 6px; }
.ho-sw > i { display: block; width: 100%; height: 100%; border-radius: inherit; }
.ho-frame { overflow: auto; border: 1px solid var(--border-color-line-quinary); border-radius: var(--radius-lg); }
.ho-note { padding: 0.75rem 1rem; border-left: 3px solid var(--color-blue-550); background: var(--background-color-surface-secondary); border-radius: 0 var(--radius-md) var(--radius-md) 0; }
.ho-stats { display: flex; flex-wrap: wrap; gap: 0.75rem; }
.ho-stats > div { padding: 0.5rem 0.875rem; border: 1px solid var(--border-color-line-quinary); border-radius: var(--radius-md); background: var(--background-color-surface-primary); }
.ho-stats strong { display: block; font-size: 1.25rem; }
</style>
<style>
/* 각 미리보기 페이지의 자체 스타일 (그 절 안에서만) */
${pageStyles}
</style>
</head>
<body style="background: var(--background-color-surface-tertiary)">
<main class="ho">
  <header>
    <h1 class="ho-title">2026 DS 핸드오프: 토큰 · 컴포넌트 · 레이아웃</h1>
    <p class="ho-lead">Figma 토큰으로 만든 Tailwind CSS v4 라이브러리(<code>${esc(pkg.name)}</code> ${esc(pkg.version)})의 토큰 값, 기본 컴포넌트, 화면 틀 컴포넌트(Header · LNB · Page Header · Footer · Form · Screen), 화면 예시를 한 파일에 모았습니다. React 로 옮길 때의 원천 자료입니다. 메뉴·사용자 이름과 데이터는 모두 예시 문구입니다.</p>
    <div class="ho-stats" style="margin-top:1rem">
      <div><strong>${counts.theme}</strong>theme.css 변수</div>
      <div><strong>${counts.catalog}</strong>토큰 카탈로그</div>
      <div><strong>${counts.frame}</strong>화면 틀 컴포넌트 변수</div>
      <div><strong>${COMPONENTS.length}</strong>React 컴포넌트</div>
      <div><strong>${allClasses.length}</strong>컴포넌트 CSS 클래스 (모두 사용됨)</div>
    </div>
  </header>

  <nav class="ho-toc" aria-label="목차">
    <a href="#sec-guide">1. React 변환 가이드</a><a href="#sec-tokens">2. 토큰 전체</a>
    ${PAGES.map((pg, i) => `<a href="#sec-${pg.key}">${i + 3}. ${esc(pg.title)}</a>` + (pg.key === 'components' ? '<a href="#sec-extra">3-1. 기본 컴포넌트 보완</a>' : '')).join('')}
    <a href="#ds-handoff-json">부록. JSON</a>
  </nav>

  <section class="ho-sec" id="sec-guide">
    <div class="ho-sec-head"><h2>1. React 변환 가이드</h2></div>
    <div class="ho-note">
      <p><strong>스타일은 새로 만들지 말고 이 라이브러리의 CSS 를 그대로 씁니다.</strong> 각 React 컴포넌트는 아래 표의 클래스를 붙이는 얇은 껍데기로 만들고, props 는 변형·상태 클래스로 바꿉니다. 화면의 각 요소에는 <code>data-component="React 이름"</code> 을 표시해 두었습니다.</p>
    </div>
    <h3>설치와 불러오기</h3>
    <pre class="ho-table-wrap" style="padding:0.75rem 1rem;margin:0;font-size:0.8125rem;overflow:auto"><code>npm install tailwindcss @tailwindcss/vite
npm install github:lorenzinisignal/design
npm install pretendard-gov

/* src/main.css */
@import "@lorenzinisignal/design/tailwind";            /* 토큰 + 기본 컴포넌트 */
@import "@lorenzinisignal/design/tailwind/screen";     /* 화면 틀은 필요한 것만 */
@import "@lorenzinisignal/design/tailwind/header";
@import "@lorenzinisignal/design/tailwind/lnb";
@import "@lorenzinisignal/design/tailwind/pageheader";
/* PageTabs 도 같은 방식으로 …/tailwind/pagetabs */
@import "@lorenzinisignal/design/tailwind/footer";
@import "@lorenzinisignal/design/tailwind/form";</code></pre>
    <h3>규칙</h3>
    <ul>
      <li>값은 토큰만: 색 <code>text-primary</code> · <code>bg-surface-primary</code> · <code>border-line-quaternary</code>, 글자 <code>text-label-*</code> · <code>text-body-*</code> · <code>text-heading-*</code>, 간격은 Tailwind 기본(1단위 = 4px), 반경 <code>rounded-xs~xl</code>, 그림자 <code>shadow-xs~xl</code>. 임의 색(<code>bg-[#…]</code>)·임의 px·Tailwind 기본 글자 크기(<code>text-sm</code>) 금지.</li>
      <li>본문 기준 14px (<code>html</code> 은 16px 유지). light 모드만. 컨트롤 높이 20 / 24 / 28.</li>
      <li>한글 글자는 줄바꿈하지 않는다(<code>whitespace-nowrap</code>), 줄어드는 글자는 말줄임 + <code>title</code>, 막대는 고정 높이 대신 최소 높이.</li>
      <li>화면 틀 컴포넌트 일부는 접근성 때문에 명암비 수정값을 그 컴포넌트에만 적용했다. 적용 전 값은 <code>[data-hd-original]</code> · <code>[data-lnb-original]</code> · <code>[data-ft-original]</code> · <code>[data-fm-original]</code> 로 볼 수 있다. 라이브러리 전체의 명암비 수정 제안은 카탈로그의 "수정 제안" 열에만 있고 반영되지 않았다.</li>
      <li>헤더 배경 <code>#375387</code> 은 팔레트 밖 값이라 디자이너 확인 대기 중이다.</li>
    </ul>
    <h3>컴포넌트 목록 <small>${COMPONENTS.length}개</small></h3>
    ${componentTable()}
    <h3>동작 (React 상태로 만들 것)</h3>
    ${behaviorTable()}
  </section>

  <section class="ho-sec" id="sec-tokens">
    <div class="ho-sec-head"><h2>2. 토큰 전체</h2><code>tailwind/theme.css · tokens/catalog.json</code></div>
    <p class="ho-lead">아래 세 표에 모든 값이 있습니다. 같은 내용이 맨 아래 JSON(<code>#ds-handoff-json</code>)에도 있습니다.</p>
    <h3>2-1. theme.css 변수 <small>${counts.theme}개 · 라이브러리가 실제로 쓰는 값</small></h3>
    ${themeTable()}
    <h3>2-2. 토큰 카탈로그 <small>${counts.catalog}개 · Figma 원본 이름 ↔ CSS 변수 ↔ 클래스, 기존·신규·수정 제안·제외</small></h3>
    ${catalogTable()}
    <h3>2-3. 화면 틀 컴포넌트 토큰 <small>${counts.frame}개 · 각 절 아래에도 있음</small></h3>
    ${FRAME.map((n) => `<h4>${FRAME_TITLE[n]} <small>--${{ header: 'hd', lnb: 'lnb', pageheader: 'ph', filterzone: 'fz', pagetabs: 'pt', footer: 'ft', form: 'fm', screen: 'scr' }[n]}-*</small></h4>${frameVarTable(n)}`).join('')}
  </section>
${sections}

  <section class="ho-sec" id="sec-json">
    <div class="ho-sec-head"><h2>부록. JSON</h2><code>script#ds-handoff-json</code></div>
    <p class="ho-lead">theme.css 변수 전체, 토큰 카탈로그 전체, 화면 틀 컴포넌트 토큰(DTCG)과 CSS 변수, 컴포넌트 목록, 동작이 들어 있습니다.</p>
  </section>
</main>
<script type="application/json" id="ds-handoff-json">
${JSON.stringify(tokensJson, null, 1).replace(/</g, '\\u003c')}
</script>
</body>
</html>
`;

  // ─────────────── 6. 누락 점검 ───────────────
  const usedClasses = new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)));
  const ignore = new Set(['dark']);
  const missing = allClasses.filter((c) => !usedClasses.has(c) && !ignore.has(c));
  const missingTheme = themeVars.filter(([n]) => !html.includes(`<code>${esc(n)}</code>`));
  const missingCatalog = catalog.filter((r) => !html.includes(`<code>${esc(r.name)}</code>`));
  const missingFrame = FRAME.flatMap((n) => frameVars[n].filter(([k]) => !html.includes(`<code>${esc(k)}</code>`)).map(([k]) => k));
  const missingSections = PAGES.filter((pg) => !html.includes(`id="sec-${pg.key}"`)).map((pg) => pg.key);
  const report = { missingClasses: missing, missingTheme: missingTheme.map(([n]) => n), missingCatalog: missingCatalog.map((r) => r.name), missingFrame, missingSections };
  const bad = Object.values(report).some((a) => a.length);
  if (bad) { console.error('누락:', JSON.stringify(report, null, 1)); await b.close(); process.exit(1); }

  writeFileSync(resolve(root, 'docs/handoff.html'), html);
  // 렌더링 확인: 콘솔 오류, 절 수
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/pretendard|ERR_/.test(m.text()) && errs.push(m.text()));
  await p.goto(pathToFileURL(resolve(root, 'docs/handoff.html')).href);
  const pageOverflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (pageOverflow > 1) { console.error(`페이지 가로 넘침 ${pageOverflow}px`); await b.close(); process.exit(1); }
  const n = await p.evaluate(() => ({ sections: document.querySelectorAll('.ho-sec').length, components: document.querySelectorAll('[data-component]').length, json: JSON.parse(document.getElementById('ds-handoff-json').textContent).catalog.length }));
  await b.close();
  if (errs.length) { console.error('오류:', errs); process.exit(1); }
  console.log(`docs/handoff.html 생성 (${Math.round(Buffer.byteLength(html) / 1024)} KB) · 절 ${n.sections} · data-component ${n.components} · theme 변수 ${counts.theme} · 카탈로그 ${counts.catalog} (JSON ${n.json}) · 화면 틀 변수 ${counts.frame} · 클래스 ${allClasses.length} 모두 사용`);
})();
