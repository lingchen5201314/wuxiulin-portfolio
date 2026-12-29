import { useEffect, useState } from "react";
import { ArrowUpRight } from "./Icons";
import Reveal from "./Reveal";
import WorkCard from "./WorkCard";
import StarBorder from "./StarBorder";
import ContactTitle from "./ContactTitle";
import ProfileCard from "./ProfileCard";

const XHS_URL = "https://www.xiaohongshu.com/user/profile/635a2b3e000000001802faa0";
const XHS_TITLE_LINES = [
  [{ text: "MORE AI DESIGN" }],
  [{ text: "更多作品", accent: true }],
];

export default function GroupSection({
  group,
  data,
  keys,
  lead = true,
  head = true,
  showMore = true,
  dense = false,
}) {
  const list = (keys || group.featured || [])
    .map((k) => data.find((c) => c.key === k))
    .filter(Boolean);

  const total = data.reduce((n, c) => n + c.count, 0);
  const [xhsModal, setXhsModal] = useState(false);

  useEffect(() => {
    if (!xhsModal) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setXhsModal(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [xhsModal]);

  return (
    <>
    <section className={`gsec ${head ? "" : "gsec--flush"} ${group.key === "aigc" ? "gsec--xhs" : ""}`} id={lead ? `sec-${group.route}` : undefined}>
      <div className="container">
        {head ? (
          <Reveal className="gsec__head">
            <div className="gsec__title">
              <span className="gsec__idx">{group.index}</span>
              <h2 className="gsec__h2">
                <span className="gsec__title-text">{group.en}</span>
                <svg className="gsec__star" viewBox="0 0 24 24" aria-hidden="true">
                  <g className="gsec__star-main">
                    <path
                      className="gsec__star-body"
                      fill="currentColor"
                      d="M2 2 C7.2 7.2 9.8 9.8 12 9.8 C14.2 9.8 16.8 7.2 22 2 C16.8 7.2 14.2 9.8 14.2 12 C14.2 14.2 16.8 16.8 22 22 C16.8 16.8 14.2 14.2 12 14.2 C9.8 14.2 7.2 16.8 2 22 C7.2 16.8 9.8 14.2 9.8 12 C9.8 9.8 7.2 7.2 2 2 Z"
                    />
                  </g>
                  <g transform="translate(17.42 -1.88) scale(0.32)">
                    <g className="gsec__star-mini">
                      <path
                        fill="currentColor"
                        d="M2 2 C7.2 7.2 9.8 9.8 12 9.8 C14.2 9.8 16.8 7.2 22 2 C16.8 7.2 14.2 9.8 14.2 12 C14.2 14.2 16.8 16.8 22 22 C16.8 16.8 14.2 14.2 12 14.2 C9.8 14.2 7.2 16.8 2 22 C7.2 16.8 9.8 14.2 9.8 12 C9.8 9.8 7.2 7.2 2 2 Z"
                      />
                    </g>
                  </g>
                </svg>
              </h2>
              {lead ? <p className="gsec__lead">{group.lead}</p> : null}
            </div>

            <div className="gsec__side">
              <p className="gsec__en">{group.name}</p>
              <span className="gsec__count">
                {data.length} 个分类 / {total} 件作品
              </span>
              {showMore ? (
                <span className="gsec__more-wrap">
                  <a className="gsec__more" href={`#/${group.route}`}>
                    <span className="gsec__more__text">查看全部 {total} 件</span>
                    <ArrowUpRight />
                  </a>
                </span>
              ) : null}
            </div>
          </Reveal>
        ) : null}

        <div
          className={`gsec__cards ${list.length <= 2 ? "is-wide" : ""} ${
            dense && list.length >= 5 ? "is-dense" : ""
          }`}
        >
          {list.map((cat, i) =>
            head ? (
              <Reveal key={cat.key} className="gsec__card" delay={Math.min(i, 5) * 60}>
                <WorkCard group={group} cat={cat} />
              </Reveal>
            ) : (
              // 二级「查看全部」页：所有分类直接渲染，不依赖滚动渐入，避免不滚动就看不到
              <div key={cat.key} className="gsec__card">
                <WorkCard group={group} cat={cat} eager />
              </div>
            )
          )}
        </div>

        {group.key === "aigc" ? (
          <div className="gsec__xhs">
            <div className="gsec__xhs-body">
              <div className="gsec__xhs-left">
                <div className="gsec__xhs-kicker">
                  <div className="gsec__xhs-kicker-row">
                    <i aria-hidden="true" />
                    <span>小红书主页</span>
                  </div>
                  <p>更多 AI 设计相关作品 · 可跳转小红书主页</p>
                </div>
                <ContactTitle lines={XHS_TITLE_LINES} />
                <a
                  className="gsec__xhs-url"
                  href={XHS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => { e.preventDefault(); setXhsModal(true); }}
                >
                  {XHS_URL}
                </a>
                <div>
                  <a
                    className="gsec__xhs-pill"
                    href={XHS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => { e.preventDefault(); setXhsModal(true); }}
                  >
                    <span aria-hidden="true">+</span> 前往小红书
                  </a>
                </div>
              </div>
              <StarBorder
                as="button"
                className="xhs-ticket"
                onClick={() => setXhsModal(true)}
                aria-label="打开小红书主页"
                theme="dark"
                color="#4f66f2"
                trailColor="#16e0e7"
                duration={4}
                radius={24}
                glow={0.6}
                hover="revealLap"
                sparkle
                backgroundColor="transparent"
                borderColor="rgba(255, 255, 255, 0.14)"
              >
                <div className="xhs-ticket__inner">
                  <div className="xhs-ticket__media">
                    <img src="/media/xhs-profile-crop.jpg" alt="小红书主页：凌晨 | Lingchen Art" loading="lazy" decoding="async" />
                  </div>
                  <div className="xhs-ticket__band">
                    <div className="xhs-ticket__title">
                      <strong>LINGCHEN ART</strong>
                      <span>XIAOHONGSHU · AIGC DESIGN</span>
                    </div>
                    <div className="xhs-ticket__desc">
                      <svg className="xhs-ticket__globe" viewBox="0 0 48 48" aria-hidden="true">
                        <g className="xhs-ticket__globe-frame">
                          <path d="M3 9V3h6M39 3h6v6M45 39v6h-6M9 45H3v-6" />
                          <path d="M24 4v4M24 40v4M4 24h4M40 24h4" />
                        </g>
                        <circle cx="24" cy="24" r="14.5" />
                        <ellipse cx="24" cy="24" rx="6.2" ry="14.5" />
                        <ellipse cx="24" cy="24" rx="11.4" ry="14.5" />
                        <line x1="24" y1="9.5" x2="24" y2="38.5" />
                        <ellipse cx="24" cy="24" rx="14.5" ry="5.2" />
                        <ellipse cx="24" cy="24" rx="14.5" ry="10" />
                        <line x1="9.5" y1="24" x2="38.5" y2="24" />
                        <g className="xhs-ticket__globe-orbit">
                          <ellipse cx="24" cy="24" rx="19.5" ry="6.5" transform="rotate(-26 24 24)" />
                          <circle cx="42.5" cy="15.4" r="1.6" />
                        </g>
                        <g className="xhs-ticket__globe-nodes">
                          <circle cx="24" cy="14" r="1.1" />
                          <circle cx="34.2" cy="24" r="1.1" />
                          <circle cx="17.8" cy="31.4" r="1.1" />
                        </g>
                      </svg>
                      <span>MORE AI DESIGN<br />WORKS · FOLLOW ME</span>
                    </div>
                    <i className="xhs-ticket__pixels" aria-hidden="true" />
                  </div>
                </div>
                <div className="xhs-ticket__badge" aria-hidden="true">
                  <ProfileCard
                    className="xhs-badge-card"
                    theme="dark"
                    radius={0}
                    holo={0.9}
                    glare={0.55}
                    tiltStrength={18}
                    parallax={0}
                    enableTilt
                    intro={false}
                    iconUrl="/media/holo-tile.svg"
                    patternSize="36px 36px"
                  >
                    <img className="xhs-badge-card__img" src="/media/xhs-badge.png" alt="" loading="lazy" decoding="async" draggable={false} />
                  </ProfileCard>
                </div>
              </StarBorder>
            </div>
          </div>
        ) : null}
      </div>
    </section>

    {group.key === "aigc" && xhsModal ? (
      <>
        <div
          className="xhs-modal"
          role="dialog"
          aria-modal="true"
          aria-label="现在是否前往小红书"
          onClick={(e) => { if (e.target === e.currentTarget) setXhsModal(false); }}
        >
          <div className="xhs-modal__sway">
            <div className="xhs-modal__stage">
              <ProfileCard
                className="xhs-modal__holo-card"
                theme="dark"
                radius={0}
                holo={0.75}
                glare={0.45}
                tiltStrength={12}
                parallax={0}
                enableTilt
                intro={false}
                iconUrl="/media/holo-tile.svg"
                patternSize="36px 36px"
              >
                <div className="xhs-modal__card" aria-hidden="true">
                  <img className="xhs-layer" src="/media/xhs-modal/1.png" alt="" draggable={false} />
                  <img className="xhs-layer" src="/media/xhs-modal/3.png" alt="" draggable={false} />
                  <img className="xhs-layer xhs-layer--text-head" src="/media/xhs-modal/4.png" alt="" draggable={false} />
                  <img className="xhs-layer xhs-layer--text-above" src="/media/xhs-modal/4.png" alt="" draggable={false} />
                  <img className="xhs-layer xhs-layer--text-rest" src="/media/xhs-modal/4.png" alt="" draggable={false} />
                  <img className="xhs-layer xhs-layer--foot" src="/media/xhs-modal/5.png" alt="" draggable={false} />
                  <div className="xhs-modal__btn-wrap xhs-modal__btn-wrap--later">
                    <img className="xhs-modal__btn-img xhs-modal__btn-img--later" src="/media/xhs-modal/btn-later.png" alt="" draggable={false} />
                    <button type="button" className="xhs-modal__btn-hit" aria-label="以后再说" onClick={() => setXhsModal(false)} />
                  </div>
                  <div className="xhs-modal__btn-wrap xhs-modal__btn-wrap--go">
                    <img className="xhs-modal__btn-img xhs-modal__btn-img--go" src="/media/xhs-modal/btn-go.png" alt="" draggable={false} />
                    <button
                      type="button"
                      className="xhs-modal__btn-hit"
                      aria-label="现在就去"
                      onClick={() => {
                        window.open(XHS_URL, "_blank", "noopener,noreferrer");
                        setXhsModal(false);
                      }}
                    />
                  </div>
                </div>
                <img className="xhs-layer xhs-layer--avatar" src="/media/xhs-modal/badge-avatar.png" alt="" draggable={false} />
              </ProfileCard>
            </div>
          </div>
        </div>
      </>
    ) : null}
    </>
  );
}
