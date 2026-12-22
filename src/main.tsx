import React from 'react';
import { createRoot } from 'react-dom/client';

import './web/global.css';
import App from './App';
import { store } from './Redux/store';
import { setHydratedSession } from './Redux/userSlice';
import { readStoredSessionSync } from './Utilities/Storage';

// Restore the saved login before the first render, so a refreshed or bookmarked page
// opens directly (the app does this on its Splash screen).
store.dispatch(setHydratedSession(readStoredSessionSync()));

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
