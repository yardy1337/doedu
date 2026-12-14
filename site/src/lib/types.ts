// Формат ответа API поиска (worker/src/index.ts)
export type Mode = 'air' | 'train' | 'bus';
export type Station = { code: string; title: string; city: string };
export type Fare = { type: string; price: number };
export type TripLeg = {
  kind: 'trip'; id: string; from: Station; to: Station; departure: string; arrival: string; duration: number;
  transportType: Mode; operator: string; service: string; vehicle?: string; price: number | null; priceApprox: boolean;
  priceEstimated?: boolean; buyUrl: string; fares?: Fare[]; adLabel?: string; buyLabel?: string;
};
export type TransitLeg = {
  kind: 'transit'; id: string; city: string; from: Station; to: Station; price?: number; priceEstimated?: boolean;
  duration?: number; operator?: string;
};
export type Leg = TripLeg | TransitLeg;
export type PriceStatus = 'exact' | 'approx' | 'estimate' | 'partial' | 'none';
export type Route = {
  id: string; legs: Leg[]; departure: string; arrival: string; duration: number; price: number | null;
  priceStatus: PriceStatus; transfers: number; modes: Mode[];
};
export type SearchMeta = {
  from: { code: string; title: string }; to: { code: string; title: string }; date: string;
  calculatedAt?: string; banner?: string; blablacarUrl?: string; notice?: string;
};
export type SearchResult = { routes: Route[]; meta: SearchMeta };
export type SearchQuery = { from: string; to: string; date: string };
export type User = { id: string; email: string; name: string; created: string; admin?: boolean };
export type Favorite = { id: string; created: string; route: Route | null; search: SearchQuery | null };
export type Announcement = { text: string; level: 'info' | 'warning'; updated: string };
