import { useState } from "react";
import { contacts, profile } from "../data/site";
import { ArrowUpRight } from "./Icons";
import Reveal from "./Reveal";
import ContactTitle from "./ContactTitle";
import ContactQr from "./ContactQr";
import ProfileCard from "./ProfileCard";
import { XiaohongshuIcon, DouyinIcon, BilibiliIcon, LiblibIcon, RunningHubIcon } from "./SocialIcons";
import "../styles/contact.css";

const TITLE_LINES = [
  [{ text: "LET'S BUILD" }],
  [{ text: "BETTER" }, { text: "VISUAL", accent: true }],
  [{ text: "SYSTEMS" }],
];

// 后续把各平台主页地址填入 href，点击图标即可直接跳转
const SOCIAL_LINKS = [
  { label: "小红书", href: "https://www.xiaohongshu.com/user/profile/635a2b3e000000001802faa0", Icon: XiaohongshuIcon },
  { label: "抖音", href: "https://www.douyin.com/user/MS4wLjABAAAAD3AS_hWB7kP5B4zPsA-hdIvr6dy4ATL1R0xR7W1iI9w", Icon: DouyinIcon },
  { label: "B站", href: "https://space.bilibili.com/18932161", Icon: BilibiliIcon },
  { label: "哩布", href: "https://www.liblib.art/userpage/a02201aff7a44888833ddd113ae0a27c/publish", Icon: LiblibIcon },
  { label: "RunningHub", href: "https://www.runninghub.cn/comfy/workspace?userId=1824330802967801858&tab=models", Icon: RunningHubIcon },
];

export function SiteFooter() {
  // 从任意二级页面回到首页的「关于我」区域
  const goAbout = (e) => {
    e.preventDefault();
    if (window.location.hash !== "#/" && window.location.hash !== "") {
      window.location.hash = "#/";
    }
    let tries = 0;
    const tryScroll = () => {
      const head = document.querySelector(".about__head");
      const about = document.getElementById("about");
      if (head || about) {
        // 以「关于我」顶部分隔线为起点（导航下方），底边落在公司名一带
        const top = head
          ? head.getBoundingClientRect().top + window.scrollY - 80
          : about.getBoundingClientRect().top + window.scrollY;
        window.setTimeout(() => window.scrollTo({ top, behavior: "smooth" }), 120);
      } else if (tries++ < 40) {
        requestAnimationFrame(tryScroll);
      }
    };
    tryScroll();
  };

  return (
    <footer className="contact__footer">
      <div className="contact__footer-main">
        <div className="contact__footer-brand">
          WUXIULIN<sup>®</sup>
        </div>
        <div className="contact__footer-desc">
          <span>用视觉与 AI 构建画面 · 让作品与想法，有形可见</span>
        </div>
        <nav className="contact__footer-nav" aria-label="快捷导航">
          <a href="#/">首页</a>
          <a href="#/" onClick={goAbout}>关于</a>
          <a href="#/aigc">AIGC设计</a>
          <a href="#/video">视频作品</a>
          <a href="#/models">AI模型</a>
          <a href="#/works">个人作品</a>
        </nav>
      </div>
      <div className="contact__footer-bar">
        <span>© 2026 WUXIULIN. ALL RIGHTS RESERVED.</span>
        <span>本站为个人作品集展示 · 作品版权归原作者所有 · 请勿擅自使用</span>
        <button
          className="contact__to-top"
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          BACK TO TOP ↑
        </button>
      </div>
    </footer>
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copyWechat = async () => {
    try {
      await navigator.clipboard.writeText(profile.wechat);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="contact__inner">
        <Reveal className="contact__head">
          <span className="label">07 — CONTACT</span>
          <span className="label">开放合作 · 长期与短期均可</span>
        </Reveal>

        <div className="contact__body">
          <div className="contact__left">
            <Reveal delay={40}>
              <div className="contact__kicker">
                <div className="contact__kicker-row">
                  <i />
                  <span className="contact__kicker-main">
                    Contact <b>Me</b>
                  </span>
                </div>
                <p className="contact__kicker-sub">合作咨询 · 设计交流 · 随时联系</p>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <ContactTitle lines={TITLE_LINES} />
            </Reveal>

            <Reveal delay={140}>
              <div className="contact__actions">
                <button className="contact__pill" type="button" onClick={copyWechat}>
                  <span className="contact__pill-plus" aria-hidden="true">+</span>
                  {copied ? "已复制微信号" : "WECHAT"}
                </button>
                <div className="contact__socials" aria-label="其他平台主页">
                  {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                    <a
                      key={label}
                      className="contact__social"
                      href={href || undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      onClick={href ? undefined : (e) => e.preventDefault()}
                    >
                      <Icon />
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal className="contact__card-wrap" delay={180}>
            <ProfileCard
              theme="light"
              radius={22}
              holo={0.55}
              glare={0.5}
              tiltStrength={12}
              parallax={6}
              enableTilt
              intro
            >
              <div className="contact__card">
                <div className="contact__card-top">
                  <span className="contact__card-brand">THE CREATOR WORLD CARD</span>
                  <span className="contact__card-dots" aria-hidden="true">
                    <i />
                    <i className="is-on" />
                    <i />
                  </span>
                  <span className="contact__card-rule" aria-hidden="true" />
                </div>

                <h3 className="contact__card-title">
                  吴秀林 <small>Contact Me</small>
                </h3>
                <p className="contact__card-uid">
                  <span aria-hidden="true" />
                  UID. WUXIULIN
                  <span aria-hidden="true" />
                </p>

                <div className="contact__card-photo">
                  <img src="/media/portrait-avatar.png" alt={profile.name} loading="lazy" decoding="async" />
                </div>

                <div className="contact__card-fields">
                  <div className="contact__field">
                    <span className="contact__field-key">电话 / PHONE</span>
                    <span className="contact__field-val">{profile.phone}</span>
                  </div>
                  <div className="contact__field">
                    <span className="contact__field-key">微信 / WECHAT</span>
                    <span className="contact__field-val">{profile.wechat}</span>
                  </div>
                  <div className="contact__field">
                    <span className="contact__field-key">邮箱 / EMAIL</span>
                    <span className="contact__field-val">{profile.email}</span>
                  </div>
                  <div className="contact__card-qr-wrap">
                    <div className="contact__card-qr">
                      <ContactQr />
                    </div>
                    <p className="contact__qr-hint">（请添加来意说明）</p>
                  </div>
                </div>

                <div className="contact__card-bottom">
                  <p className="contact__card-note">
                    WELCOME TO
                    <br />
                    MY WORLD &gt;&gt;&gt;
                  </p>
                </div>
              </div>
            </ProfileCard>
          </Reveal>
        </div>
      </div>

    </section>
  );
}
