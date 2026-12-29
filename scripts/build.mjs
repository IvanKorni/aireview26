import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';

const read = file => readFileSync(file, 'utf8').trim();
function sections(dir, suffix, count) {
  const files = readdirSync(dir).filter(name => name.endsWith(suffix)).sort();
  if (files.length !== count || files.some((name, i) => parseInt(name, 10) !== i + 1)) {
    throw Error(`Проверьте нумерацию в ${dir}. Ожидается файлов — ${count}.`);
  }
  return files.map(name => read(dir + '/' + name));
}

function article(markdown, index) {
  const n = index + 1;
  const extra = n === 19;
  const id = extra ? 'agents' : 'd' + n;
  const label = extra ? 'Дополнение · 28 декабря 2026' : String(n).padStart(2, '0') + '  /  Подробные данные';
  const topic = extra ? 't1' : 't' + n;
  const next = extra ? 'home' : n === 18 ? 'agents' : 'd' + (n + 1);
  const nextTitle = extra ? 'В начало →' : n === 18 ? 'Дополнение об агентах →' : 'Следующая тема →';
  const html = marked.parse(markdown, { gfm: false });
  const title = html.match(/^<h1>([^<>]+)<\/h1>/)?.[1];
  if (!title || html.split('<h1>').length !== 2) throw Error('Нужен один заголовок главы ' + n);
  const body = html
    .replace(/<h([1-4])>(.*?)<\/h\1>/g, (_, level, text) => {
      const tag = 'h' + (Number(level) + 1);
      const style = ['', '', 'h', 'sub', 'b'][level];
      return '<' + tag + (style ? ' class="piece ' + style + '"' : '') + '>' + text + '</' + tag + '>';
    })
    .replaceAll('<p>', '<p class="piece p">')
    .replaceAll('<a href="http', '<a target="_blank" rel="noopener noreferrer" href="http');
  return `<article class="extra" data-name="${title.replaceAll('"', '&quot;')}" id="${id}">
<header><b>${label}</b><a href="#${topic}">${extra ? 'Модели и ИИ-агенты' : 'К обзору темы'}</a></header>
${body}<footer><a href="#${topic}">${extra ? 'Обзор темы' : 'Краткий обзор'}</a> <a href="#toc">Содержание</a><a href="#${next}">${nextTitle}</a></footer>
</article>`;
}

const parts = {
  fonts: read('layout/fonts.css'),
  css: read('layout/report.css'),
  reader: read('layout/reader.js'),
  overview: sections('overview', '.html', 25).join('\n'),
  chapters: sections('chapters', '.md', 19).map(article).join('\n'),
};
const html = read('layout/template.html').replace(/{{(\w+)}}/g, (_, key) => {
  if (!Object.hasOwn(parts, key)) throw Error('Неизвестный блок ' + key);
  return parts[key];
});
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
if (new Set(ids).size !== ids.length) throw Error('Повторяется идентификатор раздела');
for (const [, ref] of html.matchAll(/\shref="#([^"]+)"/g)) {
  if (!ids.includes(ref)) throw Error('Нет раздела #' + ref);
}
const links = new Set([...html.matchAll(/href="(https?:[^"]+)"/g)].map(m => m[1]));
mkdirSync('dist', { recursive: true });
writeFileSync('dist/AI-2026-World-Review.html', html + '\n');
console.log('Готово dist/AI-2026-World-Review.html. Разных внешних адресов —', links.size);
