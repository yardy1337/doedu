import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import './index.css';
import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Shell } from './components/Shell';

// Фон: светлая карта в шапке главной (public/map.js) и ночная карта всей страницы в тёмной теме (public/night.js)
function map() {
  for (const f of ['map.js', 'night.js']) {
    const s = document.createElement('script');
    s.src = `${import.meta.env.BASE_URL}${f}`;
    s.defer = true;
    document.head.append(s);
  }
}

export function mount(App: ComponentType) {
  map();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Shell><App /></Shell>
    </StrictMode>,
  );
}
