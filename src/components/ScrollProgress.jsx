import { useRef, useState } from 'react';
import useRafScroll from '../hooks/useRafScroll.js';
import '../styles/scroll-progress.css';

/* Top progress bar.
   Where the browser supports CSS scroll-driven animations (Baseline since Oct 2026:
   Chrome/Edge 115, Safari 26, Firefox 159) the bar is animated by the compositor —
   no scroll listener, no main-thread work. Older browsers, and reduced-motion users
   (whose global `animation:none` rule would freeze it), keep the JS width fallback. */
function canUseScrollTimeline() {
  if (typeof window === 'undefined' || !window.CSS || !CSS.supports) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return CSS.supports('animation-timeline: scroll()');
}

export default function ScrollProgress() {
  const ref = useRef(null);
  const [native] = useState(canUseScrollTimeline);

  useRafScroll(() => {
    if (native) return;
    const bar = ref.current;
    if (!bar) return;
    const y = window.scrollY || window.pageYOffset || 0;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (docH > 0 ? (y / docH) * 100 : 0) + '%';
  });

  return <div className={native ? 'progress progress--timeline' : 'progress'} id="progress" ref={ref} aria-hidden="true" />;
}
