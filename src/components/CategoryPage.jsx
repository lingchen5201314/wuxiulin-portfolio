import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpLeft, ArrowUpRight } from "./Icons";
import StarBorder from "./StarBorder";
import LightboxBackdrop from "./LightboxBackdrop";
import ProtectedCanvas from "./ProtectedCanvas";
import "../styles/cat-sheet.css";

const cleanTitle = (name) =>
  name
    .replace(/\.(mp4|mov|jpg|jpeg|png|webp)$/i, "")
    .replace(/_x264$/i, "")
    .replace(/[_\-]+/g, " · ")
    .replace(/\s*·\s*/g, " · ")
    .trim();

const navGlowProps = {
  as: "a",
  theme: "dark",
  color: "#4f66f2",
  trailColor: "#16e0e7",
  duration: 3,
  radius: 100,
  thickness: 1,
  glow: 0.55,
  sparkle: true,
  hover: "revealLap",
  backgroundColor: "transparent",
  borderColor: "transparent"
};

const fmtTime = (t) => {
  if (!isFinite(t) || t == null) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

/**
 * 分类详情覆盖层。
 * - 视频分类：coverflow 轮播灯箱，中间播放器（播放/暂停、进度、音量、全屏），左右各 2 张倾斜模糊封面
 * - 图片分类：浅色纸页平铺
 */
export default function CategoryPage({ group, data, cat, closeHref = "#/" }) {
  // 详情页打开时暂停底层首页的动画与画布，避免透明遮罩下仍在全速重绘
  useEffect(() => {
    const root = document.getElementById("root");
    root?.classList.add("modal-open");
    return () => root?.classList.remove("modal-open");
  }, []);

  const meta = group.cats[cat.key] || {};
  const idx = data.findIndex((c) => c.key === cat.key);
  const prev = idx > 0 ? data[idx - 1] : null;
  const next = idx >= 0 && idx < data.length - 1 ? data[idx + 1] : null;
  const scroller = useRef(null);
  const railRef = useRef(null);
  const dragState = useRef(null);
  const barMovedAt = useRef(0);
  const [progress, setProgress] = useState(0);
  const [thumbPct, setThumbPct] = useState(18);
  const [limitTip, setLimitTip] = useState(null);
  const limitTipTimer = useRef(0);

  // 所有分类：文件名带「封面」的图只作分类封面，一律不在详情页展示
  const isGameVisual = group.key === "aigc" && cat.key === "02";
  const items = (cat.images || []).filter((item) => !item.name.includes("封面"));
  // 图片分类按名称排序；视频分类保持数据里的顺序（默认居中项 + 左右邻居是设计好的）
  // oc绘圈风格(05)：保持数据顺序（麦克风横版图已按需求放最后）
  // 影视概念(04)：保持数据顺序（前 3 张按指定顺序，其余按名称排序）
  // 游戏视觉与IP设计(02)：新增 4 张置顶，其余按名称顺序
  if (isGameVisual) {
    const pinned = ["啊1.png", "啊2.png", "啊3.png", "啊4.jpg"];
    const head = pinned.map((n) => items.find((i) => i.name === n)).filter(Boolean);
    const rest = items
      .filter((i) => !pinned.includes(i.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
    items.splice(0, items.length, ...head, ...rest);
  } else if (
    !items.some((i) => i.vtype === "video") &&
    !(group.key === "models" && cat.key === "05") &&
    !(group.key === "aigc" && cat.key === "04")
  ) {
    items.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
  }

  const isVideo = items.some((i) => i.vtype === "video");
  // AIGC 设计 / AI 模型的分类详情页：纸页左右外侧显示上一组 / 下一组切换按钮
  const showSideNav = !isVideo && (group.key === "aigc" || group.key === "models");

  // 「风格插画类」按指定序号分段：1-6 两列，7-9 三列，10-11 两列，12-14 三列，15 起两列（最后4张自然凑成2×2）
  const rows = [];
  if (group.key === "aigc" && cat.key === "13") {
    let i = 0;
    while (i < items.length) {
      const triple = [6, 7, 8, 11, 12, 13].includes(i); // 0-based 对应第 7-9、12-14 张
      rows.push(items.slice(i, i + (triple ? 3 : 2)));
      i += triple ? 3 : 2;
    }
  } else if (group.key === "models" && (cat.key === "03" || cat.key === "09" || cat.key === "11")) {
    // 通透切面 / Q版绘风 / 乱涂彩世界：固定两张一排，落单的最后一张平铺
    for (let i = 0; i < items.length; i += 2) {
      rows.push(items.slice(i, i + 2));
    }
  } else if (group.key === "aigc" && (cat.key === "02" || cat.key === "14" || cat.key === "15" || cat.key === "16")) {
    // 游戏视觉与IP设计 / 游戏卡通海报 / 二次元设定集 / Q版吉祥物：所有图片平铺，每张独占一排
    items.forEach((item) => rows.push([item]));
  } else if (group.key === "personal" && cat.key === "01") {
    // UI：所有图片平铺，每张独占一排
    items.forEach((item) => rows.push([item]));
  } else if (group.key === "aigc" && cat.key === "05") {
    // 同人类创作：竖版三张一排，横版单独平铺
    let trio = [];
    for (const item of items) {
      const portrait = item.h && item.w && item.h > item.w;
      if (portrait) {
        trio.push(item);
        if (trio.length === 3) {
          rows.push(trio);
          trio = [];
        }
      } else {
        if (trio.length) {
          rows.push(trio);
          trio = [];
        }
        rows.push([item]);
      }
    }
    if (trio.length) rows.push(trio);
  } else {
    // 竖版两张一排，横版单独一排
    let pair = [];
    for (const item of items) {
      const portrait = item.h && item.w && item.h > item.w;
      if (portrait) {
        pair.push(item);
        if (pair.length === 2) {
          rows.push(pair);
          pair = [];
        }
      } else {
        if (pair.length) {
          rows.push(pair);
          pair = [];
        }
        rows.push([item]);
      }
    }
    if (pair.length) rows.push(pair);
  }

  // 读取真实滚动位置与可视比例，驱动滑块位置和高度
  const measure = () => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0);
    setThumbPct(Math.min(100, Math.max(12, (el.clientHeight / el.scrollHeight) * 100)));
  };

  const onSheetScroll = measure;

  // 点击轨道跳到对应位置
  const jumpTo = (e) => {
    const el = scroller.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    el.scrollTo({ top: ratio * (el.scrollHeight - el.clientHeight), behavior: "smooth" });
  };

  // 按住滑块拖动，按轨道位移换算页面滚动量
  const onThumbPointerDown = (e) => {
    const el = scroller.current;
    const track = railRef.current;
    if (!el || !track) return;
    e.stopPropagation();
    e.preventDefault();
    const startY = e.clientY;
    const startTop = el.scrollTop;
    const trackH = track.getBoundingClientRect().height;
    const thumbH = (trackH * thumbPct) / 100;
    const maxTrack = Math.max(1, trackH - thumbH);
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);

    const onMove = (ev) => {
      const dy = ev.clientY - startY;
      const ratio = dy / maxTrack;
      el.scrollTop = startTop + ratio * maxScroll;
    };
    const onUp = () => {
      dragState.current = null;
      barMovedAt.current = Date.now();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    dragState.current = { onMove, onUp };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const close = useCallback(() => {
    window.location.hash = closeHref;
  }, [closeHref]);

  // Esc 关闭
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  // 覆盖层打开时锁住背景页的滚动（补上滚动条宽度，避免底层内容横向位移）
  useEffect(() => {
    const style = document.body.style;
    const prevOverflow = style.overflow;
    const prevPad = style.paddingRight;
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    style.overflow = "hidden";
    if (sbw > 0) style.paddingRight = `${sbw}px`;
    return () => {
      style.overflow = prevOverflow;
      style.paddingRight = prevPad;
    };
  }, []);

  // 切到上一组 / 下一组时，覆盖层自己回到顶部，滑块复位到最高处
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
    setProgress(0);
    setLimitTip(null);
    window.clearTimeout(limitTipTimer.current);
  }, [cat.key]);

  // 从漂流墙「查看全部」进入时，定位到对应图片的位置
  useEffect(() => {
    const target = sessionStorage.getItem("drift:targetSrc") || window.__driftTargetSrc;
    if (!target) return undefined;
    let tries = 0;
    const finish = () => {
      sessionStorage.removeItem("drift:targetSrc");
      delete window.__driftTargetSrc;
    };
    const timer = window.setInterval(() => {
      tries += 1;
      const sc = scroller.current;
      const img = sc && Array.from(sc.querySelectorAll(".cshot img")).find(
        (i) => i.getAttribute("src") === target
      );
      if (img) {
        window.clearInterval(timer);
        finish();
        const r = img.getBoundingClientRect();
        const sr = sc.getBoundingClientRect();
        sc.scrollTop += r.top - sr.top - 60;
        measure();
      } else if (tries > 25) {
        window.clearInterval(timer);
        finish();
      }
    }, 60);
    return () => window.clearInterval(timer);
  }, [cat.key]);

  useEffect(() => () => window.clearTimeout(limitTipTimer.current), []);

  const onLimitClick = (e, side) => {
    e.preventDefault();
    setLimitTip(side);
    window.clearTimeout(limitTipTimer.current);
    limitTipTimer.current = window.setTimeout(() => setLimitTip(null), 1400);
  };

  // 进度条贴到纸页右缘（纸页居中，宽度随视口变化，按其实测右缘对齐）
  useEffect(() => {
    const place = () => {
      const sheet = document.querySelector(".sheet");
      const rail = railRef.current;
      if (!sheet || !rail) return;
      const r = sheet.getBoundingClientRect();
      rail.style.top = `${Math.round(r.top + 72)}px`;
      rail.style.bottom = `${Math.round(window.innerHeight - r.bottom)}px`;
      rail.style.right = `${Math.max(10, window.innerWidth - r.right + 18)}px`;
      const prevBtn = document.querySelector(".cnav--prev");
      const nextBtn = document.querySelector(".cnav--next");
      if (prevBtn) prevBtn.style.left = `${Math.max(12, r.left - 90)}px`;
      if (nextBtn) nextBtn.style.right = `${Math.max(12, window.innerWidth - r.right - 90)}px`;
      measure();
    };
    place();
    window.addEventListener("resize", place);
    const t = window.setTimeout(place, 300);
    return () => {
      window.removeEventListener("resize", place);
      window.clearTimeout(t);
    };
  }, [cat.key]);

  // 原生滚动监听兜底：页面滚动 / 缩放 / 图片加载后都重算滑块位置与比例
  useEffect(() => {
    const el = scroller.current;
    if (!el) return undefined;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    el.querySelectorAll("img").forEach((im) => {
      if (!im.complete) im.addEventListener("load", measure, { once: true });
    });
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [cat.key]);

  // 无论鼠标停在图片、纸页外还是左右按钮上，滚轮都滚动分类内容
  useEffect(() => {
    if (isVideo) return undefined;
    const onWheel = (e) => {
      const sc = scroller.current;
      if (!sc) return;
      if (e.target instanceof Node && sc.contains(e.target)) return;
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      sc.scrollTop += dy;
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [isVideo, cat.key]);

  /* ---------- 视频轮播灯箱 ---------- */
  if (isVideo) {
    return (
      <VideoCarousel
        group={group}
        meta={meta}
        items={items}
        catTitle={cat.title}
        resetKey={cat.key}
        onClose={close}
      />
    );
  }

  /* ---------- 图片分类：浅色纸页 ---------- */
  return (
    <>
    <div
      className="page page--cat"
      onClick={(e) => {
        if (Date.now() - barMovedAt.current < 300) return;
        if (e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={cat.title}
    >
      <div className="cat__backdrop" aria-hidden="true">
        <LightboxBackdrop />
      </div>
      <div className="sheet" key={cat.key}>
        <header className="sheet__bar">
          <p className="sheet__brand">
            WUXIULIN <i>/</i> {group.name} <i>·</i> {cat.title}
          </p>
          <button className="sheet__close" type="button" onClick={close}>
            关闭 <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="sheet__body" ref={scroller} onScroll={onSheetScroll}>
          <p className="sheet__eyebrow">{meta.en}</p>
          <h1 className="sheet__title">{cat.title}</h1>
          <p className="sheet__lead">{meta.lead || group.lead}</p>
          <div className="sheet__rule" aria-hidden="true" />

          <div className="cgrid">
            {rows.map((row, i) => (
              <div className={`cgrid__row${row.length === 2 ? " is-pair" : row.length === 3 ? " is-triple" : ""}`} key={i}>
                {row.map((item) => (
                  <figure className="cshot" key={item.src}>
                    <ProtectedCanvas
                      src={item.src}
                      alt={item.name}
                      width={item.w}
                      height={item.h}
                    />
                    {item.vtype === "video" ? <span className="cshot__play" aria-hidden="true" /> : null}
                  </figure>
                ))}
              </div>
            ))}
          </div>

          <nav className="snav" aria-label="上下分类">
            {prev ? (
              <a className="snav__item" href={`#/${group.route}/${prev.key}`}>
                <span className="snav__dir">上一组</span>
                <span className="snav__name">
                  <ArrowUpLeft />
                  {prev.title}
                </span>
              </a>
            ) : (
              <a className="snav__item" href={`#/${group.route}`}>
                <span className="snav__dir">返回</span>
                <span className="snav__name">
                  <ArrowUpLeft />
                  全部分类
                </span>
              </a>
            )}
            {next ? (
              <a className="snav__item snav__item--next" href={`#/${group.route}/${next.key}`}>
                <span className="snav__dir">下一组</span>
                <span className="snav__name">
                  {next.title}
                  <ArrowUpRight />
                </span>
              </a>
            ) : (
              <a
                className="snav__item snav__item--next"
                href="#/"
                onClick={(e) => {
                  e.preventDefault();
                  // 直接标记要跳「联系我」，回首页时一步定位，不经过首页头部
                  sessionStorage.setItem("jump:contact", "1");
                  window.location.hash = "#/";
                }}
              >
                <span className="snav__dir">看完了</span>
                <span className="snav__name">
                  聊聊合作
                  <ArrowUpRight />
                </span>
              </a>
            )}
          </nav>
        </div>
      </div>
    </div>

    {showSideNav ? (
      <>
        <StarBorder
          {...navGlowProps}
          className={`cnav cnav--prev${!prev ? " is-limit" : ""}${limitTip === "prev" ? " is-tip" : ""}`}
          href={prev ? `#/${group.route}/${prev.key}` : undefined}
          aria-label={prev ? "上一组" : "已经是第一个"}
          onClick={prev ? undefined : (e) => onLimitClick(e, "prev")}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M14.5 6.5 9 12l5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="cnav__label" aria-hidden="true">{prev ? "查看上一组" : "已经是第一个"}</span>
        </StarBorder>
        <StarBorder
          {...navGlowProps}
          className={`cnav cnav--next${!next ? " is-limit" : ""}${limitTip === "next" ? " is-tip" : ""}`}
          href={next ? `#/${group.route}/${next.key}` : undefined}
          aria-label={next ? "下一组" : "已经到底了"}
          onClick={next ? undefined : (e) => onLimitClick(e, "next")}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M9.5 6.5 15 12l-5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="cnav__label" aria-hidden="true">{next ? "查看下一组" : "已经到底了"}</span>
        </StarBorder>
      </>
    ) : null}

    <div ref={railRef} className="cscroll" onClick={jumpTo} role="presentation" aria-hidden="true">
      <div
        className="cscroll__thumb"
        onPointerDown={onThumbPointerDown}
        style={{
          height: `${thumbPct}%`,
          top: `${progress * (100 - thumbPct)}%`,
        }}
      />
    </div>
    </>
  );
}

// 默认音量 30%；「1分钟AI短剧」单独设 15%
const defaultVolume = (name) => (name && name.indexOf("1分钟AI短剧") >= 0 ? 0.15 : 0.3);

function VideoCarousel({ group, meta, items, catTitle, resetKey, onClose }) {
  const homePos = Math.max(0, items.findIndex((i) => i.home));
  const [pos, setPos] = useState(homePos);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [vol, setVol] = useState(() => defaultVolume(items[homePos]?.name));
  const [volOpen, setVolOpen] = useState(false);
  const [ctrlVisible, setCtrlVisible] = useState(true);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);
  const wheelLock = useRef(false);
  const ctrlTimer = useRef(null);
  const videoRef = useRef(null);
  const cardRef = useRef(null);
  const dragX = useRef(null);

  const total = items.length;
  const item = items[pos] || {};
  const portrait = item.h && item.w && item.h > item.w;
  const seq = ((pos - homePos + total) % total) + 1;

  const go = useCallback(
    (dir) => {
      setPos((p) => (p + dir + total) % total);
    },
    [total]
  );

  useEffect(() => setPos(homePos), [resetKey]);

  // Cloudflare Pages 静态托管不返回 HTTP 206 Range，MP4 无法拖动快进；
  // 作品视频改用同目录 HLS 分片（.m3u8 + .ts），按片段加载即可任意跳转，Safari 走原生 HLS
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !item.video) return undefined;
    const hlsSrc = item.video.replace(/\.mp4$/i, ".m3u8");
    let hls = null;
    let disposed = false;
    import("hls.js").then(({ default: Hls }) => {
      if (disposed || !v.isConnected) return;
      if (Hls.isSupported()) {
        hls = new Hls({ enableWorker: true, maxBufferLength: 30, backBufferLength: 30 });
        hls.loadSource(hlsSrc);
        hls.attachMedia(v);
        hls.on(Hls.Events.ERROR, (_e, data) => {
          if (data.fatal && data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hls?.destroy();
            hls = null;
            v.src = item.video;
          }
        });
      } else if (v.canPlayType("application/vnd.apple.mpegurl")) {
        v.src = hlsSrc;
      } else {
        v.src = item.video;
      }
    });
    return () => {
      disposed = true;
      hls?.destroy();
    };
  }, [item.video]);

  // 打开时给底层页面加静态模糊（不用 backdrop-filter），卸载还原
  useEffect(() => {
    const root = document.getElementById("root");
    root?.classList.add("defocus");
    return () => root?.classList.remove("defocus");
  }, []);

  // 键盘：空格播放/暂停；← 后退 5 秒、→ 快进 5 秒（输入框聚焦时不拦截）
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      const v = videoRef.current;
      if (!v) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (v.paused) v.play().catch(() => {});
        else v.pause();
        return;
      }
      if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
        if (!v.duration || !Number.isFinite(v.duration)) return;
        e.preventDefault();
        const step = 5;
        v.currentTime = Math.max(
          0,
          Math.min(v.duration, v.currentTime + (e.code === "ArrowRight" ? step : -step))
        );
        setCur(v.currentTime);
        setCtrlVisible(true);
        window.clearTimeout(ctrlTimer.current);
        if (!v.paused) {
          ctrlTimer.current = window.setTimeout(() => setCtrlVisible(false), 1200);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // 切换条目：暂停、回到封面缩略图，并按视频恢复默认音量
  useEffect(() => {
    const v = videoRef.current;
    const nextVol = defaultVolume(item.name);
    if (v) {
      v.pause();
      v.currentTime = 0;
      v.volume = nextVol;
    }
    setVol(nextVol);
    setMuted(false);
    setPlaying(false);
    setStarted(false);
    setVolOpen(false);
    setCtrlVisible(true);
    setCur(0);
    setDur(0);
  }, [pos]);

  // 播放中 1.2 秒无操作自动隐藏控制条；暂停时常驻
  useEffect(() => {
    window.clearTimeout(ctrlTimer.current);
    if (!playing) {
      setCtrlVisible(true);
      return;
    }
    setCtrlVisible(true);
    ctrlTimer.current = window.setTimeout(() => setCtrlVisible(false), 1200);
    return () => window.clearTimeout(ctrlTimer.current);
  }, [playing]);

  const showControls = () => {
    setCtrlVisible(true);
    window.clearTimeout(ctrlTimer.current);
    if (!videoRef.current || videoRef.current.paused) return;
    ctrlTimer.current = window.setTimeout(() => setCtrlVisible(false), 1200);
  };

  const onWheel = (e) => {
    if (wheelLock.current || Math.abs(e.deltaY) < 24) return;
    wheelLock.current = true;
    go(e.deltaY > 0 ? 1 : -1);
    window.setTimeout(() => {
      wheelLock.current = false;
    }, 550);
  };

  const onPointerDown = (e) => {
    dragX.current = e.clientX;
  };

  const onPointerUp = (e) => {
    if (dragX.current == null) return;
    const dx = e.clientX - dragX.current;
    dragX.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  const onLoadedMeta = () => {
    const v = videoRef.current;
    if (!v) return;
    const targetVol = defaultVolume(item.name);
    v.volume = targetVol;
    setVol(targetVol);
    setDur(v.duration || 0);
    // 切换到该条后主动播放；被浏览器自动播放策略拦截时保留封面暂停态
    v.play().catch(() => {});
  };

  // 点击空白处关闭；点到卡片 / 侧卡 / 控件 / 箭头 / 圆点时不关闭
  const closeOnBlank = (e) => {
    if (
      e.target.closest(
        ".vcard, .vflow, .vpage__arrow, .vpage__close, .vdots__item, .vcard__controls, .vseek, .vvol, .vctl"
      )
    )
      return;
    onClose();
  };

  // 点击画面本身切换播放 / 暂停；控件、进度条、音量、大播放键自行处理
  const onMediaClick = (e) => {
    if (e.target.closest(".vcard__controls, .vcard__bigplay, .vseek, .vvol")) return;
    togglePlay();
  };

  const onTime = () => {
    const v = videoRef.current;
    if (v) setCur(v.currentTime);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
    } else {
      v.pause();
    }
  };

  const onVol = (e) => {
    const v = videoRef.current;
    const val = parseFloat(e.target.value);
    setVol(val);
    if (v) {
      v.volume = val;
      v.muted = val === 0;
      setMuted(val === 0);
    }
  };

  const toggleFull = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      const el = cardRef.current;
      const req = el?.requestFullscreen?.();
      if (req && typeof req.catch === "function") req.catch(() => {});
    }
  };

  const seek = (e) => {
    const v = videoRef.current;
    if (!v || !dur) return;
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    v.currentTime = ratio * dur;
    setCur(ratio * dur);
  };

  const offsetOf = (i) => {
    let o = i - pos;
    if (o > total / 2) o -= total;
    if (o < -total / 2) o += total;
    return o;
  };

  return (
    <div
      className="vpage"
      onClick={closeOnBlank}
      onWheel={onWheel}
      role="dialog"
      aria-modal="true"
      aria-label={group.name}
    >
      <header className="vpage__bar">
        <p className="vpage__brand">
          WUXIULIN <i>/</i> {group.name} <i>·</i> {catTitle}
        </p>
        <button className="vpage__close" type="button" onClick={onClose}>
          关闭 <span aria-hidden="true">×</span>
        </button>
      </header>

      <button
        className="vpage__arrow vpage__arrow--left"
        type="button"
        aria-label="上一个"
        onClick={() => go(-1)}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M14.5 6.5 9 12l5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button
        className="vpage__arrow vpage__arrow--right"
        type="button"
        aria-label="下一个"
        onClick={() => go(1)}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9.5 6.5 15 12l-5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className="vstage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        {items.map((it, i) => {
          const o = offsetOf(i);
          if (o === 0) return null;
          const side = o < 0 ? "l" : "r";
          const depth = Math.abs(o) === 1 ? "1" : "2";
          return (
            <button
              key={it.src}
              className={`vflow vflow--${side}${depth}`}
              type="button"
              aria-label={it.name}
              onClick={() => setPos(i)}
            >
              <img src={it.src} alt={it.name} loading="lazy" />
              <span className="vflow__play" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                </svg>
              </span>
              <span className="vflow__cap">
                <span className="vflow__title">{cleanTitle(it.name)}</span>
                {it.note ? <span className="vflow__note">{it.note}</span> : null}
              </span>
            </button>
          );
        })}

        <figure
          ref={cardRef}
          className={`vcard${portrait ? " is-portrait" : ""}`}
          key={item.video || item.src}
        >
          <div className="vcard__media" onMouseMove={showControls} onClick={onMediaClick}>
            {item.src && !started ? (
              <img className="vcard__backdrop" src={item.src} alt="" aria-hidden="true" loading="lazy" decoding="async" />
            ) : null}
            {item.video ? (
              <video
                ref={videoRef}
                className={portrait ? "is-portrait" : ""}
                playsInline
                controlsList="nodownload"
                disablePictureInPicture
                preload="metadata"
                onLoadedMetadata={onLoadedMeta}
                onTimeUpdate={onTime}
                onPlay={() => { setPlaying(true); setStarted(true); }}
                onPause={() => setPlaying(false)}
              />
            ) : (
              <img src={item.src} alt={item.name} loading="lazy" />
            )}
            {item.video && !started ? (
              <img className="vcard__poster" src={item.src} alt={item.name} />
            ) : null}
            <span className="vcard__tag">
              {meta.en} · {String(seq).padStart(2, "0")}
            </span>

            {!playing && item.video ? (
              <button className="vcard__bigplay" type="button" aria-label="播放" onClick={(e) => { e.stopPropagation(); togglePlay(); }}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                </svg>
              </button>
            ) : null}

            {item.video ? (
              <div
                className={`vcard__controls${playing && !ctrlVisible ? " is-hidden" : ""}`}
                onClick={(e) => e.stopPropagation()}
              >
                <button type="button" className="vctl" aria-label={playing ? "暂停" : "播放"} onClick={togglePlay}>
                  {playing ? (
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                    </svg>
                  )}
                </button>
                <span className="vcard__time">
                  {fmtTime(cur)} / {fmtTime(dur)}
                </span>
                <div className="vseek" onClick={seek} role="slider" aria-label="播放进度">
                  <div className="vseek__fill" style={{ width: `${dur ? (cur / dur) * 100 : 0}%` }} />
                </div>
                <div className={`vvol${volOpen ? " is-open" : ""}`}>
                  <button type="button" className="vctl" aria-label="音量" onClick={() => setVolOpen((o) => !o)}>
                    {vol === 0 ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
                        <path d="m16 9 5 6m0-6-5 6" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
                        <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12" />
                      </svg>
                    )}
                  </button>
                  <input
                    className="vvol__range"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={vol}
                    onChange={onVol}
                    aria-label="音量"
                  />
                </div>
                <button type="button" className="vctl" aria-label="全屏" onClick={toggleFull}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  </svg>
                </button>
              </div>
            ) : null}
          </div>

          <figcaption className="vcard__cap">
            <div className="vcard__cap-text">
              <h3 className="vcard__cap-title">
                {cleanTitle(item.name)}
                {item.duration ? <span className="vcard__cap-dur"> · {item.duration}</span> : null}
              </h3>
              <p className="vcard__cap-desc">{item.note || meta.lead || group.lead}</p>
            </div>
            <span className="vcard__cap-en">{meta.en}</span>
          </figcaption>
        </figure>

      </div>

      <footer className="vpage__foot">
        <p className="vpage__hint">拖拽 / 滚轮切换 · ESC 关闭</p>
        <div className="vdots" aria-label="进度">
          {items.map((it, i) => (
            <button
              key={it.src}
              type="button"
              className={`vdots__item${i === pos ? " is-active" : ""}`}
              aria-label={`第 ${i + 1} 个`}
              onClick={() => setPos(i)}
            />
          ))}
        </div>
      </footer>
    </div>
  );
}
