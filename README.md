# 吴秀林 · 个人作品集

视觉设计师 / AI 设计师 / UI 设计师的个人作品站。单页长滚动 + hash 路由的二级分类页，暗色系、PC 优先，版心 1500px（首屏封面单独 1800px）。

## 技术栈

- React 19 + Vite 7，纯 CSS（每个组件配一个同名 css 文件），无 UI 框架
- 首屏背景视频 + WebGL 水波交互（`src/lib/water.js` 手写 shader）
- 全息头像卡：CSS 3D transform + 多层 blend-mode 叠光，用 alpha 蒙版把虹彩锁在卡面

## 本地运行

```bash
npm install
npm run dev     # http://127.0.0.1:5173/
npm run build   # 产物在 dist/，纯静态，可直接丢到任何静态托管
npm run preview
```

## 页面结构

首页是单页长滚动，导航 7 项全部锚点跳转，不新开页面：

| 导航 | 落地位置 | 内容 |
| --- | --- | --- |
| 首页 | `#top` | 首屏封面：视频背景 + 水波交互 + WUXIULIN / PORTFOLIO / 两行说明 + 底部作品缩略条 |
| 关于 | `#about` | 个人介绍：全息头像卡 / 自我介绍 / 四格信息 / 三个数字 / 标签 + 下方三段个人经历 |
| AIGC作品 | `#sec-aigc` | 分类大卡片流 + 查看全部 |
| 视频作品 | `#sec-video` | 分类大卡片流（16:9 封面 + 播放标） |
| AI模型 | `#sec-models` | 分类大卡片流 |
| 个人作品 | `#sec-works` | 分类大卡片流（两列） |
| 优势 | `#sec-caps` | 六项能力卡片 |
| 联系 | `#contact` | 整屏收尾 + 页脚（右上「联系我」直接跳这里） |

卡片与「查看全部」仍通向二三级页（hash 路由，静态部署无需重写规则）：

| 路由 | 内容 |
| --- | --- |
| `#/aigc`、`#/video`、`#/models`、`#/works` | 组页：该组所有分类大卡片 |
| `#/aigc/01` 等 | 分类页：该分类下全部作品，单列长图流 |

首屏底部缩略条、卡片、查看全部都指向这些二级页；导航则一律留在首页滚动。

## 改内容

- 文案与个人信息：`src/data/site.js`（`profile` / `aboutIntro` / `aboutFacts` / `aboutNumbers` / `aboutTags` / `career` / `contacts` / `stats` / `aboutText`）
- 分组与分类文案：`src/data/groups.js`（`navItems` 是导航，`groups` 是四个分组；`cats` 里每个分类的英文副标题与三个中文标签，`featured` 是首页露出的分类）
- 作品清单：`src/data/works-raw.json`（由素材目录批量生成，见下）
- 卡片外观：`src/components/WorkCard.jsx` + `src/styles/works.css` 里的 `.wcard`。每张卡是「卡头 + 封面」两段：卡头左边是 `✦ 分类名`，右边一块蓝色标签写所属分组（AIGC 区块统一是「AIGC 设计」），想换标签文字就改 `groups.js` 里的 `name`，或在 `GroupSection` 里给 `WorkCard` 传 `badge`。
- 卡片边缘发光：`src/components/BorderGlow.jsx` + `src/styles/border-glow.css`（改造自 React Bits 的 BorderGlow，最外层直接渲染成 `<a>`，保持整张卡可点）。指针靠近哪条边，那一条边就亮起冷蓝描边并向卡外溢一点光；配色在 `WorkCard` 里用 `colors` / `glowColor` 调，敏感度 `edgeSensitivity` 越小越容易亮。

## 作品素材

图片都在 `public/media/works/<组>/<分类序号两位>/<序号>.jpg`，最大边 1600、质量 84。清单由源目录批量导出：`tools/` 下的批处理按文件夹名生成 `works-raw.json`，`cover` 优先取文件名含「封面」的图，视频取 3 秒处帧做封面。

源目录（改素材时对照）：

- `AIGC设计/` 15 个分类 → `public/media/works/aigc/01~15`
- `视频作品/` AI视频 / 宣传片 / 手绘二维动画 → `film/01~03`
- `AI模型/` → `models/01~…`
- `个人作品/` → `personal/01~…`

合计 385 件、约 69MB。新增素材后重新跑导出脚本并 `npm run build`。

## 目录结构

```
portfolio/
├─ public/
│  ├─ media/
│  │  ├─ hero-loop.mp4        首屏背景视频（16s / 4.3MB）
│  │  ├─ hero-poster.jpg      视频加载前的首帧
│  │  ├─ portrait-card.png    全息头像卡（1200×1019，透明底）
│  │  └─ works/...            385 张作品图
│  └─ favicon.svg
├─ preview/                   每个主要区块的截图，用于对比验收
├─ src/
│  ├─ components/             Hero / Nav / About / GroupSection / WorkCard 等
│  ├─ data/                   site.js、groups.js、works-raw.json
│  ├─ lib/water.js            首屏水波 shader
│  ├─ styles/                 每个组件一份 css，base.css 放 token
│  ├─ App.jsx                 路由 + 首页骨架
│  └─ main.jsx
└─ tools/                     素材导出、时长修正、图片修边等一次性脚本
```

## 设计 token（`src/styles/base.css`）

| 变量 | 值 | 用途 |
| --- | --- | --- |
| `--bg` | `#07080a` | 页面底色 |
| `--bg-soft` / `--panel` | `#0b0c0f` / `#0e1013` | 次级面 / 卡片面 |
| `--ink` | `#edeae4` | 主文字 |
| `--ink-dim` / `--ink-mute` | `#92908a` / `#5c5b57` | 次级 / 弱化文字 |
| `--line` | `rgba(237,234,228,.11)` | 发丝线 |
| `--accent` | `#a9c8e8` | 铁蓝主色（导航高亮、链接、焦点） |
| `--max` | `1500px` | 版心（正文区块） |
| `--max-hero` | `1800px` | 首屏封面单独的版心 |
| `--nav-h` | `94px` | 固定导航高度，锚点偏移按它算 |

首屏大标题是横向 97deg 渐变：两端纯白、中段蓝紫（`#ffffff → #7f8ede → #ffffff`），不要再改回上下渐变。

## 首屏「搅动水」

`src/lib/water.js` 把 `<video>` 当纹理送进片元着色器，两层扰动叠加：

- 局部涟漪：`uRipples[8]` 存涟漪的中心、年龄、强度，按距离与时间算出一圈径向波，`sin(dist*34 - age*7.0) * exp(-dist*26.0) * k²` 衰减，1.2 秒内消失。
- 指针扰动：指针位置 `uPointer` + 速度 `uFlow` + 推力 `uPush`（0～1，停手后约 1 秒退掉），用 `exp(-d*30.0)` 收在指针周围很小一片（半径约 100～150px），而且不再做整幅的「水面呼吸」，画面上只有指针附近会动。

两层合起来的位移再乘 `0.011` 做色散采样（rgb 三次偏移），涟漪边缘轻微提亮。

交互在 `src/components/Hero.jsx`：每次 `pointermove` 都把位置与速度传给着色器（速度决定指针附近被「推」的力度）；位移超过 26px 才额外生成一颗涟漪（强度上限 0.55），最多保留 4 个；rAF 循环只在首屏进入视口时跑。不支持 WebGL 或用户开了「减少动态效果」时整层不启用，退回原始视频。

小坑：`UNPACK_FLIP_Y_WEBGL` 必须为 `false`——着色器里 uv 已经是「v=0 在顶部」的写法，再 flip 会整幅上下颠倒。

## 全息头像卡（关于我）

`src/components/About.jsx` 的 `HoloCard`：默认 `rotate(-7deg) rotateY(-6deg) rotateX(5deg)` 歪着摆；鼠标进入后回正并跟随指针做 `rotateX/rotateY`，`translateZ(26px)` 抬起来，配一层蓝色外发光。

虹彩由三层叠光构成——`holo__sheen`（多色 linear-gradient + `color-dodge`）、`holo__glare`（跟随指针的 radial + `soft-light`）、`holo__edge`（`screen`）。三层都用 `mask-image: url("/media/portrait-card.png")`，所以光只在卡面出现，透明区不会漏光。

换头像只需要替换 `public/media/portrait-card.png`（透明底、同样构图最好），尺寸变了就同步改 `about.css` 里 `.holo__card` 的 aspect-ratio。

背景与全站统一用 `var(--bg)`（`#07080a`），不做单独的黑底色差。

## 滚动文字（关于 ↔ AIGC 之间）

`src/components/CurvedLoop.jsx` 改编自 React Bits 的 `CurvedLoop`：文字沿 SVG 路径循环滚动，用 `textPath` + `startOffset` 位移，速度和指针拖动都作用在同一个偏移量上。当前用 `shape="line"`（直线横幅），文案 `Be ✦ WUXIULIN ✦ Portfolio`，单一灰色 `#8a8a8a`，两端渐隐。

- 参数在 `App.jsx` 里：`marqueeText`、`shape`、`speed`、`fontSize`、`color`、`separator`、`edgeFade`、`sheen`；想改弧形就切 `shape="arc"` 并给 `curveAmount`。
- 拿掉了原版的 `min-height: 100vh`，改成 `src/styles/curved-loop.css` 里的 `padding + aspect-ratio: 100 / 6.25`，1500 宽时整条约 108px；`edgeFade` 用 mask 把两端渐隐。
- 可以直接拖动文字、松手后按甩动方向继续走；`prefers-reduced-motion` 时静止。
- `sheen` 打开后，鼠标附近会出现主题蓝的镭射光斑：做法是在同一段 `textPath` 上再叠一层渐变文字，用一个跟着指针走的径向渐变遮罩只放出指针周围那一块，所以两层永远同步、不会错位。指针位置在 `onPointerMove` 里换算成 SVG 用户坐标，rAF 节流后写给 `<radialGradient>` 和 `<linearGradient>`。

## 大标题的镭射反光

`src/lib/sheen.js` 在 `App.jsx` 里初始化一次，给所有白色大标题（首屏名字、各区块标题、关于区块的名字与数字、二级页大标题）挂上同一套反光：

- 不复制 DOM，直接在标题元素上叠一层 `background-image`：一层是光带渐变 `--sheen-band`（定义在 `base.css`），一层是该元素原本的底色或渐变，整层用 `background-clip: text` 裁进字形里。
- 指针移动只改第一层的 `background-position`，光带中心始终压在指针处；光带宽度按字号推算（`fontSize * 2.2`，140～380px），大约罩住两个字，指针一离开就整层收回（`-9999px`），字面恢复原样。
- 元素只处理一次，尺寸存在模块级的 `WeakMap` 里，重挂载不会重复叠层；`prefers-reduced-motion` 不影响它，因为这里没有动画，只跟随指针。

## 已知事项 / 待办

- 卡片统一 16:10 裁切，竖版封面（AIGC 06 二次元、部分 AI 模型）会裁掉上下，待决定是否改成按原比例
- 11 部视频（348MB）目前只有封面帧与时长，点开不播；要播需转码上播放层
- `#/contact` 仍是 hash 特例，不是独立路由
- 首页 AIGC 只露出 6 个分类，实际有 15 个
- 主题色 `#a9c8e8` 与首屏标题中段的蓝紫未统一，视需要再调
- 个人经历里的年份是按叙述推断的，需本人确认

## 预览截图

`preview/` 下按区块命名，改完样式后重新截图对比：

`01-hero.png`（首屏）、`01b-hero-1920.png`（1920 宽）、`02-about.png`（关于我）、`02b-about-card.png`（头像卡 hover）、`03-aigc` / `04-video` / `05-models` / `06-works`（四个作品区）、`07-caps.png`（优势）、`08-contact.png`（联系）、`09-nav-active.png`（导航高亮态）。
