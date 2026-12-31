import { useEffect, useMemo, useRef } from "react";
import GroupSection from "./GroupSection";
import GooeyNav from "./GooeyNav";
import { SiteFooter } from "./Contact";
import { groups } from "../data/groups";
import "../styles/group-page.css";

// 模块级记住视频播放位置：分类切换导致视频重建时从这里恢复，画面不会跳回开头
let savedTime = 0;

// 全部分类「AIGC 设计」页前两排的指定顺序，其余分类保持原相对顺序
const AIGC_ALL_ORDER = ["01", "04", "15", "02", "14", "10", "03", "12"];

export default function GroupPage({ group, data }) {
  const all = useMemo(() => {
    const keys = data.map((c) => c.key);
    if (group.key !== "aigc") return keys;
    const head = AIGC_ALL_ORDER.filter((k) => keys.includes(k));
    return [...head, ...keys.filter((k) => !head.includes(k))];
  }, [data, group.key]);
  const total = data.reduce((n, c) => n + c.count, 0);
  const videoRef = useRef(null);

  const switchItems = useMemo(
    () => groups.map((g) => ({ label: g.name, href: `#/${g.route}` })),
    []
  );
  const switchIndex = Math.max(0, groups.findIndex((g) => g.key === group.key));

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return undefined;
    const restore = () => {
      if (savedTime > 0 && Number.isFinite(v.duration)) {
        try {
          v.currentTime = Math.min(savedTime, v.duration - 0.05);
        } catch { /* 元数据未就绪时忽略 */ }
      }
      v.play().catch(() => {});
    };
    if (v.readyState >= 1) restore();
    else v.addEventListener("loadedmetadata", restore, { once: true });

    const remember = () => { if (v.currentTime > 0) savedTime = v.currentTime; };
    v.addEventListener("timeupdate", remember);
    return () => {
      remember();
      v.removeEventListener("loadedmetadata", restore);
      v.removeEventListener("timeupdate", remember);
    };
  }, []);

  return (
    <main className="page">
      {/* 整块说明区：视频背景 + 居中露出的人脸 + 左侧文案 */}
      <header className="ghero">
        <div className="ghero__media">
          <video
            ref={videoRef}
            className="ghero__video"
            src="/media/group-banner.mp4"
            poster="/media/group-banner-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            controlsList="nodownload"
            disablePictureInPicture
            preload="auto"
          />
          <div className="ghero__veil" aria-hidden="true" />
          <div className="ghero__scan" aria-hidden="true" />
        </div>

        <div className="container ghero__inner">
          <div className="ghero__content">
            <p className="ghero__eyebrow">
              <span className="ghero__eyebrow-dot" aria-hidden="true" />
              PORTFOLIO / {group.index}
            </p>
            <span className="ghero__headline">
              <h1 className="ghero__title">{group.en}</h1>
              <span className="ghero__dust" aria-hidden="true">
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
            </span>
            <p className="ghero__lead">{group.lead}</p>
            <p className="ghero__count">
              <strong>{data.length}</strong> 个主题分类
              <span className="ghero__count-sep" aria-hidden="true" />
              <strong>{total}</strong> 件作品
            </p>
          </div>
        </div>
      </header>

      {/* 分类切换：GooeyNav 液态果冻切换，沿用原主题色与胶囊排版 */}
      <div className="gswitch-wrap">
        <GooeyNav
          items={switchItems}
          activeIndex={switchIndex}
          theme="dark"
          color="#364fda"
          activeTextColor="#ffffff"
          size="md"
          frame={false}
          animationTime={600}
          particleCount={15}
          spread={56}
          timeVariance={300}
          gooeyness={0.5}
          wobble={0.5}
          hoverEffect
          heartbeatInterval={3000}
          heartbeatScale={1.15}
          className="gswitch"
        />
      </div>

      <GroupSection group={group} data={data} keys={all} lead={false} head={false} dense />

      <SiteFooter />
    </main>
  );
}
