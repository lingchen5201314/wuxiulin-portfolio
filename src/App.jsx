import { useEffect, useState } from "react";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import CurvedLoop from "./components/CurvedLoop";
import Contact, { SiteFooter } from "./components/Contact";
import DriftWall from "./components/DriftWall";
import ArchivePage from "./components/ArchivePage";
import GroupSection from "./components/GroupSection";
import ModelCarousel from "./components/ModelCarousel";
import GroupPage from "./components/GroupPage";
import CategoryPage from "./components/CategoryPage";
import Capabilities from "./components/Capabilities";
import Cursor from "./components/Cursor";
import MotionDirector from "./components/MotionDirector";
import works from "./data/works-raw.json";
import { groups, groupByRoute } from "./data/groups";
import { createSheen } from "./lib/sheen";
import "./styles/works.css";

const readRoute = () => {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [route = "", cat = ""] = raw.split("/");
  return { route, cat };
};

// 由应用自己管理滚动，避免浏览器后退时把旧条目里记录的「联系我」位置恢复回来
if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

export default function App() {
  const [loc, setLoc] = useState(readRoute);
  // 详情页是覆盖层，背后的页面要停在打开之前的那一页
  const [bg, setBg] = useState(() => {
    const r = readRoute();
    return r.cat ? { route: r.route, cat: "" } : r;
  });

  useEffect(() => {
    const onChange = () => setLoc(readRoute());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const group = groupByRoute(loc.route);
  const data = group ? works[group.key] || [] : [];
  const cat = group && loc.cat ? data.find((c) => c.key === loc.cat) : null;

  useEffect(() => {
    if (!cat) setBg({ route: loc.route, cat: "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.route, loc.cat]);

  // 漂流墙 + 底部区块节点最多（741 个 DOM / 196 张图），等首屏落稳后在空闲帧挂载
  const [homeTailReady, setHomeTailReady] = useState(false);
  useEffect(() => {
    if (groupByRoute(bg.route)) {
      setHomeTailReady(false);
      return undefined;
    }
    let cancel;
    const show = () => setHomeTailReady(true);
    if ("requestIdleCallback" in window) {
      const h = window.requestIdleCallback(show, { timeout: 220 });
      cancel = () => window.cancelIdleCallback(h);
    } else {
      const t = window.setTimeout(show, 80);
      cancel = () => window.clearTimeout(t);
    }
    return () => cancel?.();
  }, [bg.route]);

  const bgGroup = groupByRoute(bg.route);
  const bgData = bgGroup ? works[bgGroup.key] || [] : [];

  // 首页一旦挂载就保留实例：二级页 ↔ 首页切换只切 display，避免重建 2000+ DOM 与重新解码图片
  const [homeEverMounted, setHomeEverMounted] = useState(() => !bgGroup);
  useEffect(() => {
    if (!bgGroup) setHomeEverMounted(true);
  }, [bgGroup]);

  // 只有真正换了「底层页面」才回到顶部；打开 / 关闭覆盖层不动背景页的滚动位置
  useEffect(() => {
    // 「聊聊合作」回首页时一步定位到「联系我」，不先回顶部再滚动
    if (sessionStorage.getItem("jump:contact") === "1") {
      sessionStorage.removeItem("jump:contact");
      const el = document.getElementById("contact");
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 118;
        window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
        return;
      }
    }
    // 全局 base.css 设了 scroll-behavior: smooth，这里显式 instant 直接落顶，避免从底部滑上去
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [bg.route]);

  // 大标题的镭射反光：路由切换后重新收集一次标题
  useEffect(() => {
    const sheen = createSheen();
    const scan = () => sheen.scan();
    scan();
    window.addEventListener("hashchange", scan);
    document.fonts?.ready.then(scan);
    return () => {
      window.removeEventListener("hashchange", scan);
      sheen.destroy();
    };
  }, [loc.route, loc.cat]);

  useEffect(() => {
    if (loc.route !== "contact") return;
    // 兼容直接访问 #/contact：洗成 #/ 并标记一次性定位，不留历史条目
    window.history.replaceState(null, "", "#/");
    sessionStorage.setItem("jump:contact", "1");
    setLoc({ route: "", cat: "" });
  }, [loc.route]);

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <Nav route={bg.route} wide={Boolean(bgGroup)} />

      {bgGroup ? (
        // 不设 key：切换分类时复用同一实例，背景视频不重新挂载/从头加载，避免画面跳动
        <GroupPage group={bgGroup} data={bgData} />
      ) : null}

      {homeEverMounted ? (
        <main style={bgGroup ? { display: "none" } : undefined}>
          <Hero />
          <About />
          <CurvedLoop
            marqueeText="Be ✦ WUXIULIN ✦ Portfolio"
            shape="line"
            speed={1.4}
            direction="left"
            fontSize={44}
            fontWeight={900}
            letterSpacing={1}
            separator="✦"
            color="#8a8a8a"
            edgeFade={0.14}
            sheen
            interactive
          />
          {groups.map((g) =>
            g.key === "models" ? (
              <ModelCarousel key={g.key} />
            ) : (
              <GroupSection key={g.key} group={g} data={works[g.key] || []} />
            )
          )}
          <Capabilities />
          <Contact />
          {homeTailReady ? <DriftWall /> : null}
          {homeTailReady ? <SiteFooter /> : null}
        </main>
      ) : null}

      {loc.route === "archive" ? <ArchivePage /> : null}

      {group && cat ? (
        <CategoryPage group={group} data={data} cat={cat} closeHref={`#/${bg.route}`} />
      ) : null}
      <MotionDirector routeKey={bg.route} />
    </>
  );
}
