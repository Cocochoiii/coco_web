import React from 'react';
import { ABOUT, SPLINE } from '../data/content.js';
import SplineScene from './SplineScene.jsx';
import ContactDock from './Contact.jsx';
import useReveal from '../hooks/useReveal.js';
import '../styles/contact-fig.css';
import '../styles/about-contact.css';

/* #about — the closing section. About and Contact used to be two sections with
   the same headline; now they're one:
     top    — the story (left) + the character from the old Contact row (right)
     line   — a full-width horizon the character stands on
     below  — how to reach me (ContactDock, id="contact" so the CONTACT nav lands there)
   The paragraph keeps its hand-placed highlight spans (bespoke copy, not auto-highlighted).
   The old failover demo (FailoverDemo.jsx + lib/failoverNet.js) stays in the repo, unused. */
export default function About() {
  const textRef = useReveal();

  return (
    <section className="section" id="about" aria-label="About me and contact">
      <div className="wrap ac">
        <div className="ac-top">
          <div className="about-text reveal r-left" ref={textRef}>
            <div className="eyebrow">About me</div>
            <h2>Software engineer for systems that <span className="u">stay up under load.</span></h2>
            <p>
              I build <span className="hl hl-tech">distributed systems and network infrastructure</span>{' '}
              &mdash; most recently as an SDE intern on Amazon&rsquo;s{' '}
              <span className="hl hl-tech">AWS Global Backbone</span>, where I turned a high-level proposal into the
              lab that scale-tests the backbone&rsquo;s traffic-engineering controller. Before that: data and backend
              engineering at <span className="hl hl-org">Audi, Mars and WPP</span> across Beijing and Hong Kong, and
              research on coding agents that know when to ask. I&rsquo;m finishing an{' '}
              <span className="hl hl-org">M.S. in Computer Science at Northeastern</span>{' '}
              (<span className="hl hl-num">GPA 3.71, May 2027</span>). I started in business and film, so I care as
              much about how a system reads as how it runs.
            </p>
            <div className="facts">
              {ABOUT.facts.map((f) => (
                <span className="fact" key={f}>{f}</span>
              ))}
            </div>
            <ul className="principles">
              {ABOUT.principles.map((p) => (
                <li key={p.b}><b>{p.b}</b> {p.t}</li>
              ))}
            </ul>
          </div>

          <div className="contact__fig" aria-hidden="true">
            <SplineScene url={SPLINE.about} />
          </div>
        </div>

        <ContactDock />
      </div>
    </section>
  );
}
