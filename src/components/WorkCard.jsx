import { ArrowUpRight } from "./Icons";
import BorderGlow from "./BorderGlow";

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/* 卡片的配色：蓝紫粉三色描边（取自 BorderGlow 的默认渐变），加一道紫蓝外发光 */
const CARD_GLOW_COLORS = ["#c084fc", "#f472b6", "#38bdf8"];

export default function WorkCard({ group, cat, badge, eager = false }) {
  const items = cat.images || [];
  const cover = items.find((i) => i.src === cat.cover) || items[0] || {};
  const ratio = clamp(
    (cover.w || cat.coverW || 1) / (cover.h || cat.coverH || 1),
    0.7,
    1.72
  );
  const hasVideo = items.some((i) => i.vtype === "video");

  return (
    <BorderGlow
      href={`#/${group.route}/${cat.key}`}
      className="wcard"
      backgroundColor="#111111"
      borderRadius={14}
      glowColor="252 92 78"
      glowRadius={26}
      glowIntensity={1.8}
      edgeSensitivity={10}
      coneSpread={34}
      fillOpacity={0.55}
      colors={CARD_GLOW_COLORS}
    >
      <div className="wcard__head">
        <span className="wcard__name">
          <span className="wcard__spark" aria-hidden="true">
            ✦
          </span>
          {cat.title}
        </span>
        <span className="wcard__badge">{badge || group.name}</span>
      </div>

      <div className="wcard__media" style={{ aspectRatio: ratio }}>
        <img src={cat.cover} alt={cat.title} loading={eager ? "eager" : "lazy"} decoding="async" />
        <span className="wcard__veil" />
        <span className="wcard__count">
          {items.length} {hasVideo ? "部" : "件"}
        </span>
        {hasVideo ? <span className="wcard__play" aria-hidden="true" /> : null}
        <span className="wcard__go">
          <ArrowUpRight />
        </span>
      </div>
    </BorderGlow>
  );
}
