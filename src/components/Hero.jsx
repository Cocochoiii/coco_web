import React, { useEffect, useRef } from 'react';
import { HERO_WORDS, SPLINE, PROFILE, LINKS } from '../data/content.js';
import SplineScene from './SplineScene.jsx';
import '../styles/hero-status.css';

/* #home — left name block, right "I build {rotating word}", scroll cue, and the
   home Spline character. The rotator mutates the .rot node directly (add .out,
   swap text after 400ms, remove .out) to match the original transition exactly.
   Under the rotator: one plain sentence saying who this is and at what level,
   plus the two actions a recruiter actually wants (résumé, email). */
export default function Hero() {
  const rotRef = useRef(null);

  useEffect(() => {
    const rot = rotRef.current;
    if (!rot) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let ri = 0;
    let swapTimer = null;
    const id = setInterval(() => {
      ri = (ri + 1) % HERO_WORDS.length;
      if (reduce) { rot.textContent = HERO_WORDS[ri]; return; }
      rot.classList.add('out');
      swapTimer = setTimeout(() => {
        rot.textContent = HERO_WORDS[ri];
        rot.classList.remove('out');
      }, 400);
    }, 2600);

    return () => { clearInterval(id); if (swapTimer) clearTimeout(swapTimer); };
  }, []);

  return (
    <section className="section" id="home" aria-label="Home">
      <div className="stage">
        <div className="scene-box scene-wrap">
          <SplineScene url={SPLINE.home} />
        </div>
      </div>
      <div className="left">
        <div className="hello">Hello! I'm</div>
        <h1>{PROFILE.first}<br />{PROFILE.last}</h1>
      </div>
      <div className="right">
        <div className="lead">I build</div>
        <div className="rot" id="rotWord" ref={rotRef} aria-live="off">{HERO_WORDS[0]}</div>
        <div className="hero-status">
          <p className="hero-status__line">{PROFILE.heroLine}</p>
          <p className="hero-status__open"><i className="hero-status__dot" aria-hidden="true" />{PROFILE.status}</p>
          <div className="hero-status__cta">
            <a className="hero-cta hero-cta--primary" href={LINKS.resume} target="_blank" rel="noopener">Résumé (PDF)</a>
            <a className="hero-cta" href={`mailto:${LINKS.email}`}>Email me</a>
          </div>
        </div>
      </div>
      <div className="scrollcue">scroll ↓</div>
    </section>
  );
}
