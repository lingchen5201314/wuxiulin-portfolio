/**
 * 大标题的「镭射反光」：鼠标附近一条冷色光带扫过字面。
 *
 * 做法不复制 DOM，而是直接在标题元素上叠一层 `background-image`
 * （光带渐变 + 原有的底色/渐变），再把整层用 `background-clip: text`
 * 裁进字形里。指针位置只改第一层的 `background-position`，
 * 所以无论标题多长、几行，都只是光带从字面上滑过去。
 */

const TARGETS = [
  ".ame__title",
  ".ame__num-val",
  ".caps__title",
  ".catnav__name",
].join(", ");

const MIN_FONT = 26;

// 每个元素只处理一次：重挂载时沿用第一次的尺寸
const BOUND = new WeakMap();

const isLight = (color) => {
  const matched = color.match(/rgba?\(([^)]+)\)/);
  if (!matched) return false;
  const [r, g, b, a = 1] = matched[1].split(",").map(Number);
  if (a < 0.35) return false;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
};

export function createSheen() {
  const items = [];
  let raf = 0;
  let lastX = -100000;
  let lastY = -100000;

  const schedule = () => {
    if (raf) return;
    raf = requestAnimationFrame(update);
  };

  const bind = (el) => {
    // 组件可能重挂载多次：已经处理过的元素直接复用当初的尺寸，别重复叠层
    const known = BOUND.get(el);
    if (known) return { el, band: known.band, pos: known.pos, active: false };
    if (el.dataset.sheen === "1") return null;
    const size = parseFloat(getComputedStyle(el).fontSize) || 0;
    if (size < MIN_FONT) return null;
    if (!el.textContent.trim()) return null;
    if (el.closest(".curved-loop-jacket")) return null;

    const cs = getComputedStyle(el);
    const clipped = `${cs.webkitBackgroundClip || ""} ${cs.backgroundClip || ""}`.includes("text");
    const color = cs.color;

    if (!clipped && !isLight(color)) return null;

    // 光带宽度按字号推算：只罩住两个字上下的一小条，指针一走就跟着走
    const band = Math.round(Math.max(140, Math.min(380, size * 2.2)));

    const baseLayer =
      clipped && cs.backgroundImage && cs.backgroundImage !== "none"
        ? `${cs.backgroundImage}`
        : `linear-gradient(${color}, ${color})`;

    const baseSize =
      clipped && cs.backgroundSize && cs.backgroundSize !== "auto"
        ? cs.backgroundSize
        : "100% 100%";

    el.style.backgroundImage = `var(--sheen-band), ${baseLayer}`;
    el.style.backgroundSize = `${band}px 100%, ${baseSize}`;
    el.style.backgroundRepeat = "no-repeat, no-repeat";
    el.style.backgroundPosition = "-9999px 0, 0% 0%";
    el.style.backgroundClip = "text";
    el.style.webkitBackgroundClip = "text";
    if (!clipped) el.style.color = "transparent";
    el.dataset.sheen = "1";

    const info = { band, pos: "0% 0%" };
    BOUND.set(el, info);
    return { el, band: info.band, pos: info.pos, active: false };
  };

  function update() {
    raf = 0;
    for (const item of items) {
      const rect = item.el.getBoundingClientRect();
      if (!rect.width) continue;
      const inside =
        lastX >= rect.left && lastX <= rect.right && lastY >= rect.top - 4 && lastY <= rect.bottom + 4;
      if (inside) {
        item.active = true;
        item.el.style.backgroundPosition = `${Math.round(lastX - rect.left - item.band / 2)}px 0, ${item.pos}`;
      } else if (item.active) {
        item.active = false;
        item.el.style.backgroundPosition = `-9999px 0, ${item.pos}`;
      }
    }
  }

  const clear = () => {
    for (const item of items) {
      item.active = false;
      item.el.style.backgroundPosition = `-9999px 0, ${item.pos}`;
    }
  };

  const scan = () => {
    // .contact__title 自带逐字变色交互，不再叠加镭射光带（其白色底色会在蓝字底边漏出白线）
    document.querySelectorAll('.contact__title[data-sheen="1"]').forEach((el) => {
      el.style.backgroundImage = "";
      el.style.backgroundSize = "";
      el.style.backgroundRepeat = "";
      el.style.backgroundPosition = "";
      el.style.backgroundClip = "";
      el.style.webkitBackgroundClip = "";
      el.style.color = "";
      delete el.dataset.sheen;
    });
    for (const el of document.querySelectorAll(TARGETS)) {
      const info = bind(el);
      if (info) items.push(info);
    }
    schedule();
  };

  const onPointerMove = (event) => {
    lastX = event.clientX;
    lastY = event.clientY;
    schedule();
  };

  const onPointerOut = (event) => {
    if (!event.relatedTarget) clear();
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerleave", onPointerOut, { passive: true });
  window.addEventListener("scroll", schedule, { passive: true, capture: true });
  window.addEventListener("resize", schedule, { passive: true });

  return {
    scan,
    destroy() {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerOut);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      items.length = 0;
    },
  };
}
