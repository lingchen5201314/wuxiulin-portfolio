import { useEffect, useRef } from "react";
import { groups } from "../data/groups";
import { profile } from "../data/site";
import { createWater } from "../lib/water";
import { ArrowUpRight, Play } from "./Icons";
import SplitText from "./SplitText";
import "../styles/hero.css";

/* 首屏底部的三组数字：AIGC 板块 / AI 模型 / 影像作品 */
const catCount = (key) => {
  const g = groups.find((x) => x.key === key);
  return g ? Object.keys(g.cats).length : 0;
};

const STATS = [
  { num: catCount("aigc"), suffix: "+", label: "AIGC 板块" },
  { num: catCount("models"), suffix: "组", label: "AI 模型" },
  { num: catCount("film"), suffix: "组", label: "影像作品" },
];

export default function Hero() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const sectionRef = useRef(null);

  /* 首屏右下角的向下箭头：平滑滚动到关于我 */
  const scrollToAbout = (e) => {
    e.preventDefault();
    const el = document.getElementById("about");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    const attempt = video.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(() => {
        /* 浏览器拦截时退回封面帧，交互后再尝试 */
        const retry = () => {
          video.play().catch(() => {});
          window.removeEventListener("pointerdown", retry);
        };
        window.addEventListener("pointerdown", retry, { once: true });
      });
    }
  }, []);

  /* 鼠标划过首屏，画面像被搅动的水 */
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const water = createWater(canvas, video);
    if (!water) return;

    let alive = true;
    let raf = 0;
    let prev = null;

    const kick = () => { water.markReady(); wake(); };

    video.addEventListener("loadeddata", kick);
    if (video.readyState >= 2) kick();

    canvas.classList.add("is-on");

    const onMove = (e) => {
      const now = performance.now();
      const box = canvas.getBoundingClientRect();
      const nx = (e.clientX - box.left) / box.width;
      const ny = (e.clientY - box.top) / box.height;
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;

      if (prev) {
        const dt = Math.max(8, now - prev.t) / 1000;
        water.setPointer(nx, ny, (nx - prev.nx) / dt, (ny - prev.ny) / dt);
        const dist = Math.hypot(e.clientX - prev.px, e.clientY - prev.py);
        if (dist > 26) {
          water.addRipple(nx, ny, Math.min(0.55, 0.16 + dist / 520));
          prev.px = e.clientX;
          prev.py = e.clientY;
        }
      } else {
        water.setPointer(nx, ny, 0, 0);
        prev = { px: e.clientX, py: e.clientY, nx, ny, t: now };
        return;
      }

      prev.nx = nx;
      prev.ny = ny;
      prev.t = now;
      wake();
    };

    const onLeave = () => {
      prev = null;
    };

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    io.observe(canvas);

    let lastRender = 0;
    function wake() {
      if (!alive || raf) return;
      raf = requestAnimationFrame(loop);
    }
    const loop = (t) => {
      raf = 0;
      if (!alive) return;
      const nowSec = t / 1000;
      const active = visible && !water.isIdle(nowSec);
      canvas.classList.toggle("is-active", active);
      // 只在指针交互 / 涟漪未消散时以 ~30fps 上传视频纹理
      if (active && t - lastRender >= 40) {
        water.render(nowSec);
        lastRender = t;
      }
      // 静止后彻底停掉 RAF，由下一次 pointermove / 重回视口唤醒
      if (active) raf = requestAnimationFrame(loop);
    };
    wake();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      video.removeEventListener("loadeddata", kick);
      canvas.classList.remove("is-on");
      // StrictMode 同步重挂同一 canvas：仅当真正卸载（canvas 已脱离文档）才销毁 WebGL 上下文
      const el = canvas;
      setTimeout(() => { if (!el.isConnected) water.destroy(); }, 0);
    };
  }, []);

  // 首屏滚出视口时暂停背景视频，回到首屏再续播，避免后台持续解码
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  return (
    <section className="hero" id="top" ref={sectionRef}>
      <div className="hero__media">
        <video
          ref={videoRef}
          className="hero__video"
          autoPlay
          muted
          loop
          playsInline
          controlsList="nodownload"
          disablePictureInPicture
          preload="auto"
          poster="/media/hero-poster.jpg"
        >
          <source src="/media/hero-loop.mp4" type="video/mp4" />
        </video>
        <div className="hero__tint" aria-hidden="true" />
        <canvas ref={canvasRef} className="hero__water" aria-hidden="true" />
      </div>
      <div className="hero__veil" />
      <div className="hero__scan" />

      <div className="hero__inner">
        <div className="hero__stage">
          <p className="hero__eyebrow">
            <i aria-hidden="true" />
            VISUAL DESIGNER · AIGC CREATOR · HANGZHOU
          </p>

          <div className="hero__headline">
            <SplitText
              tag="h1"
              text={profile.heroTitle}
              className="hero__name"
              gradient
              trigger="hover"
              hoverEffect="lift"
              effect="rise"
              splitType="chars"
              staggerFrom="start"
              delay={55}
              duration={1.1}
              textAlign="left"
            />
            <span className="hero__dust" aria-hidden="true">
              {[
                { x: 4, y: -22, s: 5, d: 8.4, delay: 0.2, dx: -7 },
                { x: 17, y: -44, s: 4, d: 6.8, delay: 2.1, dx: 6 },
                { x: 33, y: -14, s: 6, d: 9.2, delay: 3.6, dx: -10 },
                { x: 47, y: -38, s: 4, d: 7.2, delay: 1.4, dx: 8 },
                { x: 61, y: -20, s: 5, d: 8.8, delay: 4.8, dx: -6 },
                { x: 74, y: -46, s: 4, d: 6.4, delay: 2.9, dx: 5 },
                { x: 88, y: -16, s: 5, d: 9.6, delay: 0.9, dx: -8 },
              ].map((st, i) => (
                <i
                  key={i}
                  style={{
                    left: `${st.x}%`,
                    top: `${st.y}px`,
                    "--s": `${st.s}px`,
                    "--d": `${st.d}s`,
                    "--delay": `${st.delay}s`,
                    "--dx": `${st.dx}px`,
                  }}
                />
              ))}
            </span>
            <span className="hero__stars" aria-hidden="true">
              <i className="hero__star hero__star--lg" />
              <i className="hero__star hero__star--sm" />
            </span>
          </div>

          <div className="hero__sub-row">
            <SplitText
              text={profile.heroSubTitle}
              tag="span"
              className="hero__subtitle"
              trigger="hover"
              hoverEffect="lift"
              effect="rise"
              splitType="chars"
              staggerFrom="start"
              delay={45}
              duration={0.9}
              textAlign="left"
            />
            <span className="hero__sign" aria-hidden="true">
              {/* 手写签名用 SVG 绘制：字自带连笔收尾，渐变不依赖背景裁切 */}
              <svg
                className="hero__sign-ink"
                viewBox="-8 -70 300 120"
                role="presentation"
                focusable="false"
              >
                <defs>
                  <linearGradient id="signInk" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ff8ecb" />
                    <stop offset="34%" stopColor="#ff2f96" />
                    <stop offset="70%" stopColor="#e42ad6" />
                    <stop offset="100%" stopColor="#b02bff" />
                  </linearGradient>
                </defs>
                <text
                  x="0"
                  y="0"
                  fontFamily="Allura, cursive"
                  fontSize="100"
                  letterSpacing="1"
                  fill="url(#signInk)"
                >
                  lingchen
                </text>
              </svg>
            </span>
          </div>

          <p className="hero__lines">
            {profile.heroLines.map((line, i) => (
              <SplitText
                key={i}
                text={line}
                tag="span"
                effect="rise"
                trigger="hover"
                hoverEffect="lift"
                splitType="chars"
                staggerFrom="start"
                delay={40}
                duration={0.8}
                textAlign="left"
              />
            ))}
          </p>

          <div className="hero__actions">
            <a className="hero__btn hero__btn--solid" href="#/aigc">
              查看作品
              <ArrowUpRight className="hero__btn-icon" />
            </a>
            <a className="hero__btn hero__btn--ghost" href="#/video">
              视频作品
              <Play className="hero__btn-icon" />
            </a>
          </div>
        </div>

        <div className="hero__stats">
          {STATS.map((s) => (
            <div className="hero__stat" key={s.label}>
              <span className="hero__stat-num">
                {s.num}
                <i>{s.suffix}</i>
              </span>
              <span className="hero__stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <a className="hero__scroll" href="#about" onClick={scrollToAbout} aria-label="向下滚动到关于我">
        <span className="hero__scroll-text">SCROLL</span>
        <span className="hero__scroll-btn">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 9.5 12 15.5 18 9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </a>
    </section>
  );
}
