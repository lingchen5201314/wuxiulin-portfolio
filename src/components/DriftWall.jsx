import { useEffect, useState } from "react";
import works from "../data/works-raw.json";
import { groups } from "../data/groups";
import { ArrowUpRight } from "./Icons";
import DriftWallRb from "./DriftWallRb";
import StarBorder from "./StarBorder";
import LightboxBackdrop from "./LightboxBackdrop";
import ProtectedCanvas from "./ProtectedCanvas";
import "../styles/drift-wall.css";

const EN_MAP = {};
groups.forEach((g) =>
  Object.entries(g.cats || {}).forEach(([k, v]) => {
    EN_MAP[`${g.key}/${k}`] = v.en;
  })
);

// 首页已展示的分类：AIGC 的 featured 与 AI 模型的 ROW_ORDER
const AIGC_HOME = new Set(["01", "15", "10", "03", "04", "14"]);
const MODEL_HOME = new Set(["05", "09", "01", "10"]);
const isImage = (i) => !i.name.includes("封面") && /\.(jpg|jpeg|png|webp)$/i.test(i.name);

const collect = (arr, home, group) =>
  arr
    .filter((c) => !home.has(c.key))
    .flatMap((c) =>
      (c.images || [])
        .filter(isImage)
        .map((i) => ({
          src: i.src,
          w: i.w || 1000,
          h: i.h || 1000,
          name: i.name,
          group,
          cat: c.key,
          title: c.title
        }))
    );

// 未在首页展示的全部作品（漂流墙与「查看全部」详情页共用）
export const archiveItems = [
  ...collect(works.aigc, AIGC_HOME, "aigc"),
  ...collect(works.models, MODEL_HOME, "models")
];

const WALL_COLS = 5;
const WALL_COUNT = 60;

// 漂流墙不展示「乱涂彩世界」「王者荣耀风格」「英雄联盟风格」
const EXCLUDE_WALL_CATS = new Set(["models/11", "aigc/08", "aigc/09"]);
// 漂流墙单独排除的指定图片
const EXCLUDE_WALL_SRCS = new Set([
  "/media/works/models/06/11.jpg",
  "/media/works/aigc/16/07.jpg"
]);
// 指定加入「同人类创作」下的 5 张
const FEATURED_SRCS = [
  "/media/works/aigc/05/21.jpg",
  "/media/works/aigc/05/22.jpg",
  "/media/works/aigc/05/23.jpg",
  "/media/works/aigc/05/24.jpg",
  "/media/works/aigc/05/25.jpg"
];
// 额外从这 3 个文件夹各取前 3 张 + 后 3 张
const EXTRA_PICK = [
  { key: "10", n: 3 }, // 绝区零类插画
  { key: "03", n: 3 }, // 杂志封面类
  { key: "07", n: 3 }  // 张力构图
];

// 固定精选 + 其余未展示分类均匀抽取，共 60 张
const pickWallItems = () => {
  const featured = FEATURED_SRCS.map((src) => archiveItems.find((i) => i.src === src))
    .filter((i) => i && !EXCLUDE_WALL_SRCS.has(i.src))
    .map((i) => ({ image: i.src, title: i.title, w: i.w, h: i.h, group: i.group, cat: i.cat }));
  const extras = EXTRA_PICK.flatMap(({ key, n }) => {
    const c = works.aigc.find((x) => x.key === key);
    if (!c) return [];
    const imgs = (c.images || []).filter(isImage).filter((i) => !EXCLUDE_WALL_SRCS.has(i.src));
    return [...imgs.slice(0, n), ...imgs.slice(-n)].map((i) => ({
      image: i.src,
      title: c.title,
      w: i.w,
      h: i.h,
      group: "aigc",
      cat: key
    }));
  });
  const pinned = [...featured, ...extras];
  const pinnedSet = new Set(pinned.map((i) => i.image));

  const hiddenCats = [
    ...works.aigc
      .filter((c) => !AIGC_HOME.has(c.key) && !EXCLUDE_WALL_CATS.has(`aigc/${c.key}`))
      .map((c) => ({ ...c, _group: "aigc" })),
    ...works.models
      .filter((c) => !MODEL_HOME.has(c.key) && !EXCLUDE_WALL_CATS.has(`models/${c.key}`))
      .map((c) => ({ ...c, _group: "models" }))
  ];
  const rest = WALL_COUNT - pinned.length;
  const base = Math.floor(rest / hiddenCats.length);
  const extra = rest - base * hiddenCats.length;
  const picked = [...pinned];
  hiddenCats.forEach((c, ci) => {
    const imgs = (c.images || [])
      .filter(isImage)
      .filter((i) => !EXCLUDE_WALL_SRCS.has(i.src))
      .filter((i) => !pinnedSet.has(i.src));
    const n = Math.min(base + (ci < extra ? 1 : 0), imgs.length);
    for (let k = 0; k < n; k++) {
      const idx = Math.floor(((k + 0.5) * imgs.length) / n);
      const it = imgs[idx];
      if (it) picked.push({ image: it.src, title: c.title, w: it.w, h: it.h, group: c._group, cat: c.key });
    }
  });
  // 固定步长打散，保证每次渲染顺序一致
  const out = [];
  let pos = 0;
  const step = 17;
  for (let k = 0; k < picked.length; k++) {
    pos = (pos + step) % picked.length;
    if (picked[pos]) out.push(picked[pos]);
  }
  return out.slice(0, WALL_COUNT);
};

const WALL_ITEMS = pickWallItems();

export default function DriftWall() {
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const onWallClick = (e) => {
    const tile = e.target.closest?.("[data-tile-id]");
    if (!tile || !tile.dataset.src) return;
    const group = tile.dataset.group;
    const cat = tile.dataset.cat;
    const catData = works[group]?.find((c) => c.key === cat);
    setLightbox({
      src: tile.dataset.src,
      title: tile.dataset.title,
      group,
      cat,
      en: EN_MAP[`${group}/${cat}`] || "",
      count: catData?.count ?? catData?.images?.length ?? 0
    });
  };

  return (
    <section className="drift" id="sec-drift">
      <div className="container">
        <div className="drift__head">
          <div>
            <p className="drift__eyebrow">
              <i aria-hidden="true" />
              MORE ARCHIVE / DRIFT WALL
            </p>
            <h2 className="drift__title">更多作品漂流墙</h2>
          </div>
          <p className="drift__note">
            AIGC设计、AI模型部分作品展示，更多作品等待你的发现
            <br />
            点击图片放大
          </p>
        </div>

        <div className="drift__wall" onClick={onWallClick} aria-label="更多作品漂流墙">
          <DriftWallRb
            items={WALL_ITEMS}
            columns={WALL_COLS}
            tileWidth={210}
            tileHeight={140}
            gap={16}
            radius={10}
            tilt={0}
            turn={0}
            roll={0}
            perspective={1200}
            depth={0}
            speed={38}
            direction="up"
            variance={0.35}
            parallax={0}
            autoRatio
            planeScale={1}
            pauseOnHover={false}
            lift={48}
            fade={0.55}
            dim={0.82}
            overlayColor="#0b0b0c"
          />
        </div>

      </div>

      {lightbox ? (
        <div className="drift__lightbox" onClick={() => setLightbox(null)} role="dialog" aria-modal="true" aria-label="作品放大">
          <LightboxBackdrop />
          <button className="drift__close" type="button" onClick={() => setLightbox(null)} aria-label="关闭">
            关闭 <span aria-hidden="true">×</span>
          </button>
          <div className="drift__lightbox-inner">
            <figure className="drift__figure" onClick={(e) => e.stopPropagation()}>
              <ProtectedCanvas src={lightbox.src} alt={lightbox.title} maxWidth={1200} />
              <figcaption>
                <span className="drift__cap-left">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M2 2 C7.2 7.2 9.8 9.8 12 9.8 C14.2 9.8 16.8 7.2 22 2 C16.8 7.2 14.2 9.8 14.2 12 C14.2 14.2 16.8 16.8 22 22 C16.8 16.8 14.2 14.2 12 14.2 C9.8 14.2 7.2 16.8 2 22 C7.2 16.8 9.8 14.2 9.8 12 C9.8 9.8 7.2 7.2 2 2 Z" />
                  </svg>
                  <span>
                    {lightbox.group === "aigc"
                      ? `AIGC设计丨${lightbox.title}`
                      : lightbox.group === "models"
                        ? `AI模型丨${lightbox.title}`
                        : lightbox.title}
                  </span>
                </span>
                <span className="drift__cap-right">
                  {lightbox.en}
                  <i aria-hidden="true" />
                  {lightbox.count} 件
                </span>
              </figcaption>
            </figure>
            <StarBorder
              as="a"
              className="drift__all-btn"
              href={`#/${lightbox.group}/${lightbox.cat}`}
              onClick={(e) => {
                e.preventDefault();
                sessionStorage.setItem("drift:targetSrc", lightbox.src);
                window.__driftTargetSrc = lightbox.src;
                setLightbox(null);
                window.location.hash = `#/${lightbox.group}/${lightbox.cat}`;
              }}
              theme="dark"
              color="#4f66f2"
              trailColor="#16e0e7"
              duration={4}
              radius={100}
              glow={0.6}
              sparkle
              backgroundColor="transparent"
              borderColor="rgba(255, 255, 255, 0.18)"
            >
              查看全部
              <ArrowUpRight />
            </StarBorder>
            <span className="drift__all-hint" aria-hidden="true">
              查看该系列 共 {lightbox.count} 张图片
            </span>
          </div>
        </div>
      ) : null}
    </section>
  );
}
