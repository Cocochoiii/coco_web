import React, { Suspense, lazy, useEffect, useLayoutEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Home from '../pages/Home.jsx';

/* Case pages (and their six bespoke Three.js demos + backdrop engine) live in a
   separate chunk, so the landing page doesn't download them up front. The chunk
   is prefetched once the browser is idle, so opening a case still feels instant. */
const loadProjectDetail = () => import('../pages/ProjectDetail.jsx');
const ProjectDetail = lazy(loadProjectDetail);

/* Routed content.
   Entering a case page is intentionally calm: the page just swaps and the header +
   sections fade in naturally (see ProjectDetail) — no shared-element morph, which
   was being clipped by #build's overflow and felt stiff. Keying by pathname remounts
   the page so every entrance replays cleanly. We toggle `is-case` for the
   blueprint/spotlight backdrop, and jump scroll to the top on a normal change — but
   when returning home with a scrollTo target we leave scrolling to Home (it restores
   that section so you land back near the card you came from). */
export default function AnimatedRoutes() {
  const location = useLocation();

  useLayoutEffect(() => {
    document.body.classList.toggle('is-case', location.pathname.startsWith('/work/'));

    if (location.state && location.state.scrollTo) return; // Home restores it
    const lenis = window.__lenis;
    if (lenis && lenis.scrollTo) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [location.pathname, location.state]);

  // warm the case-page chunk when the main thread is idle
  useEffect(() => {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 2500));
    const cancel = window.cancelIdleCallback || clearTimeout;
    const id = idle(() => { loadProjectDetail().catch(() => {}); });
    return () => cancel(id);
  }, []);

  return (
    <Suspense fallback={<div className="route-loading" aria-busy="true" />}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/work/:slug" element={<ProjectDetail />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Suspense>
  );
}
