import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import './index.css';
import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Shell } from './components/Shell';

export function mount(App: ComponentType) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Shell><App /></Shell>
    </StrictMode>,
  );
}
