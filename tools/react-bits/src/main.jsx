import React from 'react';
import { createRoot } from 'react-dom/client';
import BlurText from './BlurText.jsx';
import ShinyText from './ShinyText.jsx';
import './islands.css';

/* Each island replaces the content of an element marked with data-rb.
   data-rb="heading": the element's text parts are re-rendered word by word (<em> parts stay gold italic).
   data-rb="shine":   the element's text gets a light sweep. */

function Heading({ parts }) {
  return (
    <div className="rb-heading">
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {p.br && <span className="rb-br" />}
          <BlurText
            text={p.text}
            className={'rb-line' + (p.em ? ' rb-em' : '')}
            delay={110}
            stepDuration={0.45}
            blur={9}
            distance={34}
            direction="bottom"
            threshold={0.25}
          />
        </React.Fragment>
      ))}
    </div>
  );
}

function readParts(el) {
  const parts = [];
  let br = false;
  el.childNodes.forEach(n => {
    if (n.nodeName === 'BR') { br = true; return; }
    const text = (n.textContent || '').trim();
    if (!text) return;
    parts.push({ text, em: n.nodeName === 'EM', br });
    br = false;
  });
  return parts;
}

function mount() {
  document.querySelectorAll('[data-rb="heading"]').forEach(el => {
    const parts = readParts(el);
    if (!parts.length) return;
    el.textContent = '';
    createRoot(el).render(<Heading parts={parts} />);
  });
  document.querySelectorAll('[data-rb="shine"]').forEach(el => {
    const text = (el.textContent || '').trim();
    if (!text) return;
    el.textContent = '';
    createRoot(el).render(
      <ShinyText text={text} color="#C9A44D" shineColor="#FFF4CF" speed={2.6} delay={4} shineWidth={44} softness={0.7} glow={0.6} />
    );
  });
  document.documentElement.classList.remove('rb-wait');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
