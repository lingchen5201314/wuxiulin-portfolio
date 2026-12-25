import { useEffect } from "react";
import { archiveItems } from "./DriftWall";
import "../styles/cat-sheet.css";
import "../styles/drift-wall.css";

export default function ArchivePage() {
  const close = () => {
    window.location.hash = "#/";
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className="page page--cat"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="全部作品详情"
    >
      <div className="sheet">
        <header className="sheet__bar">
          <p className="sheet__brand">
            WUXIULIN <i>/</i> MORE ARCHIVE <i>·</i> 全部作品
          </p>
          <button className="sheet__close" type="button" onClick={close}>
            关闭 <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="sheet__body">
          <p className="sheet__eyebrow">MORE ARCHIVE / ALL WORKS</p>
          <h1 className="sheet__title">全部作品</h1>
          <p className="sheet__lead">
            收录 AIGC 设计与 AI 模型里未在首页展示的 {archiveItems.length} 件作品，点击任意图片进入对应分类详情。
          </p>
          <div className="sheet__rule" aria-hidden="true" />

          <div className="archive-grid">
            {archiveItems.map((item) => (
              <a className="archive-cell" href={`#/${item.group}/${item.cat}`} key={item.src}>
                <img src={item.src} alt={item.title} loading="lazy" />
                <span className="archive-cell__tag">{item.title}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
