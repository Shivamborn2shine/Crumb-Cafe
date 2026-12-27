import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './app/App';
import { I18nProvider } from './i18n/I18n';
import { TrayProvider } from './lib/tray';
import '@fontsource-variable/grandstander';
import '@fontsource/hind/400.css';
import '@fontsource/hind/500.css';
import '@fontsource/hind/600.css';
import '@fontsource/hind/700.css';
import './styles/index.css';

// The single-file preview (npm run build:preview) is opened from places without real URLs, so it routes in memory.
const Router = import.meta.env.MODE === 'single' ? MemoryRouter : BrowserRouter;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Router>
      <MotionConfig reducedMotion="user">
        <I18nProvider>
          <TrayProvider>
            <App />
          </TrayProvider>
        </I18nProvider>
      </MotionConfig>
    </Router>
  </React.StrictMode>,
);
