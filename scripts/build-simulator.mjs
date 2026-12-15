// docs/simulator/index.html + docs/ds.css → docs/simulator/ui-simulator.html
// 파일 하나로 여는 UI Simulator. ds.css 를 본문에 넣는다. npm run docs 다음에 실행한다.
// 공개 저장소 보안 규칙: 전용 display 글꼴 이름은 넣지 않고 --font-display 를 본문 글꼴로 바꾼다(화면 인스펙터 「보고」 탭에 대체로 표시).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');

const displayFont = /--font-display:[^;]*;/;
const ds = read('docs/ds.css');
if (!displayFont.test(ds)) throw new Error('ds.css 에서 --font-display 선언을 찾을 수 없음');
const css = ds.replace(displayFont, '--font-display: var(--font-sans); /* UI Simulator: 전용 display 글꼴 대신 본문 글꼴 */');

const link = '<link rel="stylesheet" href="../ds.css">';
let page = read('docs/simulator/index.html');
if (!page.includes(link)) throw new Error(`docs/simulator/index.html 에 ${link} 가 없음`);
page = page.replace(link, () => `<style>\n${css}</style>`);
page = page.replace('<!doctype html>\n', '<!doctype html>\n<!-- 자동 생성 파일. docs/simulator/index.html 을 고친 뒤 npm run build(또는 npm run simulator)를 실행한다. -->\n');

writeFileSync(resolve(root, 'docs/simulator/ui-simulator.html'), page);
console.log(`docs/simulator/ui-simulator.html 생성 (${Math.round(page.length / 1024)} KB)`);
