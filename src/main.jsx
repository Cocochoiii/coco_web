import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import './styles/responsive.css';
import './styles/prerender.css';
import './styles/numbers-elevated.css';

/* NOTE: StrictMode is intentionally omitted. Several effects imperatively create
   long-lived resources (the Three.js graph, canvas loops, the intro splash, Lenis),
   and StrictMode's dev double-invoke would mount/unmount those twice. All effects
   return proper cleanups, so this is purely a dev-time choice.

   Clean URLs (/work/aws-backbone) via BrowserRouter. Each route is also pre-rendered
   to static HTML at build time (see build/site-plugin.js), and vercel.json falls back
   to index.html for anything else. Old hash links (/#/work/x) are upgraded in place
   before the router reads the URL, so previously shared links keep working.
   In-page section anchors still work because nav clicks are handled in JS
   (scrollToTarget) and preventDefault. */
if (window.location.hash.startsWith('#/')) {
  window.history.replaceState(null, '', window.location.hash.slice(1) || '/');
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
