// docs/ 원본 HTML의 <symbol id="i-…">가 tailwind/icons/icons.svg 와 같은지 검사한다.
// 생성 파일(standalone, handoff, proposed)은 원본을 복사한 것이라 보지 않는다.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const norm = (s) => s.replace(/\s+/g, ' ').trim();
// 속성 순서와 따옴표 종류에 관계없이 찾는다
const symbolRe = /<symbol\b([^>]*)>([\s\S]*?)<\/symbol>/gi;
const idRe = /(?:^|\s)id\s*=\s*(["'])(.*?)\1/i;
const useRe = /<use\b[^>]*?\s(?:xlink:)?href\s*=\s*(["'])#(.*?)\1/gi;
// id를 뺀 속성은 이름순으로 정렬하고 따옴표를 맞춰 비교한다
const attrRe = /([\w:-]+)\s*=\s*(["'])(.*?)\2/g;
const attrs = (src) => [...src.matchAll(attrRe)].filter((a) => a[1].toLowerCase() !== 'id')
  .map((a) => `${a[1]}="${a[3]}"`).sort().join(' ');
const symbols = (text) => [...text.matchAll(symbolRe)].map((m) => {
  const id = m[1].match(idRe)?.[2];
  return id && { id, shape: attrs(m[1]) + '|' + norm(m[2]) };
}).filter((x) => x && x.id.startsWith('i-'));

const canon = new Map();
for (const { id, shape } of symbols(readFileSync(resolve(root, 'tailwind/icons/icons.svg'), 'utf8'))) canon.set(id, shape);
const files = execFileSync('git', ['ls-files', 'docs'], { cwd: root, encoding: 'utf8' })
  .split('\n').filter((f) => f.endsWith('.html') && !/standalone|handoff|proposed/.test(f));
const problems = [];
let count = 0;
for (const f of files) {
  const html = readFileSync(resolve(root, f), 'utf8');
  const defined = new Set();
  for (const { id, shape } of symbols(html)) {
    count++;
    defined.add(id);
    if (!canon.has(id)) problems.push(`${f}: icons.svg에 없는 아이콘 ${id}`);
    else if (canon.get(id) !== shape) problems.push(`${f}: ${id} 모양이 icons.svg와 다름`);
  }
  for (const [, , id] of html.matchAll(useRe)) {
    if (id.startsWith('i-') && !defined.has(id)) problems.push(`${f}: #${id}를 쓰지만 페이지에 symbol이 없음`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`아이콘 검사 통과: 원본 ${canon.size}종, 페이지 symbol ${count}개`);
