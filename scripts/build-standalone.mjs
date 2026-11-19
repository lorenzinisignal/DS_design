// docs/proposed.html + CSS → docs/standalone.html
// 파일 하나로 끝나는 미리보기. 다운로드해서 더블클릭하면 열리고,
// 버튼으로 현재 토큰 값과 수정 제안을 번갈아 봅니다.
// ds.css 가 있어야 하므로 npm run docs 다음에 실행합니다.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');

const ds = read('docs/ds.css');
// `:root` → `:root.proposed` 로 범위를 좁혀, 클래스를 켤 때만 제안값이 적용되게 한다
const overlay = read('docs/proposed.css').replace(':root {', ':root.proposed {');

const swap = (s, from, to) => {
  if (!s.includes(from)) throw new Error(`docs/proposed.html 이 바뀌어 standalone 을 만들 수 없음: ${from.slice(0, 60)}`);
  return s.replace(from, to);
};
const cut = (s, a, b, to) => {
  const i = s.indexOf(a), j = s.indexOf(b);
  if (i < 0 || j < 0) throw new Error(`마커를 찾을 수 없음: ${a} / ${b}`);
  return s.slice(0, i) + to + s.slice(j + b.length);
};

let page = read('docs/proposed.html');

page = swap(page, '<!-- 자동 생성 파일. docs/index.html 을 고친 뒤 npm run tokens 를 실행한다. -->\n  <title>2026 DS · 수정 제안 적용 미리보기</title>',
  '<!-- 자동 생성 파일. npm run build 로 다시 만든다. -->\n  <title>2026 DS · 토큰 미리보기 (현재 값 / 수정 제안)</title>');

// 바깥에서 불러오는 스타일시트를 전부 본문에 넣는다. 인터넷 없이, 파일 하나로 열리게.
page = swap(page,
  '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard-gov/dist/web/static/pretendard-gov.css">\n  <link rel="stylesheet" href="./ds.css">\n  <link rel="stylesheet" href="./proposed.css">',
  `<style>${ds}</style>\n  <style>${overlay}</style>`);

page = swap(page, '<span class="badge badge-warning">수정 제안 적용 · 라이브러리 미반영</span>\n        <a class="btn btn-secondary btn-sm" href="./index.html">현재 토큰 값 화면 보기</a>',
  '<span class="badge badge-success" id="mode">현재 토큰 값</span>\n        <button type="button" class="btn btn-brand btn-sm" id="toggle" aria-pressed="false">수정 제안 적용해 보기</button>');

page = cut(page, '<!-- banner:start -->', '<!-- banner:end -->', `<div class="alert" id="banner">
      <p class="text-label-lg">오른쪽 위 버튼으로 <strong>현재 토큰 값</strong>과 <strong>명암비 수정 제안을 적용한 모습</strong>을 번갈아 봅니다.</p>
      <p class="text-label-md">지금은 저장소에 정의된 현재 값입니다. 수정 제안은 라이브러리에 반영돼 있지 않습니다. 아래 표가 바뀌는 항목 전체입니다.</p>
    </div>`);

page = swap(page, '</body>', `  <script>
    const root = document.documentElement, btn = document.getElementById('toggle');
    const mode = document.getElementById('mode'), banner = document.getElementById('banner');
    btn.addEventListener('click', () => {
      const on = root.classList.toggle('proposed');
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? '현재 토큰 값 보기' : '수정 제안 적용해 보기';
      mode.textContent = on ? '수정 제안 적용 · 라이브러리 미반영' : '현재 토큰 값';
      mode.className = on ? 'badge badge-warning' : 'badge badge-success';
      banner.className = on ? 'alert alert-warning' : 'alert';
      banner.lastElementChild.textContent = on
        ? '지금은 수정 제안을 적용한 모습입니다. 라이브러리에는 반영돼 있지 않습니다. 아래 표가 바뀌는 항목 전체입니다.'
        : '지금은 저장소에 정의된 현재 값입니다. 수정 제안은 라이브러리에 반영돼 있지 않습니다. 아래 표가 바뀌는 항목 전체입니다.';
    });
  </script>
</body>`);

writeFileSync(resolve(root, 'docs/standalone.html'), page);
const kb = Math.round(Buffer.byteLength(page) / 1024);
console.log(`docs/standalone.html 생성 (${kb} KB, 파일 하나로 열림)`);

// 고밀도 업무 화면 예시도 파일 하나로 만든다. 수정 제안 전환은 넣지 않는다(현재 토큰 값만).
const denseFrom = '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard-gov/dist/web/static/pretendard-gov.css">\n  <link rel="stylesheet" href="./ds.css">';
let dense = read('docs/dense.html');
if (!dense.includes(denseFrom)) throw new Error('docs/dense.html 의 스타일시트 줄이 바뀌어 standalone 을 만들 수 없음');
dense = dense.replace(denseFrom, () => `<!-- 자동 생성 파일. docs/dense.html 을 고친 뒤 npm run build 로 다시 만든다. -->\n  <style>${ds}</style>`);
writeFileSync(resolve(root, 'docs/dense.standalone.html'), dense);
console.log(`docs/dense.standalone.html 생성 (${Math.round(Buffer.byteLength(dense) / 1024)} KB)`);

// Header 미리보기도 파일 하나로 만든다 (tailwind/header/header.css 는 docs.css 를 거쳐 ds.css 에 들어 있다).
let header = read('docs/header.html');
if (!header.includes(denseFrom)) throw new Error('docs/header.html 의 스타일시트 줄이 바뀌어 standalone 을 만들 수 없음');
header = header.replace(denseFrom, () => `<!-- 자동 생성 파일. docs/header.html 을 고친 뒤 npm run build 로 다시 만든다. -->\n<style>${ds}</style>`);
writeFileSync(resolve(root, 'docs/header.standalone.html'), header);
console.log(`docs/header.standalone.html 생성 (${Math.round(Buffer.byteLength(header) / 1024)} KB)`);

// LNB 미리보기도 파일 하나로 만든다 (tailwind/lnb/lnb.css 는 docs.css 를 거쳐 ds.css 에 들어 있다).
let lnb = read('docs/lnb.html');
if (!lnb.includes(denseFrom)) throw new Error('docs/lnb.html 의 스타일시트 줄이 바뀌어 standalone 을 만들 수 없음');
lnb = lnb.replace(denseFrom, () => `<!-- 자동 생성 파일. docs/lnb.html 을 고친 뒤 npm run build 로 다시 만든다. -->\n<style>${ds}</style>`);
writeFileSync(resolve(root, 'docs/lnb.standalone.html'), lnb);
console.log(`docs/lnb.standalone.html 생성 (${Math.round(Buffer.byteLength(lnb) / 1024)} KB)`);

// 화면 틀 컴포넌트 미리보기도 파일 하나로 만든다 (CSS 는 docs.css 를 거쳐 ds.css 에 들어 있다).
for (const name of ['pageheader', 'footer', 'form', 'screen', 'screen-dense']) {
  let page = read(`docs/${name}.html`);
  if (!page.includes(denseFrom)) throw new Error(`docs/${name}.html 의 스타일시트 줄이 바뀌어 standalone 을 만들 수 없음`);
  page = page.replace(denseFrom, () => `<!-- 자동 생성 파일. docs/${name}.html 을 고친 뒤 npm run build 로 다시 만든다. -->\n<style>${ds}</style>`);
  writeFileSync(resolve(root, `docs/${name}.standalone.html`), page);
  console.log(`docs/${name}.standalone.html 생성 (${Math.round(Buffer.byteLength(page) / 1024)} KB)`);
}
