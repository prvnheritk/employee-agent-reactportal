import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { env } from './config/env';
import './index.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Could not find #root element in index.html');
}

const basename = env.publicBasePath === '/' ? undefined : env.publicBasePath.replace(/\/$/, '');

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter basename={basename}>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>,
);
