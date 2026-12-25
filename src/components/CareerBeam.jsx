'use client';

import { useEffect, useRef } from 'react';

const TAU = Math.PI * 2;
const BLEED = 48;
const HEAD = [79, 102, 242];
const TAIL = [22, 224, 231];
const WHITE = [255, 255, 255];
const SWEEP = 1.5;
const LOOP = 6;
const TAIL_LEN = 130;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${clamp(a, 0, 1).toFixed(3)})`;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export default function CareerBeam() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!root || !canvas || !ctx) return undefined;

    const bar = root.querySelector('.career__bar');
    const stars = Array.from(root.querySelectorAll('.career__star'));
    if (!bar) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const state = {
      w: 0,
      dpr: 1,
      t: 0,
      last: 0,
      raf: 0,
      running: false,
      hit: new Set(),
      dust: [],
      flashes: []
    };
    let alive = true;
    let resizePending = false;
    let loopTimer = 0;
    let visible = false;

    const measure = () => {
      const cr = root.getBoundingClientRect();
      const br = bar.getBoundingClientRect();
      state.w = Math.round(cr.width);
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(state.w * state.dpr));
      canvas.height = Math.max(1, Math.round(BLEED * 2 * state.dpr));
      canvas.style.height = `${BLEED * 2}px`;
      canvas.style.top = `${br.bottom - cr.top - BLEED}px`;
      state.starXs = stars.map(s => {
        const r = s.getBoundingClientRect();
        return r.left - cr.left + r.width / 2;
      });
    };

    const spawnDust = (x, y) => {
      if (state.dust.length > 40) return;
      for (let i = 0; i < 2; i++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 14 + Math.random() * 34;
        state.dust.push({
          x,
          y,
          vx: Math.cos(angle) * speed - 8,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: 0.35 + Math.random() * 0.45,
          size: 0.6 + Math.random() * 0.9,
          seed: Math.random() * TAU
        });
      }
    };

    const popStar = index => {
      const star = stars[index];
      if (!star) return;
      star.classList.remove('is-lit');
      void star.offsetWidth;
      star.classList.add('is-lit');
      window.setTimeout(() => star.classList.remove('is-lit'), 760);
      state.flashes.push({ x: state.starXs[index], age: 0 });
    };

    const stroke = (x1, y1, x2, y2, width, style) => {
      ctx.lineWidth = width;
      ctx.strokeStyle = style;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    const render = (x, y, p) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      const fade = Math.min(1, p * 8, (1 - p) * 8 + 0.25);
      const length = TAIL_LEN * Math.min(1, p * 6);

      // 拖尾：青色尾 -> 蓝色头，带柔光
      const steps = 40;
      let px = x;
      for (let i = 1; i <= steps; i++) {
        const nx = x - (length * i) / steps;
        const u = 1 - (i - 0.5) / steps;
        const tone = mix(TAIL, HEAD, u);
        const alpha = u * u * fade;
        stroke(px, y, nx, y, 2 + 7 * alpha, rgba(tone, alpha * 0.18));
        stroke(px, y, nx, y, 1.6, rgba(tone, alpha * 0.9));
        px = nx;
      }

      // 星芒光晕
      const reach = 38;
      const bloom = ctx.createRadialGradient(x, y, 0, x, y, reach);
      bloom.addColorStop(0, rgba(WHITE, 0.95 * fade));
      bloom.addColorStop(0.18, rgba(HEAD, 0.65 * fade));
      bloom.addColorStop(0.5, rgba(HEAD, 0.18 * fade));
      bloom.addColorStop(1, rgba(HEAD, 0));
      ctx.fillStyle = bloom;
      ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2);

      const spike = 11 * fade;
      const h = ctx.createLinearGradient(x - spike, y, x + spike, y);
      h.addColorStop(0, rgba(TAIL, 0));
      h.addColorStop(0.5, rgba(WHITE, 0.9 * fade));
      h.addColorStop(1, rgba(TAIL, 0));
      stroke(x - spike, y, x + spike, y, 1, h);
      const v = ctx.createLinearGradient(x, y - spike, x, y + spike);
      v.addColorStop(0, rgba(TAIL, 0));
      v.addColorStop(0.5, rgba(WHITE, 0.9 * fade));
      v.addColorStop(1, rgba(TAIL, 0));
      stroke(x, y - spike, x, y + spike, 1, v);

      // 星星被点亮时的爆闪
      state.flashes.forEach(f => {
        const left = 1 - f.age / 0.5;
        if (left <= 0) return;
        const r = 8 + (1 - left) * 22;
        const g = ctx.createRadialGradient(f.x, y, 0, f.x, y, r);
        g.addColorStop(0, rgba(WHITE, 0.85 * left));
        g.addColorStop(0.35, rgba(TAIL, 0.55 * left));
        g.addColorStop(1, rgba(TAIL, 0));
        ctx.fillStyle = g;
        ctx.fillRect(f.x - r, y - r, r * 2, r * 2);
      });

      // 火花粒子
      state.dust.forEach(mote => {
        const left = 1 - mote.age / mote.life;
        const shimmer = 0.5 + 0.5 * Math.sin(state.t * 20 + mote.seed);
        ctx.fillStyle = rgba(mix(TAIL, WHITE, 0.55), left * shimmer * 0.85);
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.size * (0.6 + 0.4 * left), 0, TAU);
        ctx.fill();
      });
    };

    const frame = now => {
      state.raf = 0;
      if (resizePending) {
        resizePending = false;
        measure();
      }
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - state.last) / 1000));
      state.last = now;
      state.t += dt;
      const p = Math.min(1, state.t / SWEEP);
      const x = -30 + p * (state.w + 60);
      const y = BLEED;

      (state.starXs || []).forEach((sx, i) => {
        if (!state.hit.has(i) && x >= sx) {
          state.hit.add(i);
          popStar(i);
          spawnDust(sx, y);
        }
      });
      if (p < 0.98 && Math.random() > 0.35) spawnDust(x, y);

      for (let i = state.dust.length - 1; i >= 0; i--) {
        const m = state.dust[i];
        m.age += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.vx *= Math.exp(-dt * 2.4);
        m.vy *= Math.exp(-dt * 2.4);
        if (m.age >= m.life) state.dust.splice(i, 1);
      }
      for (let i = state.flashes.length - 1; i >= 0; i--) {
        state.flashes[i].age += dt;
        if (state.flashes[i].age >= 0.5) state.flashes.splice(i, 1);
      }

      render(x, y, p);
      if (p < 1 || state.dust.length || state.flashes.length) {
        state.raf = requestAnimationFrame(frame);
      } else {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        state.running = false;
      }
    };

    const play = () => {
      if (reduce || state.running) return;
      measure();
      state.t = 0;
      state.hit.clear();
      state.dust.length = 0;
      state.flashes.length = 0;
      state.running = true;
      state.last = performance.now();
      cancelAnimationFrame(state.raf);
      state.raf = requestAnimationFrame(frame);
    };

    const startLoop = () => {
      if (loopTimer || reduce) return;
      loopTimer = window.setInterval(() => {
        if (visible) play();
      }, LOOP * 1000);
    };
    const stopLoop = () => {
      window.clearInterval(loopTimer);
      loopTimer = 0;
    };

    const onEnter = () => play();
    const ro = new ResizeObserver(() => {
      resizePending = true;
    });
    ro.observe(root);
    const io = new IntersectionObserver(
      entries => {
        visible = entries.some(e => e.isIntersecting);
        if (visible) {
          play();
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(bar);
    bar.addEventListener('pointerenter', onEnter);
    measure();

    return () => {
      alive = false;
      stopLoop();
      cancelAnimationFrame(state.raf);
      ro.disconnect();
      io.disconnect();
      bar.removeEventListener('pointerenter', onEnter);
      stars.forEach(s => s.classList.remove('is-lit'));
    };
  }, []);

  return <canvas ref={canvasRef} className="career__beam" aria-hidden="true" />;
}
