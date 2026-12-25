import { useEffect, useRef } from "react";

/**
 * 用 canvas 绘制图片：DOM 中不出现 <img src>，
 * 避免在开发者工具里选中图片后直接「Open in new tab」打开原图。
 * 加载失败时也不回退到 <img>，以免重新暴露静态地址。
 */
export default function ProtectedCanvas({
  src,
  alt = "",
  className = "",
  width,
  height,
  maxWidth = 1600,
}) {
  const ref = useRef(null);

  useEffect(() => {
    let alive = true;
    const canvas = ref.current;
    if (!canvas || !src) return undefined;

    if (width && height) canvas.style.aspectRatio = `${width} / ${height}`;

    const draw = (bitmap) => {
      if (!alive) {
        bitmap.close?.();
        return;
      }
      const scale = Math.min(1, maxWidth / (bitmap.width || bitmap.naturalWidth));
      const w = Math.max(1, Math.round((bitmap.width || bitmap.naturalWidth) * scale));
      const h = Math.max(1, Math.round((bitmap.height || bitmap.naturalHeight) * scale));
      canvas.width = w;
      canvas.height = h;
      canvas.style.aspectRatio = `${bitmap.width || bitmap.naturalWidth} / ${bitmap.height || bitmap.naturalHeight}`;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bitmap, 0, 0, w, h);
      bitmap.close?.();
    };

    const viaImage = () =>
      new Promise((resolve, reject) => {
        const im = new Image();
        im.decoding = "async";
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = src;
      });

    fetch(src)
      .then((r) => {
        if (!r.ok) throw new Error("image fetch failed");
        return r.blob();
      })
      .then((blob) => ("createImageBitmap" in window ? createImageBitmap(blob) : viaImage()))
      .then(draw)
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, [src, width, height, maxWidth]);

  return <canvas ref={ref} className={className} role="img" aria-label={alt} />;
}
