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

const mark = `<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="dm" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#F2C98B"/><stop offset=".5" stop-color="#E8B89A"/><stop offset="1" stop-color="#9CC9B4"/></linearGradient></defs><circle cx="16" cy="16" r="16" fill="#102824"/><path d="M8.5 21.5 13 13.5l6 5 4.5-8" stroke="url(#dm)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="8.5" cy="21.5" r="2.3" fill="#fff"/><circle cx="23.5" cy="10.5" r="2.3" fill="#CFE3D4"/></svg>`;
const header = `<header class="absolute inset-x-0 top-0 z-50"><div class="mx-auto flex h-[68px] max-w-page items-center justify-between px-5">
<a href="${BASE}" class="inline-flex items-center gap-2.5" aria-label="Доеду — на главную">${mark}<span class="font-head text-[21px] font-extrabold tracking-[-0.03em] text-night">доеду</span></a>
<nav aria-label="Разделы" class="flex items-center gap-2"><a href="${BASE}routes/" class="hidden px-3 text-[15px] font-medium text-text hover:text-night sm:inline">Направления</a><a href="${BASE}#search" class="btn-dark h-10 px-4 text-[14px]">Найти маршрут</a></nav></div></header>`;
const footer = `<footer class="border-t border-rule bg-paper pb-10 pt-12"><div class="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-5 text-[14px]">
<span class="text-dim">© ${new Date().getFullYear()} Доеду — все пути по России</span>
<nav class="flex flex-wrap gap-5"><a class="text-text hover:text-night" href="${BASE}">Поиск</a><a class="text-text hover:text-night" href="${BASE}routes/">Направления</a><a class="text-text hover:text-night" href="${BASE}account/">Личный кабинет</a><a class="text-text hover:text-night" href="${BASE}privacy/">Конфиденциальность</a></nav></div></footer>`;
const glow = `background-color:#F3E7CF;background-image:linear-gradient(90deg,rgba(255,255,255,.45),transparent 65%),radial-gradient(50% 70% at 12% 100%,#F2DDB0 0%,transparent 62%),radial-gradient(45% 70% at 42% 90%,#F2C98B 0%,transparent 60%),radial-gradient(45% 70% at 66% 40%,#E8B89A 0%,transparent 60%),radial-gradient(50% 80% at 92% 10%,#9CC9B4 0%,transparent 62%),radial-gradient(40% 60% at 96% 90%,#B7D9D0 0%,transparent 60%)`;

function page({ title, description, path, head, body, index = true }) {
  const robots = NOINDEX || !index ? '<meta name="robots" content="noindex">' : '';
  const canon = index ? `<link rel="canonical" href="${SITE}${path}"><meta property="og:url" content="${SITE}${path}">` : '';
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#F6F0E4">${robots}
<title>${esc(title)}</title>${description ? `<meta name="description" content="${esc(description)}"><meta property="og:description" content="${esc(description)}">` : ''}
<meta property="og:title" content="${esc(title)}">${canon}<meta property="og:image" content="${SITE}/og.png"><meta property="og:locale" content="ru_RU">
<link rel="icon" type="image/svg+xml" href="${BASE}favicon.svg"><link rel="stylesheet" href="${BASE}assets/${css}"></head>
<body>${header}
<main class="doc"><section class="relative overflow-hidden pb-20 pt-[120px]" style="${glow}"><div class="relative mx-auto max-w-page px-5">${head}</div>
<svg class="absolute inset-x-0 bottom-0 h-[48px] w-full" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110 L0 70 Q 720 -20 1440 70 L1440 110 Z" fill="#F6F0E4"/></svg></section>
<div class="mx-auto max-w-page px-5 pb-20 pt-4">${body}</div></main>
${footer}</body></html>`;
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
const privacy = parse(join(SRC, 'privacy', 'index.html'));
write('privacy', page({ ...privacy, path: '/privacy/', index: false }));
console.log(`Статические страницы: ${n} направлений + список + политика (css: ${css})`);
