import "../styles/drift-wall.css";

const TEXT = "PERSONAL PORTFOLIO WEBSITE THANKS FOR WATCHING PERSONAL PORTFOLIO WEBSITE THANKS FOR WATCHING";

/* 灯箱与分类详情页共用的背景层：顶部小英文 + 上下切割镂空大字 + 自循环水平线 */
export default function LightboxBackdrop() {
  return (
    <>
      <svg className="drift__lightbox-kicker" viewBox="0 0 1506 20" preserveAspectRatio="none" aria-hidden="true">
        <text x="0" y="14" textLength="1506" lengthAdjust="spacing">
          {TEXT}
        </text>
      </svg>
      <svg className="drift__lightbox-kicker drift__lightbox-kicker-sheen" viewBox="0 0 1506 20" preserveAspectRatio="none" aria-hidden="true">
        <text x="0" y="14" textLength="1506" lengthAdjust="spacing">
          {TEXT}
        </text>
      </svg>
      <div className="drift__lightbox-word" aria-hidden="true">
        <div className="drift__lightbox-word-inner">
          {"WUXIULIN".split("").map((ch, i) => (
            <span className="drift__lightbox-letter" key={i} data-ch={ch} style={{ "--i": i }}>
              <span>{ch}</span>
              <span>{ch}</span>
              <span>{ch}</span>
              <span>{ch}</span>
            </span>
          ))}
        </div>
        <div className="drift__lightbox-word-sheen">
          <div className="drift__lightbox-word-inner">
            {"WUXIULIN".split("").map((ch, i) => (
              <span className="drift__lightbox-letter" key={i} data-ch={ch}>
                <span>{ch}</span>
                <span>{ch}</span>
                <span>{ch}</span>
                <span>{ch}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
