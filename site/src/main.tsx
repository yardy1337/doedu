import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import './index.css';
import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Shell } from './components/Shell';

// Тёмные блоки с «галактикой частиц» (public/galaxy.js)
function background() {
  const s = document.createElement('script');
  s.src = `${import.meta.env.BASE_URL}galaxy.js`;
  s.defer = true;
  document.head.append(s);
}

export function mount(App: ComponentType) {
  background();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Shell><App /></Shell>
    </StrictMode>,
  );
}
