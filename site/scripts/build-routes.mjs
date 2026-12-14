// Статические страницы нового сайта: 154 направления, их список и политика конфиденциальности.
// Текст берём из страниц текущего сайта (../routes, ../privacy), оформление — новое.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// Тексты страниц — из сохранённых HTML старого сайта (site/source), чтобы пересборка не читала уже новые страницы
const SRC = join(here, '..', 'source');
const DIST = join(here, '..', 'dist');
const BASE = process.env.BASE || '/';
const NOINDEX = process.env.NOINDEX === '1';
const SITE = 'https://doedu-russia.ru';

// общий CSS сборки (шрифты + Tailwind) — самый большой .css в dist/assets
const css = readdirSync(join(DIST, 'assets')).filter((f) => f.endsWith('.css')).sort((a, b) => statSync(join(DIST, 'assets', b)).size - statSync(join(DIST, 'assets', a)).size)[0];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// внутренние ссылки старых страниц (/routes/…, /?from=…, /privacy/) → от базы нового сайта
const relink = (html) => html.replace(/href="\/(?!\/)/g, `href="${BASE}`);

const mark = `<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="dm" x1="0" y1="1" x2="1" y2="0"><stop offset="0" style="stop-color:var(--logo-a)"/><stop offset=".5" style="stop-color:var(--logo-b)"/><stop offset="1" style="stop-color:var(--logo-c)"/></linearGradient></defs><circle cx="16" cy="16" r="16" style="fill:var(--logo-bg)"/><path d="M8.5 21.5 13 13.5l6 5 4.5-8" stroke="url(#dm)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="8.5" cy="21.5" r="2.3" fill="#fff"/><circle cx="23.5" cy="10.5" r="2.3" style="fill:var(--logo-dot)"/></svg>`;
const header = `<header class="absolute inset-x-0 top-0 z-50"><div class="mx-auto flex h-[68px] max-w-page items-center justify-between px-5">
<a href="${BASE}" class="inline-flex items-center gap-2.5" aria-label="Доеду — на главную">${mark}<span class="font-head text-[21px] font-extrabold tracking-[-0.03em] text-night">доеду</span></a>
<nav aria-label="Разделы" class="flex items-center gap-2"><button type="button" data-theme-toggle aria-label="Сменить тему: светлая или тёмная" title="Светлая / тёмная тема" class="flex h-10 w-10 items-center justify-center rounded-full bg-card text-night ring-1 ring-rule"><svg class="dark:hidden" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg><svg class="hidden dark:block" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg></button><a href="${BASE}routes/" class="hidden px-3 text-[15px] font-medium text-text hover:text-night sm:inline">Направления</a><a href="${BASE}#search" class="btn-dark h-10 px-4 text-[14px]">Найти маршрут</a></nav></div></header>`;
const footer = `<footer class="border-t border-rule bg-paper/80 backdrop-blur-md pb-10 pt-12"><div class="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-5 text-[14px]">
<span class="text-dim">© ${new Date().getFullYear()} Доеду — все пути по России</span>
<nav class="flex flex-wrap gap-5"><a class="text-text hover:text-night" href="${BASE}">Поиск</a><a class="text-text hover:text-night" href="${BASE}routes/">Направления</a><a class="text-text hover:text-night" href="${BASE}account/">Личный кабинет</a><a class="text-text hover:text-night" href="${BASE}privacy/">Конфиденциальность</a><a href="${BASE}terms/">Условия использования</a></nav></div></footer>`;

function page({ title, description, path, head, body, index = true }) {
  const robots = NOINDEX || !index ? '<meta name="robots" content="noindex">' : '';
  const canon = index ? `<link rel="canonical" href="${SITE}${path}"><meta property="og:url" content="${SITE}${path}">` : '';
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#F7F5EF"><script src="${BASE}theme.js"></script>${robots}
<title>${esc(title)}</title>${description ? `<meta name="description" content="${esc(description)}"><meta property="og:description" content="${esc(description)}">` : ''}
<meta property="og:title" content="${esc(title)}">${canon}<meta property="og:image" content="${SITE}/og.png"><meta property="og:locale" content="ru_RU">
<link rel="icon" type="image/svg+xml" href="${BASE}favicon.svg"><link rel="stylesheet" href="${BASE}assets/${css}"></head>
<body>${header}
<main class="doc"><section data-map="still" class="relative overflow-hidden pb-20 pt-[120px]"><div class="relative mx-auto max-w-page px-5">${head}</div>
</section>
<div class="mx-auto max-w-page px-5 pb-20 pt-4">${body}</div></main>
${footer}<script src="${BASE}map.js" defer></script><script src="${BASE}night.js" defer></script></body></html>`;
}

function write(rel, html) {
  const dir = join(DIST, rel);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

function parse(file) {
  const s = readFileSync(file, 'utf8');
  const get = (re) => s.match(re)?.[1] ?? '';
  const main = get(/<main>([\s\S]*?)<\/main>/).replace(/<header>[\s\S]*?<\/header>/, '').replace(/<footer>[\s\S]*?<\/footer>/, '');
  const cut = main.search(/<h2>/);
  return {
    title: get(/<title>([\s\S]*?)<\/title>/).replace('| доеду', '| Доеду'),
    description: get(/<meta name="description" content="([^"]*)"/),
    head: relink(cut >= 0 ? main.slice(0, cut) : main),
    body: relink(cut >= 0 ? main.slice(cut) : ''),
  };
}

let n = 0;
const routesDir = join(SRC, 'routes');
for (const slug of readdirSync(routesDir)) {
  const f = join(routesDir, slug, 'index.html');
  if (!existsSync(f)) continue;
  const p = parse(f);
  write(`routes/${slug}`, page({ ...p, path: `/routes/${slug}/` }));
  n++;
}
const list = parse(join(routesDir, 'index.html'));
write('routes', page({ ...list, path: '/routes/' }));
const owner = process.env.PUBLIC_OWNER?.trim();
const address = process.env.PUBLIC_CONTACT_ADDRESS?.trim();
const email = process.env.PUBLIC_CONTACT_EMAIL?.trim();
const validEmail = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
function contactDetails() {
  if (owner && address && validEmail) {
    return `<p>${esc(owner)}. Адрес для обращений и место нахождения — ${esc(address)}. Электронная почта — ${esc(email)}.</p>`;
  }
  if (process.env.PUBLIC_SEARCH_ONLY === '1' && !email) {
    return '<p>«Доеду» — проект бесплатного поиска маршрутов. <a href="https://github.com/yardy1337/doedu" rel="noreferrer">Публичный репозиторий проекта</a>. Отдельный адрес для обращений пока не опубликован. Не размещайте персональные данные в открытом доступе.</p>';
  }
  if (validEmail && process.env.PUBLIC_SEARCH_ONLY === '1') {
    return `<p>Для обращений по работе сайта и обработке данных свяжитесь с командой «Доеду» по адресу ${esc(email)}.</p>`;
  }
  return '<p role="status">Проект документа. Перед публикацией требуется указать владельца и контакты для обращений.</p>';
}
for (const name of ['privacy', 'terms']) {
  const doc = parse(join(SRC, name, 'index.html'));
  doc.body = doc.body.replace('<!-- owner -->', contactDetails);
  write(name, page({ ...doc, path: `/${name}/`, index: false }));
}
console.log(`Статические страницы: ${n} направлений + список + политика (css: ${css})`);
