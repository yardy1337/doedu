// Выкладка нового сайта в корень репозитория (GitHub Pages): заменяем только то, что даёт сборка.
// CNAME, robots.txt, sitemap.xml, og.png, about/, data/*.json воркера и worker/ не трогаем.
import { readFileSync, existsSync, rmSync, cpSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..', '..');
const DIST = join(here, '..', 'dist');

if (readFileSync(join(DIST, 'privacy/index.html'), 'utf8').includes('Проект документа.')) {
  throw new Error('Для публикации заполните PUBLIC_OWNER, PUBLIC_CONTACT_ADDRESS и PUBLIC_CONTACT_EMAIL.');
}

for (const name of readdirSync(DIST)) {
  const to = join(ROOT, name);
  if (name !== 'data') rmSync(to, { recursive: true, force: true }); // data/ — общая с воркером, только дописываем
  cpSync(join(DIST, name), to, { recursive: true });
}

// Тестовый адрес /new/ больше не нужен: ведём на главную
rmSync(join(ROOT, 'new'), { recursive: true, force: true });
mkdirSync(join(ROOT, 'new'));
writeFileSync(join(ROOT, 'new', 'index.html'), '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="https://doedu-russia.ru/"><meta http-equiv="refresh" content="0;url=/"><script>location.replace("/"+location.search+location.hash)</script><a href="/">Доеду</a>');
console.log('Выложено в корень:', readdirSync(DIST).join(', '));

// Архивные сборки ведут к актуальным страницам сайта.
for (let version = 2; version <= 8; version++) {
  const folder = join(ROOT, 'new' + version);
  if (!existsSync(folder)) continue;
  for (const file of readdirSync(folder, { recursive: true })) {
    if (!file.endsWith('index.html')) continue;
    const target = '/' + file.replaceAll('\\', '/').slice(0, -'index.html'.length);
    writeFileSync(join(folder, file), `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${target}"><a href="${target}">Доеду</a>`);
  }
}
