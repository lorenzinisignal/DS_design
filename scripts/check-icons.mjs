// docs/ 원본 HTML의 <symbol id="i-…">가 tailwind/icons/icons.svg 와 같은지 검사한다.
// 생성 파일(standalone, handoff, proposed)은 원본을 복사한 것이라 보지 않는다.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const symbolRe = /<symbol id="(i-[^"]+)"([^>]*)>([\s\S]*?)<\/symbol>/g;

const canon = new Map();
for (const m of readFileSync(resolve(root, 'tailwind/icons/icons.svg'), 'utf8').matchAll(symbolRe)) {
  canon.set(m[1], norm(m[2] + '|' + m[3]));
}
const files = execFileSync('git', ['ls-files', 'docs'], { cwd: root, encoding: 'utf8' })
  .split('\n').filter((f) => f.endsWith('.html') && !/standalone|handoff|proposed/.test(f));
const problems = [];
let count = 0;
for (const f of files) {
  const html = readFileSync(resolve(root, f), 'utf8');
  const defined = new Set();
  for (const m of html.matchAll(symbolRe)) {
    count++;
    defined.add(m[1]);
    if (!canon.has(m[1])) problems.push(`${f}: icons.svg에 없는 아이콘 ${m[1]}`);
    else if (canon.get(m[1]) !== norm(m[2] + '|' + m[3])) problems.push(`${f}: ${m[1]} 모양이 icons.svg와 다름`);
  }
  for (const [, id] of html.matchAll(/href="#(i-[a-z0-9-]+)"/g)) {
    if (!defined.has(id)) problems.push(`${f}: #${id}를 쓰지만 페이지에 symbol이 없음`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`아이콘 검사 통과: 원본 ${canon.size}종, 페이지 symbol ${count}개`);
