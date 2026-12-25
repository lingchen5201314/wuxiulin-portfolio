/**
 * 轻量弹簧：给定起点/终点，算出一串带过冲的采样值，
 * 用来喂给 Web Animations API（模拟 JellyRadio 那种果冻回弹）。
 */
export function springTrack(from, to, { stiffness = 560, mass = 0.9, bounce = 0.26, duration = 620, frames = 26 } = {}) {
  const damping = 2 * Math.sqrt(stiffness * mass) * (1 - bounce);
  const dt = duration / 1000 / frames;
  let x = from;
  let v = 0;
  const values = [from];
  for (let i = 1; i <= frames; i++) {
    const a = (-stiffness * (x - to) - damping * v) / mass;
    v += a * dt;
    x += v * dt;
    values.push(x);
  }
  values[frames] = to;
  return values;
}

/** 把多条一维轨道合成 transform 关键帧 */
export function transformKeyframes(xs, sxs, sys) {
  const n = xs.length;
  const frames = new Array(n);
  for (let i = 0; i < n; i++) {
    frames[i] = {
      offset: i / (n - 1),
      transform: `translateX(${xs[i].toFixed(2)}px) scale(${sxs[i].toFixed(4)}, ${sys[i].toFixed(4)})`,
    };
  }
  return frames;
}

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
