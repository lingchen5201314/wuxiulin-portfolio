import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './motion.css';

gsap.registerPlugin(ScrollTrigger);
// 关闭 load/DOMContentLoaded 自动刷新，避免与初始化期间新建的触发器竞争 _triggers 数组
ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,resize' });

let fontsRefreshed = false;

const EASE = 'expo.out';
const EASE_SOFT = 'power4.out';
const MASK_HIDDEN = 'inset(0 0 100% 0)';
const MASK_SHOWN = 'inset(0 0 0% 0)';
const CLEAR = 'clipPath,transform,opacity,willChange';

const prefersReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 遮罩揭开 + 位移 + 纵向压缩后归位（全程减速，无弹跳） */
const titleIn = (target, duration = 1.35) => ({
  opacity: 1,
  yPercent: 0,
  y: 0,
  scaleY: 1,
  clipPath: MASK_SHOWN,
  duration,
  ease: EASE,
  clearProps: CLEAR
});

const titleHidden = {
  opacity: 0,
  yPercent: 62,
  scaleY: 1.2,
  clipPath: MASK_HIDDEN,
  transformOrigin: '0% 100%',
  force3D: true
};

const cardHidden = {
  opacity: 0,
  y: 72,
  scaleY: 1.06,
  clipPath: MASK_HIDDEN,
  transformOrigin: '50% 100%',
  force3D: true
};

const cardIn = {
  opacity: 1,
  y: 0,
  scaleY: 1,
  clipPath: MASK_SHOWN,
  duration: 1.2,
  ease: EASE,
  clearProps: CLEAR
};

export default function MotionDirector({ routeKey }) {
  const curtainRef = useRef(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (prefersReduced()) {
      root.classList.remove('motion-ready');
      return undefined;
    }

    root.classList.add('motion-ready');
    const isHome = routeKey === '';
    // StrictMode 会双挂载：只有真正播完一次开场才标记，避免第一次挂载被清理后跳过
    // 首页 DOM 被缓存复用：回首页 playOpening=false 不重播幕布，但仍重建 ScrollTrigger，
    // 否则二级页期间被设为隐藏态的首页标题/卡片无法入场
    const playOpening = isHome && !window.__motionOpeningDone;
    // 非开场路由（含二级页/详情页）不播幕布，立即关掉 CSS 兜底动画并隐藏，避免重挂时黑屏
    if (!playOpening && curtainRef.current) {
      curtainRef.current.style.animation = 'none';
      gsap.set(curtainRef.current, { autoAlpha: 0, pointerEvents: 'none' });
    }

    // 同步隐藏大标题避免首帧闪现；ScrollTrigger 延后一帧创建，绕开 StrictMode 双挂载刷新竞态
    gsap.set(
      '.gsec__title-text, .about__head-title-text, .gsec__xhs .contact__title, .contact__title',
      titleHidden
    );
    const ctx = gsap.context(() => {});
    const kick = gsap.delayedCall(0.08, () => {
      ctx.add(() => {
      /* ---------- 1. 首屏完整 opening ---------- */
      if (playOpening && curtainRef.current) {
        const curtain = curtainRef.current;
        const panels = curtain.querySelectorAll('.motion-curtain__panel');
        const line = curtain.querySelector('.motion-curtain__line');
        const mark = curtain.querySelector('.motion-curtain__mark');
        const media = document.querySelector('.hero__video');
        const hero = document.querySelector('.hero');

        gsap.set(curtain, { autoAlpha: 1, pointerEvents: 'auto' });
        gsap.set(mark, { opacity: 0, y: 18 });

        const intro = gsap.timeline({
          defaults: { overwrite: 'auto' },
          onComplete: () => { window.__motionOpeningDone = true; }
        });

        // 幕布上的品牌字样先稳稳浮现，再随幕布向两侧/上下揭开
        intro.to(mark, { opacity: 1, y: 0, duration: 0.7, ease: EASE_SOFT }, 0.05);
        intro.to(mark, { opacity: 0, y: -14, duration: 0.45, ease: 'power2.in' }, 0.72);
        intro.to(line, { opacity: 1, duration: 0.4, ease: EASE_SOFT }, 0.6);
        intro.to(line, { opacity: 0, duration: 0.5, ease: 'power2.inOut' }, 1.05);

        intro.to(
          panels[0],
          { clipPath: 'inset(0 0 100% 0)', duration: 1.25, ease: 'expo.inOut' },
          0.85
        );
        intro.to(
          panels[1],
          { clipPath: 'inset(100% 0 0 0)', duration: 1.25, ease: 'expo.inOut' },
          0.93
        );
        intro.set(curtain, { autoAlpha: 0, pointerEvents: 'none', animation: 'none' }, 2.2);

        if (media) {
          intro.fromTo(
            media,
            { scale: 1.14, force3D: true },
            { scale: 1, duration: 2.4, ease: EASE, clearProps: 'transform,willChange' },
            0.35
          );
        }

        const eyebrow = document.querySelector('.hero__eyebrow');
        const headline = document.querySelector('.hero__headline');
        const subRow = document.querySelector('.hero__sub-row');
        const lines = document.querySelector('.hero__lines');
        const actions = document.querySelector('.hero__actions');
        const stats = document.querySelector('.hero__stats');
        const scrollCue = document.querySelector('.hero__scroll');

        if (eyebrow) {
          intro.fromTo(
            eyebrow,
            { ...cardHidden, clipPath: 'inset(0 100% 0 0)', y: 0, scaleY: 1 },
            { ...cardIn, clipPath: 'inset(0 0% 0 0)', duration: 1.1 },
            0.95
          );
        }

        // 主标题：大幅位移 + 纵向压缩，慢速 expo 归位
        if (headline) {
          intro.fromTo(
            headline,
            { opacity: 0, y: 110, scaleY: 1.24, clipPath: MASK_HIDDEN, transformOrigin: '0% 100%', force3D: true },
            titleIn(headline, 1.6),
            1.02
          );
        }

        const tail = [subRow, lines, actions, stats, scrollCue].filter(Boolean);
        if (tail.length) {
          intro.fromTo(
            tail,
            { ...cardHidden, y: 62 },
            { ...cardIn, duration: 1.35, stagger: 0.13 },
            1.28
          );
        }

        if (hero) {
          intro.fromTo(
            hero.querySelector('.hero__veil'),
            { opacity: 0.85 },
            { opacity: 1, duration: 1.6, ease: EASE_SOFT, clearProps: 'opacity' },
            0.35
          );
        }

        // 首屏背景的极轻 parallax（只动 transform，scrub 平滑）
        if (media && hero) {
          gsap.fromTo(
            media,
            { yPercent: -2.5 },
            {
              yPercent: 2.5,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: hero,
                start: 'top top',
                end: 'bottom top',
                scrub: 1.2,
                invalidateOnRefresh: true
              }
            }
          );
        }
      }

      /* ---------- 2. 英文大标题：先大幅进场 ---------- */
      const heads = gsap.utils.toArray('.gsec__head, .about__head, .contact__head');
      heads.forEach((head) => {
        const title = head.querySelector(
          '.gsec__title-text, .about__head-title-text, .contact__title'
        );
        const supporting = head.querySelectorAll(
          '.gsec__idx, .gsec__lead, .gsec__side, .about__head-sub, .gsec__en, .gsec__count'
        );
        const tl = gsap.timeline({
          scrollTrigger: { trigger: head, start: 'top 88%', toggleActions: 'play none none none' }
        });
        if (title) {
          tl.to(title, titleIn(title, 1.45), 0);
        }
        if (supporting.length) {
          tl.fromTo(
            supporting,
            { opacity: 0, y: 34, force3D: true },
            {
              opacity: 1,
              y: 0,
              duration: 1.15,
              ease: EASE,
              stagger: 0.09,
              clearProps: CLEAR
            },
            0.32
          );
        }
      });

      // 不在 .gsec__head 内的独立大标题（小红书板块、联系我板块）
      [
        { selector: '.gsec__xhs .contact__title', trigger: '.gsec__xhs', start: 'top 82%' },
        { selector: '.contact .contact__title', trigger: '.contact__body', start: 'top 86%' }
      ].forEach(({ selector, trigger, start }) => {
        const el = document.querySelector(selector);
        if (!el) return;
        gsap.to(el, {
          ...titleIn(el, 1.45),
          scrollTrigger: { trigger, start, toggleActions: 'play none none none' }
        });
      });

      /* ---------- 3. 卡片依次 stagger + 图片 reveal ---------- */
      const cardGroups = [
        { trigger: '.gsec__cards', items: '.gsec__card' },
        { trigger: '.caps__grid', items: '.cap' },
        { trigger: '.ame', items: '.ame > .reveal, .ame__facts, .ame__intro, .ame__numbers, .ame__tags' },
        { trigger: '.career__list', items: '.career__item' },
        { trigger: '.contact__body', items: '.contact__left > .reveal, .contact__card-wrap' },
        { trigger: '.gsec__xhs', items: '.gsec__xhs-left, .xhs-ticket' }
      ];

      cardGroups.forEach(({ trigger, items }) => {
        const container = document.querySelector(trigger);
        if (!container) return;
        const group = gsap.utils.toArray(items, container);
        if (!group.length) return;
        gsap.set(group, cardHidden);
        gsap.to(group, {
          ...cardIn,
          stagger: 0.13,
          delay: 0.18,
          scrollTrigger: { trigger: container, start: 'top 84%', toggleActions: 'play none none none' }
        });
      });

      // 卡片图片的遮罩揭开 + 轻微缩放归位
      const mediaFrames = gsap.utils.toArray('.wcard__media, .xhs-ticket__media');
      mediaFrames.forEach((frame) => {
        const img = frame.querySelector('img');
        const tl = gsap.timeline({
          scrollTrigger: { trigger: frame, start: 'top 92%', toggleActions: 'play none none none' }
        });
        tl.fromTo(
          frame,
          { clipPath: MASK_HIDDEN },
          { clipPath: MASK_SHOWN, duration: 1.35, ease: EASE, clearProps: 'clipPath' },
          0
        );
        if (img) {
          tl.fromTo(
            img,
            { scale: 1.1, force3D: true },
            { scale: 1, duration: 1.6, ease: EASE, clearProps: 'transform,willChange' },
            0
          );
        }
      });

      /* ---------- 4. 其余零散 reveal：批量触发 ---------- */
      const claimed = new Set([
        ...heads,
        ...document.querySelectorAll(
          '.gsec__card, .cap, .ame > .reveal, .ame__facts, .ame__intro, .ame__numbers, .ame__tags, .career__item, .contact__left > .reveal, .contact__card-wrap, .gsec__xhs-left, .ghero__content'
        )
      ]);
      const rest = gsap.utils.toArray('.reveal').filter((el) => !claimed.has(el));
      if (rest.length) {
        gsap.set(rest, cardHidden);
        for (let i = 0; i < rest.length; i += 4) {
          const chunk = rest.slice(i, i + 4);
          ScrollTrigger.create({
            trigger: chunk[0],
            start: 'top 90%',
            toggleActions: 'play none none none',
            onEnter: () => gsap.to(chunk, { ...cardIn, stagger: 0.12, overwrite: 'auto' })
          });
        }
      }

      /* ---------- 5. 背景视频 / 大图的轻微 parallax ---------- */
      const parallaxTargets = gsap.utils.toArray('.ghero__video, .xhs-ticket__media img');
      parallaxTargets.forEach((el, i) => {
        const trigger = el.closest('.ghero, .gsec__xhs') || el.parentElement;
        if (!trigger) return;
        gsap.fromTo(
          el,
          { yPercent: -2 },
          {
            yPercent: 2,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.3,
              invalidateOnRefresh: true
            }
          }
        );
      });

      // 仅首次开场后刷新一次；回首页刷新会打断导航正在进行的平滑滚动
      if (playOpening) {
        gsap.delayedCall(0.3, () => ScrollTrigger.refresh());
      }
      });
    });

    // 兜底：任何动画异常都不允许黑色幕布长时间盖住页面
    const failsafe = window.setTimeout(() => {
      if (curtainRef.current) {
        gsap.set(curtainRef.current, { autoAlpha: 0, pointerEvents: 'none', animation: 'none' });
      }
    }, 3600);

    let alive = true;
    if (!fontsRefreshed) {
      document.fonts?.ready.then(() => {
        fontsRefreshed = true;
        if (alive) ScrollTrigger.refresh();
      });
    }

    return () => {
      alive = false;
      window.clearTimeout(failsafe);
      kick.kill();
      ctx.revert();
    };
  }, [routeKey]);

  return (
    <div className="motion-curtain" ref={curtainRef} aria-hidden="true">
      <div className="motion-curtain__panel motion-curtain__panel--top" />
      <div className="motion-curtain__panel motion-curtain__panel--bottom" />
      <div className="motion-curtain__line" />
      <span className="motion-curtain__mark">WUXIULIN</span>
    </div>
  );
}
