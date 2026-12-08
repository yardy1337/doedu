import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import './index.css';
import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Shell } from './components/Shell';

// Рисунок рельефа в шапке главной (public/map.js)
function map() {
  const s = document.createElement('script');
  s.src = `${import.meta.env.BASE_URL}map.js`;
  s.defer = true;
  document.head.append(s);
}

export function mount(App: ComponentType) {
  map();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Shell><App /></Shell>
    </StrictMode>,
  );
}
