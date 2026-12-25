/**
 * 站点内容集中在这里。改文案、换图片、加项目，只需要动这个文件。
 * 图片放在 /public/media/ 下，用 "/media/xxx.jpg" 引用。
 */

export const profile = {
  name: "吴秀林",
  nameEn: "WU XIULIN",
  roles: ["视觉设计师", "AI 设计师", "UI 设计师"],
  rolesEn: ["VISUAL DESIGNER", "AI DESIGNER", "UI DESIGNER"],
  city: "杭州",
  coords: "30.27°N / 120.15°E",
  email: "945663352@qq.com",
  wechat: "945663352",
  phone: "13346195336",
  availability: "接受 2026 新项目",
  heroTitle: "WUXIULIN",
  heroSubTitle: "PORTFOLIO",
  heroLines: ["用视觉与 AI 构建画面", "让作品与想法，有形可见"],
  heroLede:
    "2017 年开始画图。做过插画、带过账号、当过动画导演，现在在把 AI 变成一条能落地的产线。我做的事只有一件：让「生成」变成「可以用」。",
};

export const stats = [
  { value: 530, suffix: "万", label: "抖音累计粉丝", en: "TOTAL FOLLOWERS" },
  { value: 6, suffix: "", label: "头部 IP 合作", en: "IP PARTNERSHIPS" },
  { value: 50, suffix: "K+", label: "LoRA 运行次数", en: "LORA RUNS" },
  { value: 9, suffix: "年", label: "视觉与动画", en: "YEARS IN VISUAL" },
];

export const aboutText = [
  "2017 年在杭州入行做插画，负责品牌视觉体系的落地与 IP 形象；后来转去做动画，从脚本、分镜一路做到成片。",
  "在平西府文化传媒做动画导演的三年，把三个账号从零带到 342 万粉——《迷你小镇》《王者小表弟》《睿智的阿星》，也合作过《王者荣耀》《原神》《和平精英》《迷你世界》这些 IP。",
  "现在在尚陆科技做美术总监，统筹几十款 APP 的 UI、Logo、吉祥物、IP 延展与上架物料；业余训练 LoRA、搭 ComfyUI 工作流，把一种风格沉淀成一条能反复调用的产线。常驻杭州，接受远程与异地协作。",
];

export const contacts = [
  { key: "EMAIL", value: profile.email, href: `mailto:${profile.email}` },
  { key: "WECHAT", value: profile.wechat, href: null },
  { key: "PHONE", value: profile.phone, href: `tel:${profile.phone}` },
];

export const aboutIntro =
  "用视觉与 AI 构建画面，让作品与想法，有形可见。专注视觉叙事与 AIGC 影像，把游戏视觉、角色设定、影视概念与动态影像放进同一个工作台，为品牌和故事建立一眼可辨的视觉身份。";

export const aboutFacts = [
  { key: "NAME", value: "WUXIULIN", order: 1, span: 8 },
  { key: "CITY", value: "杭州/浙江", order: 2, span: 8 },
  { key: "邮箱", value: profile.email, href: `mailto:${profile.email}`, order: 4, span: 13 },
  { key: "专业", value: "动画设计", order: 5, span: 11 },
];

export const aboutNumbers = [
  { value: "8", suffix: "+", label: "年设计经验" },
  { value: "30", suffix: "+", label: "商业项目" },
  { value: "500", suffix: "+", label: "视觉产出" },
];

export const aboutTags = [
  "AIGC设计师",
  "动画师",
  "AI炼丹师",
  "UI设计",
  "平面设计",
  "影视概念",
  "AI影视导演",
];

export const career = [
  {
    period: "2025.03 — 2026.08",
    company: "杭州尚陆人工智能科技有限公司",
    role: "美术总监",
    desc: "负责公司旗下数十款 APP 的美术把控与统筹，涵盖 UI、Logo、吉祥物、IP 设计及宣传片制作。主导 AI 产品研发与前端 UI 设计，推动中国电信 AI 功能等项目成功上架。",
  },
  {
    period: "2024.04 — 2026.02",
    company: "杭州外推宝信息科技有限公司",
    role: "设计师 + AI 炼丹师",
    desc: "负责 AI 产品 APP 的美术把控与设计，参与产品后端维护与开发。定制 LoRA 模型训练，搭建图像与视频 AI 工作流，支撑多风格内容产出。",
  },
  {
    period: "2020.04 — 2023.06",
    company: "平西府文化传媒有限公司",
    role: "独立动画师 / 动画导演",
    desc: "负责游戏类动画短视频的创意、素材绘制与剪辑导出，从 0 到 1 打造《王者小表弟》《睿智的阿星》等 IP，在抖音、B站、快手等多平台累计粉丝数百万。",
  },
];

export const projects = [
  {
    index: "01",
    title: "电商 APP 矩阵 — UI 与品牌视觉",
    subtitle: "PRODUCT UI / BRAND SYSTEM",
    desc: "为旗下多款电商 APP 统一界面语言：首页、分类、活动页到上架物料，再做吉祥物与 IP 延展。图为领享猫商城的 UI 与宣传板。",
    role: "美术总监 · UI 与视觉",
    year: "2025 — 2026",
    tags: ["APP UI", "品牌体系", "吉祥物 IP"],
    image: "/media/work-ui.jpg",
    span: "full",
    ratio: "16 / 9",
  },
  {
    index: "02",
    title: "《鸣潮》角色 KV — AIGC 视觉",
    subtitle: "GAME KEY VISUAL / AIGC",
    desc: "从角色设定到成图的二次创作：用生成模型逼近官方的完成度，再用手工排版补齐标题、信息层级与画面的呼吸。",
    role: "AIGC 创作 · 视觉设计",
    year: "2025",
    tags: ["角色 KV", "ComfyUI", "版式"],
    image: "/media/work-game.jpg",
    span: "half",
    ratio: "4 / 5",
  },
  {
    index: "03",
    title: "LoRA 风格模型 — 风格工程",
    subtitle: "MODEL TRAINING / PIPELINE",
    desc: "训练与调优十余套风格模型、累计 50K+ 次运行；把提示词、控制网与后期固定成模板，团队里任何人输入一句话都能拿到同一套质感。",
    role: "模型训练 · 工作流",
    year: "2024 — 2026",
    tags: ["LoRA", "ControlNet", "风格迁移"],
    image: "/media/work-lora.jpg",
    span: "half-offset",
    ratio: "4 / 5",
  },
  {
    index: "04",
    title: "AI 特摄短片 — 从分镜到成片",
    subtitle: "AI FILM / DIRECTION",
    desc: "30 秒短片：脚本、分镜、关键帧到视频生成与剪辑，一个人跑完过去需要一个小团队的流程。",
    role: "导演 · 生成 · 剪辑",
    year: "2026",
    tags: ["AI 视频", "分镜", "剪辑"],
    image: "/media/work-video.jpg",
    span: "full",
    ratio: "16 / 9",
  },
];

export const capabilities = [
  {
    index: "01",
    title: "动画导演 · 全流程主导",
    en: "STRATEGY",
    desc: "独立动画创作经验，具备完整导演思维。从剧本构思、镜头规划到整体成片统筹全流程，兼顾故事逻辑与画面表现力。",
    stat: "8",
    statUnit: "年",
    statSub: "设计经验",
    statName: "全流程",
    statNameSub: "独立统筹",
    tags: ["剧本构思", "分镜设计", "镜头运镜", "叙事节奏", "成片统筹"],
  },
  {
    index: "02",
    title: "游戏美术 · AI 产出判断",
    en: "ART DIRECTION",
    desc: "熟悉游戏美术核心流程，能站在画师角度识别效率痛点，准确判断 AI 产出的商业可用性与返工点。",
    stat: "画师",
    statUnit: "视角",
    statSub: "需求与痛点拆解",
    statName: "AI 品控",
    statNameSub: "可用性与返工点",
    tags: ["美术核心流程", "效率痛点识别", "AI 商业可用性", "返工点判断"],
  },
  {
    index: "03",
    title: "LoRA 模型工程化",
    en: "MODEL ENGINEERING",
    desc: "在 Lib / Civita / RunningHub 等社区发布多款自训练 LoRA，具备工程化 LoRA 训练经验与数据可视化评测报告能力。",
    stat: "50K",
    statUnit: "+",
    statSub: "模型运行量",
    statName: "多平台",
    statNameSub: "社区发布",
    tags: ["LoRA 训练", "工程化训练", "数据可视化", "评测报告"],
  },
  {
    index: "04",
    title: "内容创作与传播",
    en: "CONTENT",
    desc: "常年在小红书分享 AI 设计内容，粉丝 2200、笔记总预览 120K；在抖音、B站持续产出 AI 视频内容。",
    stat: "2200",
    statUnit: "",
    statSub: "小红书粉丝",
    statName: "120K",
    statNameSub: "笔记总预览",
    tags: ["小红书内容", "抖音", "B 站", "AI 视频"],
  },
  {
    index: "05",
    title: "跨职能协同",
    en: "COLLABORATION",
    desc: "能为老板想创意，能为产品做设计，能陪技术找 bug——从创意到落地，把问题定义清楚并推动上架。",
    stat: "30",
    statUnit: "+",
    statSub: "产品 / 研发 / 运营",
    statName: "全链路",
    statNameSub: "沟通与推进",
    tags: ["创意构想", "产品设计", "技术找 bug", "落地交付"],
  },
];;;;;
