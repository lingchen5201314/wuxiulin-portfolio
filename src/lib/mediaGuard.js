/**
 * 全站媒体防搬运保护。
 * 屏蔽右键菜单（图片另存为 / 复制图片 / 视频另存为）、原生拖拽、选中复制与移动端长按保存，
 * 不影响点击、按钮、滚动及基于 pointer 事件的拖拽轮播。
 */
export function installMediaGuard() {
  if (typeof window === "undefined" || window.__mediaGuardInstalled) return;
  window.__mediaGuardInstalled = true;

  const isEditable = (el) =>
    el instanceof Element && !!el.closest('input, textarea, [contenteditable="true"]');

  // 右键一律不提供菜单（图片/视频/画布均无“另存为”“复制图片”）
  document.addEventListener(
    "contextmenu",
    (e) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
    },
    { capture: true }
  );

  // 禁止把图片/视频直接拖出页面保存到本地
  document.addEventListener(
    "dragstart",
    (e) => {
      if (isEditable(e.target)) return;
      if (e.target instanceof Element && e.target.closest("img, video, canvas")) {
        e.preventDefault();
      }
    },
    { capture: true }
  );

  // 禁止选中图片/视频后 Ctrl+C 复制
  document.addEventListener(
    "selectstart",
    (e) => {
      if (e.target instanceof Element && e.target.closest("img, video")) {
        e.preventDefault();
      }
    },
    { capture: true }
  );

  document.addEventListener(
    "copy",
    (e) => {
      const sel = window.getSelection?.();
      const node = sel?.anchorNode;
      const el = node instanceof Element ? node : node?.parentElement;
      if (el && el.closest("img, video")) e.preventDefault();
    },
    { capture: true }
  );

  // 屏蔽 F12 与常用开发者工具 / 保存 / 查看源码 / 复制快捷键
  document.addEventListener(
    "keydown",
    (e) => {
      if (isEditable(e.target)) return;
      if (isBlockedShortcut(e)) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { capture: true }
  );
}

function isBlockedShortcut(e) {
  const k = e.key.toLowerCase();
  const mod = e.ctrlKey || e.metaKey;
  const shift = e.shiftKey;

  if (e.key === "F12") return true;
  if (mod && shift && ["i", "j", "c", "s", "p", "k"].includes(k)) return true;
  if (mod && !shift && ["u", "s", "p", "a", "c", "x"].includes(k)) return true;
  if (e.altKey && k === "d") return true;
  return false;
}
