import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "./Icons";
import FlexCarousel from "./FlexCarousel";
import StarBorder from "./StarBorder";
import ProtectedCanvas from "./ProtectedCanvas";
import works from "../data/works-raw.json";
import { groups } from "../data/groups";
import "../styles/model-carousel.css";

/* 首页 AI 模型板块：四排分类旋转木马。01 厚涂奇幻与 10 英雄联盟为横版，其余竖版 */
const ROW_ORDER = ["05", "baiwenpai", "01", "10"];
const WIDE_KEYS = new Set(["01", "10"]);
const AUTO_MS = 3000;
const MAX_DEPTH = 3;

const modelsGroup = groups.find((g) => g.key === "models");

// 首页第二排换成百闻牌素材与文案，保留原有扇形轮播与灯箱交互
const BAIWENPAI = {
  key: "baiwenpai",
  title: "百闻牌",
  images: [
    { src: "/media/works/models/baiwenpai/01.jpg", w: 1400, h: 2048, name: "百闻牌 · 壹" },
    { src: "/media/works/models/baiwenpai/02.jpg", w: 1400, h: 2048, name: "百闻牌 · 贰" },
    { src: "/media/works/models/baiwenpai/03.jpg", w: 1400, h: 2048, name: "百闻牌 · 叁" },
    { src: "/media/works/models/baiwenpai/04.jpg", w: 1400, h: 2048, name: "百闻牌 · 肆" },
    { src: "/media/works/models/baiwenpai/05.jpg", w: 1400, h: 2048, name: "百闻牌 · 伍" },
    { src: "/media/works/models/baiwenpai/06.jpg", w: 1400, h: 2048, name: "百闻牌 · 陆" },
    { src: "/media/works/models/baiwenpai/07.jpg", w: 1400, h: 2048, name: "百闻牌 · 柒" },
    { src: "/media/works/models/baiwenpai/08.jpg", w: 1400, h: 2048, name: "百闻牌 · 捌" }
  ]
};
const BAIWENPAI_META = {
  en: "BAIWENPAI / CARD ART",
  lead: "和风卡牌的绘卷笔触，朱红、金箔与庭院光影。",
  tags: ["百闻牌", "和风", "卡牌"]
};
const metaOf = (cat) => (cat.key === "baiwenpai" ? BAIWENPAI_META : modelsGroup.cats[cat.key]);

const cyclicOffset = (i, pos, n) => {
  let o = i - pos;
  if (o > n / 2) o -= n;
  if (o < -n / 2) o += n;
  return o;
};

const ArrowSvg = ({ dir = "r" }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {dir === "r" ? (
      <path d="M9.5 6.5 15 12l-5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M14.5 6.5 9 12l5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    )}
  </svg>
);

function Dots({ n, pos, onPick }) {
  return (
    <div className="ldots" role="tablist" aria-label="轮播指示">
      {Array.from({ length: n }, (_, i) => (
        <button
          key={i}
          type="button"
          className={`ldots__item${i === pos ? " is-on" : ""}`}
          aria-label={`第 ${i + 1} 张`}
          aria-selected={i === pos}
          onClick={() => onPick(i)}
        />
      ))}
    </div>
  );
}

function lightboxWidth(img) {
  if (!img.w || !img.h) return undefined;
  const r = img.w / img.h;
  // 明显横版：按宽度展示
  return `min(780px, 84vw, calc(76vh * ${r.toFixed(3)}))`;
}

function CoverCard({ img, o, variant, wide, centerWide, onClick, children }) {
  const depth = Math.abs(o);
  const side = o === 0 ? "c" : o < 0 ? "l" : "r";
  const hidden = depth > MAX_DEPTH;
  const posCls = side === "c" ? "mcard--c" : `mcard--${side}${depth}`;
  const frame = variant === "light" ? "" : wide ? "mcard--land" : "mcard--port";
  const ratio = img.w && img.h ? `${img.w} / ${img.h}` : undefined;
  const imgRatio = img.w && img.h ? img.w / img.h : 1;
  const wideImg = imgRatio > 1.05;
  const style = {};
  let tallCls = "";
  // 灯箱按原图比例展示；侧卡统一以居中卡的一半尺寸为基准，再分层向外铺开
  if (variant === "light" && side !== "c") {
    style.aspectRatio = ratio;
    if (centerWide) {
      style.width = "var(--m-c-w)";
      style.height = "auto";
    } else {
      style.height = "var(--m-c-h)";
      style.width = "auto";
    }
  }
  if (variant === "light" && side === "c") {
    if (wideImg) {
      style.width = lightboxWidth(img);
    } else {
      // 竖版 / 正方形：固定图片展示高度，宽度严格按原图比例，避免 canvas 用 object-fit:contain 留黑边
      style["--m-img-h"] = "min(600px, 64vh)";
      style.width = `calc(var(--m-img-h) * ${imgRatio.toFixed(4)})`;
      tallCls = "mcard--c--tall";
    }
  }
  const cls = ["mcard", `mcard--${variant}`, frame, posCls, tallCls, hidden ? "is-hidden" : ""].filter(Boolean).join(" ");

  return (
    <button
      type="button"
      className={cls}
      style={style}
      onClick={onClick}
      tabIndex={hidden ? -1 : 0}
      aria-label={img.name || "作品图片"}
    >
      <ProtectedCanvas src={img.src} alt="" maxWidth={1200} />
      {side === "c" ? <span className="mcard__edge" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

function ModelRow({ cat, meta, paused, onOpen }) {
  const images = cat.images || [];
  const n = images.length;
  const wide = WIDE_KEYS.has(cat.key);
  const [pos, setPos] = useState(0);
  const rowRef = useRef(null);
  const point = useRef(null);

  // 在 window 上持续记录指针位置，避免卡片居中动画造成的瞬时 leave 误判
  useEffect(() => {
    const onMove = (e) => {
      point.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // 排离开视口时暂停发光环动画，降低后台重绘
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => el.classList.toggle("is-off", !entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 指针悬停在排内时跳过自动推进
  useEffect(() => {
    if (paused || wide) return undefined;
    const t = window.setInterval(() => {
      if (point.current) {
        const el = document.elementFromPoint(point.current.x, point.current.y);
        if (el && rowRef.current?.contains(el)) return;
      }
      setPos((p) => (p + 1) % n);
    }, AUTO_MS);
    return () => window.clearInterval(t);
  }, [paused, n]);

  const go = useCallback((d) => setPos((p) => (p + d + n) % n), [n]);

  return (
    <div className={`mrow${wide ? " mrow--wide" : ""}`} ref={rowRef}>
      <div className="mstage">
        {wide ? (
          <FlexCarousel
            items={images.map((img) => ({
              src: img.src,
              alt: img.name || cat.title,
              title: cat.title,
            }))}
            preset="liquid"
            intro="rise"
            cardHeight={0.62}
            fit="landscape"
            gap={14}
            radius={10}
            squeeze={0.16}
            focusOnClick={false}
            autoplay
            interval={3}
            captions={false}
            onSelect={(i) => onOpen(i)}
          />
        ) : (
          images.map((img, i) => {
            const o = cyclicOffset(i, pos, n);
            return (
              <CoverCard
                key={img.src}
                img={img}
                o={o}
                variant="row"
                wide={wide}
                onClick={() => (o !== 0 ? setPos(i) : onOpen(i))}
              />
            );
          })
        )}
      </div>

      <div className="mrow__meta">
        <div className="mrow__head">
          <p className="mrow__kicker">
            <span className="mrow__kicker-label">AI模型 ·</span> <span>{cat.title}</span>
          </p>
          <p className="mrow__en">AI MODEL · {meta.en}</p>
        </div>
        {meta.tags?.length ? (
          <div className="mrow__tags">
            {meta.tags.map((t) => (
              <span key={t} className="mtag">
                {t}
              </span>
            ))}
          </div>
        ) : null}
        {wide ? (
          <p className="mrow__hint">拖拽 / 滚轮切换 · 点击居中图片查看大图</p>
        ) : (
          <div className="mrow__nav">
            <button type="button" className="mnav-arrow" aria-label="上一张" onClick={() => go(-1)}>
              <ArrowSvg dir="l" />
            </button>
            <Dots n={n} pos={pos} onPick={setPos} />
            <button type="button" className="mnav-arrow" aria-label="下一张" onClick={() => go(1)}>
              <ArrowSvg dir="r" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ModelLightbox({ cat, meta, start, onClose }) {
  const images = cat.images || [];
  const n = images.length;
  const [pos, setPos] = useState(start);
  const boxRef = useRef(null);
  const stageRef = useRef(null);
  const dragRef = useRef({ x: 0, active: false });
  const movedAtRef = useRef(0);
  const wheelLock = useRef(false);

  const go = useCallback((d) => setPos((p) => (p + d + n) % n), [n]);

  const cur = images[pos] || images[0];
  const centerWide = !!(cur.w && cur.h && cur.w / cur.h > 1.05);
  // 把居中卡的基准宽 / 高挂到舞台上，侧卡取其一半
  const stageStyle = centerWide
    ? { "--m-c-w": lightboxWidth(cur) }
    : { "--m-c-h": "min(600px, 64vh)" };

  // 量出居中卡实际半宽，两侧卡片按此距离向外铺开
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const measure = () => {
      const c = stage.querySelector(".mcard--c");
      if (c) stage.style.setProperty("--m-c-hw", `${c.getBoundingClientRect().width / 2}px`);
    };
    measure();
    const t = window.setTimeout(measure, 260);
    stage.querySelectorAll("img").forEach((im) => {
      if (!im.complete) im.addEventListener("load", measure, { once: true });
    });
    return () => window.clearTimeout(t);
  }, [pos]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Escape") onClose();
      if (e.code === "ArrowLeft") go(-1);
      if (e.code === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [go, onClose]);

  // 滚轮只用于切换图片：阻止默认滚动，锁住页面与底部展示区
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      if (wheelLock.current) return;
      wheelLock.current = true;
      go(e.deltaY > 0 ? 1 : -1);
      window.setTimeout(() => {
        wheelLock.current = false;
      }, 300);
    };
    box.addEventListener("wheel", onWheel, { passive: false });
    return () => box.removeEventListener("wheel", onWheel);
  }, [go]);

  // 拖拽切换：记录起点，松手按横向位移判定方向
  useEffect(() => {
    const onPointerDown = (e) => {
      dragRef.current = { x: e.clientX, active: true };
    };
    const onPointerUp = (e) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.x;
      dragRef.current.active = false;
      if (Math.abs(dx) > 50) {
        go(dx < 0 ? 1 : -1);
        movedAtRef.current = Date.now();
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [go]);

  return (
    <div
      ref={boxRef}
      className="mlight"
      role="dialog"
      aria-modal="true"
      aria-label={cat.title}
      onClick={(e) => {
        const t = e.target;
        if (t === e.currentTarget || t.classList.contains("mlight__stage")) onClose();
      }}
    >
      <button type="button" className="mlight__close" onClick={onClose}>
        关闭 <span aria-hidden="true">×</span>
      </button>

      <button type="button" className="mlight__arrow mlight__arrow--l" aria-label="上一张" onClick={() => go(-1)}>
        <ArrowSvg dir="l" />
      </button>
      <button type="button" className="mlight__arrow mlight__arrow--r" aria-label="下一张" onClick={() => go(1)}>
        <ArrowSvg dir="r" />
      </button>

      <div
        ref={stageRef}
        className="mlight__stage"
        style={stageStyle}
        onClickCapture={(e) => {
          if (Date.now() - movedAtRef.current < 300) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {images.map((img, i) => {
          const o = cyclicOffset(i, pos, n);
          return (
            <CoverCard
              key={img.src}
              img={img}
              o={o}
              variant="light"
              centerWide={centerWide}
              onClick={() => {
                if (o !== 0) setPos(i);
              }}
            >
              {o === 0 ? (
                <span className="mcard__cap">
                  <span className="mcard__cap-main">
                    <span className="mcard__cap-title">{cat.title}</span>
                    <span className="mcard__cap-note">{meta.lead}</span>
                  </span>
                  <span className="mcard__cap-idx">
                    {pos + 1} / {n}
                  </span>
                </span>
              ) : (
                <span className="mcard__side">
                  <span className="mcard__side-title">{cat.title}</span>
                  <span className="mcard__side-idx">
                    {i + 1} / {n}
                  </span>
                </span>
              )}
            </CoverCard>
          );
        })}
      </div>

      <StarBorder
        as="a"
        className="mlight__viewall"
        href="#/models"
        onClick={onClose}
        theme="dark"
        color="#4f66f2"
        trailColor="#16e0e7"
        duration={4}
        radius={100}
        glow={0.6}
        sparkle
      >
        全部分类
        <ArrowUpRight />
      </StarBorder>
      <Dots n={n} pos={pos} onPick={setPos} />
    </div>
  );
}

export default function ModelCarousel() {
  const cats = useMemo(
    () => ROW_ORDER.map((k) => (k === "baiwenpai" ? BAIWENPAI : works.models.find((c) => c.key === k))).filter(Boolean),
    []
  );
  const [open, setOpen] = useState(null);
  const openCat = open ? cats.find((c) => c.key === open.key) : null;
  const openMeta = openCat ? metaOf(openCat) : null;

  // 路由离开首页（进详情页）时强制关掉灯箱，避免从详情页返回后灯箱状态残留、显示异常
  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash;
      if (h && h !== "#/" && h !== "#top") {
        setOpen(null);
      }
      // 进/出详情页都唤醒一次：返回首页后 canvas 能立刻重绘，不必等用户滚动
      window.dispatchEvent(new Event("flex-carousel:wake"));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <section className="gsec msec" id="sec-models">
      <div className="container">
        <div className="gsec__head">
          <div className="gsec__title">
            <span className="gsec__idx">{modelsGroup.index}</span>
            <h2 className="gsec__h2">
              <span className="gsec__title-text">{modelsGroup.en}</span>
            </h2>
            <p className="gsec__lead">{modelsGroup.lead}</p>
          </div>
          <div className="gsec__side">
            <p className="gsec__en">{modelsGroup.name}</p>
            <span className="gsec__count">
              {works.models.length} 个分类 / {works.models.reduce((sum, c) => sum + (c.images?.length || 0), 0)} 件作品
            </span>
            <span className="gsec__more-wrap">
              <a className="gsec__more" href="#/models">
                <span className="gsec__more__text">查看全部模型</span>
                <ArrowUpRight />
              </a>
            </span>
          </div>
        </div>

        <div className="msec__rows">
          {cats.map((cat) => (
            <ModelRow
              key={cat.key}
              cat={cat}
              meta={metaOf(cat)}
              paused={Boolean(open)}
              onOpen={(idx) => setOpen({ key: cat.key, idx })}
            />
          ))}
        </div>
      </div>

      {openCat && openMeta ? (
        <ModelLightbox
          cat={openCat}
          meta={openMeta}
          start={open.idx}
          onClose={() => {
            setOpen(null);
            // 通知 FlexCarousel 重绘，避免灯箱关闭后画面停在旧帧
            window.dispatchEvent(new Event("flex-carousel:wake"));
          }}
        />
      ) : null}
    </section>
  );
}
