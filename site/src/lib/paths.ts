// Все ссылки внутри сайта — от базового пути (/new/ на тестовом адресе, / после переключения)
export const BASE = import.meta.env.BASE_URL;
export const href = (p: string) => BASE + p.replace(/^\//, '');
export const searchHref = (from: string, to: string, date?: string) =>
  href(`?${new URLSearchParams({ from, to, ...(date ? { date } : {}) }).toString()}`) + '#results';
