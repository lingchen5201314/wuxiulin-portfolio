import { useEffect, useRef } from 'react';

const RADIUS = 130;
const LIFT = 14;

/* 逐字交互标题：鼠标靠近时按距离变色并上浮，离开后平滑复位 */
export default function ContactTitle({ lines }) {
  const rootRef = useRef(null);
  const charsRef = useRef([]);

  useEffect(() => {
    const root = rootRef.current;
    const chars = charsRef.current.filter(Boolean);
    if (!root || !chars.length) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const pointer = { x: 0, y: 0, inside: false };
    const state = chars.map(() => ({ y: 0, v: 0, tint: 0 }));
    let raf = 0;
    let last = performance.now();

    const tick = now => {
      raf = 0;
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      let active = false;
      chars.forEach((node, i) => {
        const s = state[i];
        const r = node.getBoundingClientRect();
        let weight = 0;
        if (pointer.inside) {
          const dx = r.left + r.width / 2 - pointer.x;
          const dy = r.top + r.height / 2 - pointer.y;
          const dist = Math.hypot(dx, dy) / RADIUS;
          if (dist < 1) weight = (1 - dist * dist * (3 - 2 * dist)) * 0.95;
        }
        const target = -LIFT * weight;
        s.v += (180 * (target - s.y) - 19 * s.v) * dt;
        s.y += s.v * dt;
        s.tint += (weight - s.tint) * (1 - Math.exp(-dt * 14));
        if (Math.abs(s.tint - weight) > 0.004 || Math.abs(target - s.y) > 0.05 || Math.abs(s.v) > 0.05) {
          active = true;
        }
        node.style.translate = Math.abs(s.y) > 0.01 ? `0 ${s.y.toFixed(2)}px` : '';
        node.style.setProperty('--tint', s.tint.toFixed(3));
      });
      if (active) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onMove = e => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
      wake();
    };
    const onLeave = () => {
      pointer.inside = false;
      wake();
    };

    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      chars.forEach(node => {
        node.style.translate = '';
        node.style.setProperty('--tint', '0');
      });
    };
  }, [lines]);

  let index = 0;
  return (
    <h2 className="contact__title" ref={rootRef}>
      {lines.map((line, li) => (
        <div className="contact__title-line" key={li}>
          {line.map((part, pi) => (
            <span className={`contact__title-part${part.accent ? ' contact__title-accent' : ''}`} key={pi}>
              {Array.from(part.text).map((ch, ci) => (
                <span
                  className={`contact__char${ch === ' ' ? ' contact__char--space' : ''}`}
                  data-char={ch}
                  key={ci}
                  ref={el => (charsRef.current[index++] = el)}
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              ))}
            </span>
          ))}
          {li === lines.length - 1 ? (
            <svg className="contact__title-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 7l10 10M17 17H9m8 0V9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </div>
      ))}
    </h2>
  );
}
