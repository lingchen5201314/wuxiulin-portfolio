import { useEffect, useRef } from "react";

/**
 * 自定义鼠标：主题色小圆点。
 */
export default function Cursor() {
  const rootRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;

    const root = rootRef.current;
    const dot = dotRef.current;
    if (!root || !dot) return;

    const place = (x, y) =>
      (dot.style.transform = `translate3d(${x}px, ${y}px, 0px)`);

    const onMove = (e) => {
      place(e.clientX, e.clientY);
      root.classList.add("is-visible");
    };

    const onLeave = () => root.classList.remove("is-visible");
    const onEnter = () => root.classList.add("is-visible");

    // 某些交互（如分类页滚动条滑块）在 pointerdown 里 preventDefault 会抑制
    // 兼容 mousemove，因此同时监听 pointermove，保证拖动时圆点始终跟随
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.classList.add("has-custom-cursor");
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, []);

  return (
    <div className="cursor" ref={rootRef} aria-hidden="true">
      <i className="cursor__dot" ref={dotRef} />
    </div>
  );
}
