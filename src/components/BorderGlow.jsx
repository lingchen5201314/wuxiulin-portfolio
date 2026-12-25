import { useCallback, useEffect, useRef } from "react";
import "../styles/border-glow.css";

/**
 * 边缘发光卡片（改造自 React Bits 的 BorderGlow）。
 * 与原始组件的差别：这里直接把最外层渲染成 <a>，这样整张卡仍然是可点击的链接，
 * 不用再套一层 div；指针靠近边缘时才亮起一条贴着边框的冷光。
 */

function parseHSL(hslStr) {
  const match = hslStr.match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/);
  if (!match) return { h: 40, s: 80, l: 80 };
  return { h: parseFloat(match[1]), s: parseFloat(match[2]), l: parseFloat(match[3]) };
}

function buildGlowVars(glowColor, intensity) {
  const { h, s, l } = parseHSL(glowColor);
  const base = `${h}deg ${s}% ${l}%`;
  const opacities = [100, 60, 50, 40, 30, 20, 10];
  const keys = ["", "-60", "-50", "-40", "-30", "-20", "-10"];
  const vars = {};
  for (let i = 0; i < opacities.length; i++) {
    vars[`--glow-color${keys[i]}`] = `hsl(${base} / ${Math.min(opacities[i] * intensity, 100)}%)`;
  }
  return vars;
}

const GRADIENT_POSITIONS = ["80% 55%", "69% 34%", "8% 6%", "41% 38%", "86% 85%", "82% 18%", "51% 4%"];
const GRADIENT_KEYS = [
  "--gradient-one",
  "--gradient-two",
  "--gradient-three",
  "--gradient-four",
  "--gradient-five",
  "--gradient-six",
  "--gradient-seven",
];
const COLOR_MAP = [0, 1, 2, 0, 1, 2, 1];

function buildGradientVars(colors) {
  const vars = {};
  for (let i = 0; i < 7; i++) {
    const c = colors[Math.min(COLOR_MAP[i], colors.length - 1)];
    vars[GRADIENT_KEYS[i]] = `radial-gradient(at ${GRADIENT_POSITIONS[i]}, ${c} 0px, transparent 50%)`;
  }
  vars["--gradient-base"] = `linear-gradient(${colors[0]} 0 100%)`;
  return vars;
}

function isLightColor(color) {
  const value = color.trim().replace("#", "");
  if (!/^[\da-f]{3}([\da-f]{3})?$/i.test(value)) return false;
  const hex = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const red = parseInt(hex.slice(0, 2), 16);
  const green = parseInt(hex.slice(2, 4), 16);
  const blue = parseInt(hex.slice(4, 6), 16);
  return red * 0.2126 + green * 0.7152 + blue * 0.0722 > 180;
}

export default function BorderGlow({
  href,
  children,
  className = "",
  edgeSensitivity = 30,
  glowColor = "40 80 80",
  backgroundColor = "#111111",
  borderRadius = 28,
  glowRadius = 40,
  glowIntensity = 1,
  coneSpread = 25,
  colors = ["#c084fc", "#f472b6", "#38bdf8"],
  fillOpacity = 0.5,
}) {
  const cardRef = useRef(null);
  const sweepRef = useRef(0);

  // 悬停时让光带沿矩形周长匀速行进：conic-gradient 的中心角在四角附近会骤慢，
  // 直接线性转动角度会在右上角「卡一下」，这里按弧长反算中心角。
  const stopSweep = useCallback(() => {
    cancelAnimationFrame(sweepRef.current);
    sweepRef.current = 0;
  }, []);

  const startSweep = useCallback(() => {
    const card = cardRef.current;
    if (!card || sweepRef.current) return;
    const duration = 3200;
    const start = performance.now();
    const step = (now) => {
      const a = card.offsetWidth / 2;
      const b = card.offsetHeight / 2;
      const perimeter = 4 * (a + b);
      const s = (((now - start) % duration) / duration) * perimeter;
      let x = 0;
      let y = -b;
      if (s <= a) {
        x = s;
        y = -b;
      } else if (s <= a + 2 * b) {
        x = a;
        y = -b + (s - a);
      } else if (s <= 2 * a + 2 * b) {
        x = a - (s - a - 2 * b);
        y = b;
      } else if (s <= 3 * a + 2 * b) {
        x = -(s - 2 * a - 2 * b);
        y = b;
      } else if (s <= 3 * a + 4 * b) {
        x = -a;
        y = b - (s - 3 * a - 2 * b);
      } else {
        x = -a + (s - 3 * a - 4 * b);
        y = -b;
      }
      const rad = Math.atan2(x, -y);
      const angle = ((rad < 0 ? rad + Math.PI * 2 : rad) * 180) / Math.PI;
      card.style.setProperty("--glow-angle", `${angle.toFixed(3)}deg`);
      sweepRef.current = requestAnimationFrame(step);
    };
    sweepRef.current = requestAnimationFrame(step);
  }, [stopSweep]);

  useEffect(() => stopSweep, [stopSweep]);

  const getCenterOfElement = useCallback((el) => {
    const { width, height } = el.getBoundingClientRect();
    return [width / 2, height / 2];
  }, []);

  const getEdgeProximity = useCallback(
    (el, x, y) => {
      const [cx, cy] = getCenterOfElement(el);
      const dx = x - cx;
      const dy = y - cy;
      let kx = Infinity;
      let ky = Infinity;
      if (dx !== 0) kx = cx / Math.abs(dx);
      if (dy !== 0) ky = cy / Math.abs(dy);
      return Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);
    },
    [getCenterOfElement],
  );

  const getCursorAngle = useCallback(
    (el, x, y) => {
      const [cx, cy] = getCenterOfElement(el);
      const dx = x - cx;
      const dy = y - cy;
      if (dx === 0 && dy === 0) return 0;
      const radians = Math.atan2(dy, dx);
      let degrees = radians * (180 / Math.PI) + 90;
      if (degrees < 0) degrees += 360;
      return degrees;
    },
    [getCenterOfElement],
  );

  const handlePointerMove = useCallback(
    (e) => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const edge = getEdgeProximity(card, x, y);
      const angle = getCursorAngle(card, x, y);
      card.style.setProperty("--edge-proximity", `${(edge * 100).toFixed(3)}`);
      card.style.setProperty("--cursor-angle", `${angle.toFixed(3)}deg`);
      if (!sweepRef.current) startSweep();
    },
    [getEdgeProximity, getCursorAngle, startSweep],
  );

  const lightSurface = isLightColor(backgroundColor);
  const glowVars = buildGlowVars(glowColor, glowIntensity);

  return (
    <a
      ref={cardRef}
      href={href}
      onPointerMove={handlePointerMove}
      onPointerEnter={startSweep}
      onPointerLeave={stopSweep}
      className={`border-glow-card${lightSurface ? " border-glow-card--light" : ""} ${className}`.trim()}
      style={{
        "--card-bg": backgroundColor,
        "--edge-sensitivity": edgeSensitivity,
        "--border-radius": `${borderRadius}px`,
        "--glow-padding": `${glowRadius}px`,
        "--cone-spread": coneSpread,
        "--fill-opacity": fillOpacity,
        ...glowVars,
        ...buildGradientVars(colors),
      }}
    >
      <span className="edge-light" aria-hidden="true" />
      {children}
    </a>
  );
}
