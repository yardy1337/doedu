// Справочник городов России (data/ru-cities.json → public/data/cities.json): [код, название, регион, ранг]
export type City = { code: string; name: string; region: string; rank: number };
let all: City[] | null = null;
let loading: Promise<City[]> | null = null;
const byCode = new Map<string, City>();

export function loadCities(): Promise<City[]> {
  if (all) return Promise.resolve(all);
  return (loading ??= fetch(`${import.meta.env.BASE_URL}data/cities.json`)
    .then((r) => r.json())
    .then((rows: [string, string, string, number][]) => {
      all = rows.map(([code, name, region, rank]) => ({ code, name, region, rank }));
      all.forEach((c) => byCode.set(c.code, c));
      return all;
    }));
}

const norm = (s: string) => s.trim().toLowerCase().replace(/ё/g, 'е').replace(/[-\s]+/g, ' ');
const ALIASES: Record<string, string> = {
  мск: 'c213', москва: 'c213', спб: 'c2', питер: 'c2', петербург: 'c2', 'санкт петербург': 'c2',
  екб: 'c54', нск: 'c65', новосиб: 'c65', нн: 'c23243', нижний: 'c23243',
};

export function suggest(q: string, limit = 8): City[] {
  if (!all) return [];
  const n = norm(q);
  if (!n) return all.slice(0, limit);
  const alias = ALIASES[n] ? byCode.get(ALIASES[n]) : undefined;
  const starts: City[] = [], has: City[] = [];
  for (const c of all) {
    const name = norm(c.name);
    if (name.startsWith(n)) starts.push(c);
    else if (n.length >= 3 && name.includes(n)) has.push(c);
    if (starts.length >= limit * 3) break;
  }
  return [...(alias ? [alias] : []), ...starts, ...has].filter((c, i, a) => a.indexOf(c) === i).slice(0, limit);
}

export function resolveCity(q: string): City | undefined {
  if (!all) return undefined;
  const n = norm(q);
  if (!n) return undefined;
  if (ALIASES[n]) return byCode.get(ALIASES[n]);
  return all.find((c) => norm(c.name) === n) ?? all.find((c) => norm(c.name).startsWith(n));
}
