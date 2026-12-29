import { useEffect, useRef, useState } from "react";
import { navItems } from "../data/groups";
import { profile } from "../data/site";
import { springTrack, transformKeyframes, prefersReduced } from "../lib/jelly";
import "../styles/nav.css";

const OFFSET = 118;

function scrollToId(id) {
  const el = document.getElementById(id);
  // 首页被缓存为 display:none 时，锚点仍在 DOM 里但不可见，不能当作已回首页
  if (!el || !el.getClientRects().length) return false;
  const inner = el.querySelector(".sec-head, .gsec__head, .about__head");
  const anchor = inner || el;
  // 还没播过渐入的元素此刻被 translateY(26px) 压着，落位后会上移，先把这段补掉
  const rev = anchor.closest(".reveal");
  const pending = rev ? !rev.classList.contains("is-in") : false;
  const top =
    anchor.getBoundingClientRect().top +
    window.scrollY -
    (id === "top" ? 0 : OFFSET) -
    (pending ? 26 : 0);
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  return true;
}

export default function Nav({ hidden = false, wide = false, route = "" }) {
  if (hidden) return null;

  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("top");
  const lockUntil = useRef(0);
  const linksRef = useRef(null);
  const jellyState = useRef(new Map());
  const jellyFirst = useRef(true);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 40);
        lastY = y;
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // 用滚动位置直接算当前区块，不用 IntersectionObserver：
    // 从二级页点导航回首页时区块是后挂载的，观察器容易漏掉、高亮卡在首页不跟随滚动
    if (wide) return undefined;

    const ids = [...navItems.map((n) => n.id), "contact"];
    let ticking = false;
    let pending = false;

    const computeNow = () => {
      const line = window.innerHeight * 0.38;
      let hit = "top";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) hit = id;
      }
      if (window.scrollY < window.innerHeight * 0.5) hit = "top";
      // 点击导航后的平滑滚动过程中，先别用途经区块覆盖目标高亮
      if (Date.now() < lockUntil.current) return;
      setActive((prev) => (prev === hit ? prev : hit));
    };

    const compute = () => {
      if (ticking) {
        // 节流窗口内又来了滚动，标记尾部补算，避免最后一次位置被漏掉
        pending = true;
        return;
      }
      ticking = true;
      requestAnimationFrame(() => {
        computeNow();
        ticking = false;
        if (pending) {
          pending = false;
          compute();
        }
      });
    };

    compute();
    window.addEventListener("scroll", compute, { passive: true });
    window.addEventListener("resize", compute);
    return () => {
      window.removeEventListener("scroll", compute);
      window.removeEventListener("resize", compute);
    };
  }, [wide]);

  const go = (id) => {
    // 点击即刻点亮目标项，保证高亮常亮且不依赖滚动观察的时序
    setActive(id);
    lockUntil.current = Date.now() + 900;
    if (scrollToId(id)) return;
    // 在二级页里点导航：先回首页，区块挂载后再滚动到位
    window.location.hash = "#/";
    const tryScroll = (tries) => {
      if (scrollToId(id)) return;
      if (tries > 0) setTimeout(() => tryScroll(tries - 1), 120);
    };
    setTimeout(() => tryScroll(12), 120);
  };

  // 顶部导航只负责首页板块的锚点跳转；二级分组页/分类页没有首页区块，不高亮任何项
  const activeId = wide ? null : active;
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;

  // 导航果冻：选中项鼓起、左右邻居被推开再弹回
  const layoutJelly = (id, forceInstant) => {
    const group = linksRef.current;
    if (!group) return;
    const nodes = Array.from(group.querySelectorAll(".nav__link"));
    const idx = navItems.findIndex((n) => n.id === id);
    if (!nodes.length) return;
    // 二级页没有选中项：清掉上一页残留的果冻变形，全部归位
    if (idx < 0) {
      nodes.forEach((el) => {
        el.getAnimations().forEach((a) => a.cancel());
        el.style.transform = "";
      });
      jellyState.current.clear();
      jellyFirst.current = true;
      return;
    }

    const swell = 0.16;
    const barge = 3;
    const shrink = 0.03;
    const push = (nodes[idx].offsetWidth * swell) / 2 + barge;
    const instant = forceInstant || jellyFirst.current || prefersReduced();
    jellyFirst.current = false;

    nodes.forEach((el, i) => {
      const on = i === idx;
      const dist = Math.abs(i - idx);
      const dx = on ? 0 : Math.sign(i - idx) * push;
      const sx = on ? 1 + swell * 1.16 : 1 - shrink;
      const sy = on ? 1 + swell * 0.9 : 1 - shrink;
      const from = jellyState.current.get(el) || { x: 0, sx: 1, sy: 1 };

      el.style.transform = `translateX(${dx.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      jellyState.current.set(el, { x: dx, sx, sy });
      if (instant) return;

      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        transformKeyframes(
          springTrack(from.x, dx),
          springTrack(from.sx, sx, { stiffness: 640, bounce: 0.44, duration: 640 }),
          springTrack(from.sy, sy, { stiffness: 470, bounce: 0.3, duration: 640 })
        ),
        {
          duration: 640,
          easing: "linear",
          delay: on ? 0 : Math.min(dist, 3) * 26,
          fill: "backwards",
        }
      );
    });
  };

  useEffect(() => {
    layoutJelly(activeId, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  useEffect(() => {
    const onResize = () => {
      jellyState.current.clear();
      layoutJelly(activeIdRef.current, true);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""} ${wide ? "is-wide" : ""}`}>
      <div className="nav__bar">
        <a
          className="nav__brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            go("top");
          }}
        >
          <span className="nav__brand-mark" aria-hidden="true" />
          <span className="nav__brand-name">{profile.name}</span>
          <span className="nav__brand-en">{profile.nameEn}</span>
        </a>

        <nav className="nav__links" aria-label="主导航" ref={linksRef}>
          {navItems.map((item) => (
            <a
              key={item.id}
              className={`nav__link ${activeId === item.id ? "is-active" : ""}`}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                go(item.id);
              }}
            >
              <span className="nav__ring" aria-hidden="true" />
              <span className="nav__link-label">{item.label}</span>
            </a>
          ))}
        </nav>

        <a
          className={`nav__cta ${activeId === "contact" ? "is-active" : ""}`}
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            go("contact");
          }}
        >
          联系我
          <svg className="nav__cta-arrow" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 3C6.9 3 3 6.5 3 11c0 2.4 1.1 4.6 3 6.1L5.4 21l4-2c.8.2 1.7.3 2.6.3 5.1 0 9-3.5 9-8S17.1 3 12 3Zm-3 7.2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm6 0a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z" />
          </svg>
        </a>
      </div>
    </header>
  );
}
