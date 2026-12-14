import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import * as api from './api';
import type { Favorite, SearchQuery, User } from './types';

type Ctx = {
  user: User | null | undefined; // undefined — ещё проверяем
  favorites: Favorite[];
  refresh: () => Promise<void>;
  setUser: (u: User | null) => void;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (search: SearchQuery) => Promise<'added' | 'removed'>;
};
const AccountCtx = createContext<Ctx | null>(null);

export const favId = (search: SearchQuery) => JSON.stringify([search.from, search.to, search.date]);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const refresh = useCallback(async () => {
    const u = await api.me().catch(() => null);
    setUser(u);
    setFavorites(u ? await api.listFavorites().catch(() => []) : []);
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const isFavorite = (id: string) => favorites.some((f) => f.id === id);
  const toggleFavorite = async (search: SearchQuery) => {
    const id = favId(search);
    if (isFavorite(id)) {
      await api.removeFavorite(id);
      setFavorites((f) => f.filter((x) => x.id !== id));
      return 'removed' as const;
    }
    await api.addFavorite(id, search);
    setFavorites((f) => [{ id, created: new Date().toISOString(), route: null, search }, ...f]);
    return 'added' as const;
  };
  return (
    <AccountCtx.Provider value={{ user, favorites, refresh, setUser: (u) => { setUser(u); if (!u) setFavorites([]); }, isFavorite, toggleFavorite }}>
      {children}
    </AccountCtx.Provider>
  );
}
export function useAccount() {
  const c = useContext(AccountCtx);
  if (!c) throw new Error('useAccount вне AccountProvider');
  return c;
}
