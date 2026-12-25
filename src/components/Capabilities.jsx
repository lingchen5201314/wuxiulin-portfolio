import { capabilities } from "../data/site";
import Reveal from "./Reveal";
import "../styles/capabilities.css";

export default function Capabilities() {
  return (
    <section className="caps" id="sec-caps">
      <div className="container">
        <Reveal className="gsec__head">
          <div className="gsec__title">
            <span className="gsec__idx">06</span>
            <h2 className="gsec__h2">
              <span className="gsec__title-text">STRENGTHS</span>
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
            <p className="gsec__lead">
              身兼设计、动画与 AI 创作多重身份，从概念到交付、从沟通到协作，各流程都熟悉了解。少些反复对接，
              多些高效推进，让每一次合作更便捷顺畅。
            </p>
          </div>

          <div className="gsec__side">
            <div className="gsec__side-row">
              <span className="gsec__side-title">个人优势</span>
              <i className="gsec__side-dot" aria-hidden="true" />
            </div>
            <p className="gsec__side-desc">定义视觉 · 定义交互 · 落地交付</p>
          </div>
        </Reveal>

        <div className="caps__grid">
          {capabilities.map((cap, i) => (
            <Reveal key={cap.index} className="cap" delay={(i % 3) * 70}>
              <span className={`cap__icon cap__icon--${i + 1}`} aria-hidden="true" />
              <span className="cap__sparks" aria-hidden="true">
                <i /><i /><i />
              </span>
              <div className="cap__top">
                <span className="cap__index">{cap.index}</span>
                <span className="cap__en">{cap.en}</span>
              </div>
              <div className="cap__body">
                <h4 className="cap__title">{cap.title}</h4>
                <p className="cap__desc">{cap.desc}</p>
              </div>
              <div className="cap__metric">
                <div className="cap__metric-col">
                  <p className="cap__stat">
                    <strong>{cap.stat}</strong>
                    <span className="cap__stat-unit">{cap.statUnit}</span>
                  </p>
                  <span className="cap__stat-sub">{cap.statSub}</span>
                </div>
                <div className="cap__metric-col">
                  <span className="cap__stat-name">{cap.statName}</span>
                  <span className="cap__stat-name-sub">{cap.statNameSub}</span>
                </div>
              </div>
              <ul className="cap__tags">
                {cap.tags.map((tag) => (
                  <li key={tag} className="cap__tag">
                    {tag}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
