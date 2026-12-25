import { useRef, useState } from "react";
import { aboutFacts, aboutIntro, aboutNumbers, aboutTags, career, profile } from "../data/site";
import { ArrowUpRight } from "./Icons";
import Reveal from "./Reveal";
import SlingButton from "./SlingButton";
import SplitText from "./SplitText";
import FoldText from "./FoldText";
import CountUp from "./CountUp";
import StarBorder from "./StarBorder";
import CareerBeam from "./CareerBeam";
import "../styles/about.css";

/* 倾斜的全息卡片：默认歪着，鼠标进入后摆正、跟随指针做 3D 倾斜并透出虹彩 */
function HoloCard() {
  const ref = useRef(null);
  const [state, setState] = useState({ hover: false, mx: 50, my: 50, rx: 0, ry: 0 });

  const onMove = (e) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const px = (e.clientX - box.left) / box.width;
    const py = (e.clientY - box.top) / box.height;
    setState({
      hover: true,
      mx: Math.max(0, Math.min(100, px * 100)),
      my: Math.max(0, Math.min(100, py * 100)),
      ry: (px - 0.5) * 16,
      rx: -(py - 0.5) * 14,
    });
  };

  const reset = () => setState((s) => ({ ...s, hover: false, mx: 50, my: 50, rx: 0, ry: 0 }));

  return (
    <figure className="holo" ref={ref} onMouseMove={onMove} onMouseLeave={reset}>
      <div
        className={`holo__card ${state.hover ? "is-hover" : ""}`}
        style={{
          "--mx": `${state.mx}%`,
          "--my": `${state.my}%`,
          "--rx": `${state.rx}deg`,
          "--ry": `${state.ry}deg`,
        }}
      >
        <img className="holo__photo" src="/media/portrait-card.png" alt={`${profile.name} 的个人卡片`} loading="lazy" decoding="async" />
        <span className="holo__sheen" aria-hidden="true" />
        <span className="holo__glare" aria-hidden="true" />
        <span className="holo__edge" aria-hidden="true" />
      </div>
      <figcaption className="holo__cap">
        <span>LIVE PHOTO · 2026</span>
        <span>MOVE TO FLATTEN</span>
      </figcaption>
    </figure>
  );
}

export default function About() {
  return (
    <section className="about" id="about">
      <div className="container">
        <Reveal className="about__head">
          <span className="gsec__idx">01</span>
          <h2 className="about__head-title">
            <span className="about__head-title-text">WORK EXPERIENCE</span>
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
          <p className="about__head-sub">个人经历 / ABOUT ME</p>
        </Reveal>

        <div className="ame">
          <Reveal delay={80}>
            <HoloCard />
          </Reveal>

          <div className="ame__body">
            <div className="ame__card">
              <Reveal className="ame__facts" delay={90}>
                {aboutFacts.map((f) => {
                  const inner = (
                    <>
                      <span className="ame__fact-key">{f.key}</span>
                      <span className="ame__fact-val">
                        <FoldText
                          text={f.value}
                          trigger="hover"
                          foldStyle="paper"
                          hinge="top"
                          splitBy="char"
                          fontSize="inherit"
                          fontWeight="inherit"
                          duration={0.6}
                          stagger={0.035}
                          hoverRefold={false}
                        />
                        {f.href ? <ArrowUpRight className="ame__fact-arrow" /> : null}
                      </span>
                    </>
                  );
                  const style = { order: f.order, gridColumn: `span ${f.span}` };
                  return f.href ? (
                    <a key={f.key} className="ame__fact" href={f.href} style={style} data-order={f.order}>
                      {inner}
                    </a>
                  ) : (
                    <div key={f.key} className="ame__fact" style={style} data-order={f.order}>
                      {inner}
                    </div>
                  );
                })}
                <div className="ame__fact ame__fact--mark" style={{ order: 3, gridColumn: "span 8" }} data-order="3">
                  <SlingButton
                    padColor="#ffffff"
                    iconColor="var(--accent)"
                    accentColor="#ffffff"
                    wellColor="rgba(255,255,255,0.06)"
                    bandColor="rgba(255,255,255,0.18)"
                    size={34}
                    ariaLabel="发送"
                  >
                    <span className="ame-star" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M12 2 C12 7 17 12 22 12 C17 12 12 17 12 22 C12 17 7 12 2 12 C7 12 12 7 12 2 Z" />
                      </svg>
                    </span>
                  </SlingButton>
                </div>
              </Reveal>

              <Reveal className="ame__intro">
                <h3 className="ame__title">
                  <FoldText
                    text="Hi, I'm "
                    color="#ffffff"
                    trigger="hover"
                    foldStyle="paper"
                    hinge="top"
                    splitBy="char"
                    fontSize="inherit"
                    fontWeight="inherit"
                    duration={0.6}
                    stagger={0.028}
                    hoverRefold={false}
                    hoverScope="ame-title"
                  />
                  <FoldText
                    text="吴   秀林"
                    color="#ffffff"
                    trigger="hover"
                    foldStyle="paper"
                    hinge="top"
                    splitBy="char"
                    fontSize="inherit"
                    fontWeight="800"
                    duration={0.6}
                    stagger={0.028}
                    hoverRefold={false}
                    hoverScope="ame-title"
                  />
                </h3>
                <p className="ame__lede">{aboutIntro}</p>
              </Reveal>

              <Reveal className="ame__numbers" delay={120}>
                {aboutNumbers.map((n) => (
                  <div key={n.label} className="ame__num">
                    <span className="ame__num-val">
                      <CountUp
                        to={Number(n.value)}
                        from={0}
                        mode="count"
                        easing="easeOut"
                        duration={1.6}
                        delay={0.15}
                        separator=""
                        trigger="view"
                        replayOnHover
                      />
                      <small>{n.suffix}</small>
                    </span>
                    <span className="ame__num-label">{n.label}</span>
                  </div>
                ))}
              </Reveal>

              <Reveal className="ame__tags" delay={150}>
                <span className="ame__tags-key">DIRECTION</span>
                <div className="ame__tags-list">
                  {aboutTags.map((t) => (
                    <StarBorder
                      key={t}
                      as="span"
                      className="ame__tag"
                      theme="dark"
                      color="#4f66f2"
                      trailColor="#16e0e7"
                      duration={3}
                      radius={100}
                      thickness={1}
                      glow={0.55}
                      sparkle
                      hover="revealLap"
                      backgroundColor="transparent"
                      borderColor="transparent"
                    >
                      {t}
                    </StarBorder>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>

        <div className="career">
          <CareerBeam />
          <Reveal className="career__bar">
            <span className="career__bar-key">CAREER PATH</span>
            <span className="career__bar-side">工作经历</span>
          </Reveal>

          <div className="career__list">
            {career.map((c, i) => (
              <Reveal key={c.company} className="career__item" delay={i * 70}>
                <span className="career__star" aria-hidden="true" />
                <span className="career__period">{c.period}</span>
                <SplitText
                  text={c.company}
                  tag="h4"
                  className="career__company"
                  effect="rise"
                  trigger="hover"
                  hoverEffect="lift"
                  splitType="chars"
                  staggerFrom="start"
                  delay={30}
                  duration={0.8}
                  textAlign="left"
                />
                <StarBorder
                  as="span"
                  className="career__role"
                  theme="dark"
                  color="#4f66f2"
                  trailColor="#16e0e7"
                  duration={3}
                  radius={100}
                  thickness={1}
                  glow={0.55}
                  sparkle
                  hover="revealLap"
                  backgroundColor="transparent"
                  borderColor="transparent"
                >
                  {c.role}
                </StarBorder>
                <p className="career__desc">{c.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
