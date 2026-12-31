/**
 * 作品分组的结构与文案。
 * 图片清单由 src/data/works-raw.json 提供（由素材文件夹批量导出）。
 */

export const groups = [
  {
    key: "aigc",
    route: "aigc",
    index: "02",
    name: "AIGC 设计",
    en: "AIGC DESIGN",
    lead: "AIGC 设计 · 生成式影像、角色与版式设计。沉淀可复用的视觉风格，让每一次产出都稳定可控。",
    featured: ["01", "04", "02", "10", "15", "14"],
    cats: {
      "01": { en: "3D ANIME / STYLIZED RENDER", lead: "用 3D 渲染把国漫角色的骨相、材质与打光磨到电影级：发丝有重量，眼神里有烟火气。", tags: ["3D 国漫", "角色渲染", "电影感"] },
      "02": { en: "GAME VISUAL / IP DESIGN", lead: "一套 KV 就是一套世界观。主视觉、角色站位、字体与色板，先把 IP 的气质钉死。", tags: ["游戏 KV", "版式", "IP"] },
      "03": { en: "EDITORIAL COVER", lead: "封面是十米之外也要认得出的那张脸。练的是排版节奏、字体脾气，和一眼的冲击力。", tags: ["封面", "字体", "网格"] },
      "04": { en: "FILM CONCEPT", lead: "把剧本里的气氛提前画出来：光从哪来、人站哪、镜头最后停在谁的脸上。", tags: ["概念图", "光影", "叙事"] },
      "05": { en: "FAN ART / IP REIMAGINED", lead: "在别人的世界里重新排兵布阵。留住原角色的魂，换一套我更想看的场景与情绪。", tags: ["二创", "角色", "同人"] },
      "06": { en: "CHARACTER ILLUSTRATION", lead: "站得稳、看得清、细节经得住放大。立绘是把角色从设定纸面上请下来的第一步。", tags: ["立绘", "二次元", "设定"] },
      "07": { en: "DYNAMIC COMPOSITION", lead: "让静止的画面也有速度。透视、负空间、视线牵引，把一张图撑成一场戏。", tags: ["构图", "张力", "镜头"] },
      "08": { en: "HONOR OF KINGS STYLE", lead: "国风底子加高饱和光效，练的是东方角色的华丽度，和五人团战那种叙事感。", tags: ["游戏", "国潮", "角色"] },
      "09": { en: "LEAGUE OF LEGENDS STYLE", lead: "欧美奇幻的硬结构与厚涂质感。盔甲、法阵、冷光，一路往史诗的方向推。", tags: ["欧美", "奇幻", "角色"] },
      "10": { en: "ZZZ-STYLE ILLUSTRATION", lead: "都市潮流色的高对比拼贴，粗描边、大字报、贴纸感，年轻得有点吵。", tags: ["都市", "潮流", "插画"] },
      "11": { en: "FANTASY / YOKAI", lead: "妖气要具体。鳞片、符纸、香火与夜雾，先把氛围堆起来，再让怪物出场。", tags: ["奇幻", "鬼怪", "氛围"] },
      "12": { en: "WALLPAPER / KEY ART", lead: "为屏幕而生的横构图。留白、光斑、清晰的轮廓，缩到桌面图标大小也认得出。", tags: ["壁纸", "横构图", "光效"] },
      "13": { en: "STYLIZED ILLUSTRATION", lead: "笔触、色彩、颗粒都在试。这一组像把同一句话，用很多种口音各说了一遍。", tags: ["风格", "笔触", "色彩"] },
      "14": { en: "CARTOON GAME POSTER", lead: "圆润造型配高饱和，第一眼就要笑。卡通海报练的是把信息塞满还不乱的本事。", tags: ["海报", "卡通", "排版"] },
      "15": { en: "CHARACTER SHEET", lead: "一套丰富而完整的设定图：主视觉、立绘、表情与细节层层展开，把角色的每一面都交代清楚。", tags: ["设定集", "三视图", "细节"] },
    },
  },
  {
    key: "film",
    route: "video",
    index: "03",
    name: "视频作品",
    en: "VIDEO WORKS",
    lead: "视频作品 · 覆盖脚本、分镜到成片全流程。AI 短片、品牌宣传片与二维动画，统一镜头语言与叙事节奏。",
    featured: ["01", "02", "03"],
    cats: {
      "01": { en: "AI FILM", lead: "一分钟短剧、三十秒打斗、魔童哪吒改写、特摄变身——先写分镜，再让模型把镜头拍出来。", tags: ["生成", "分镜", "剪辑"] },
      "02": { en: "BRAND FILM", lead: "从脚本到成片的整条链路：卖点排序、镜头节奏、字幕与音乐，把一件事讲得让人愿意看完。", tags: ["AE", "品牌", "成片"] },
      "03": { en: "2D ANIMATION", lead: "逐帧手绘的二维动画。线条和夸张的动作节奏，是动画最原始也最诚实的那部分。", tags: ["手绘", "动画", "分镜"] },
    },
  },
  {
    key: "models",
    route: "models",
    index: "04",
    name: "AI 模型",
    en: "AI MODEL",
    lead: "AI 训练模型 · 十余套自研风格模型，在同一底座上沉淀出不同的视觉世界观。",
    featured: ["01", "02", "03", "04", "05", "11"],
    cats: {
      "01": { en: "IMPASTO FANTASY", lead: "厚笔触堆出来的空气感。雾、火光与体积，先有温度，再有故事。", tags: ["厚涂", "氛围", "场景"] },
      "02": { en: "EASTERN FANTASY", lead: "水墨的留白撞上数字渲染，仙气来自克制的色彩和一条干净的轮廓线。", tags: ["东方", "奇幻", "人物"] },
      "03": { en: "CLEAN CUT / CRYSTAL", lead: "像水晶切开一样的高光与边缘光，把材质感推到近景，适合产品与角色特写。", tags: ["通透", "切面", "质感"] },
      "04": { en: "CARD ART / PAINTED", lead: "和风卡牌的绘卷感：平面构图、纸质肌理，人物像从屏风里走出来。", tags: ["卡牌", "绘卷", "和风"] },
      "05": { en: "OC / FAN CIRCLE", lead: "绘圈日常的轻快配色与软边光，给原创角色留一点没打磨完的可爱。", tags: ["OC", "绘圈", "日常"] },
      "06": { en: "THICK-LINE CARTOON", lead: "黑色粗描边加平涂色块，信息清楚、风格直接，最适合图标和社媒配图。", tags: ["粗线", "卡通", "平面"] },
      "07": { en: "WESTERN CARTOON PAINT", lead: "欧美动画的块面塑形：体积先立住，颜色再往上叠，表情夸张但不脏。", tags: ["欧美", "厚涂", "卡通"] },
      "08": { en: "HEALING ILLUSTRATION", lead: "低对比、暖光、圆角。画面不吵，看久了眼睛会松下来。", tags: ["治愈", "日常", "柔和"] },
      "09": { en: "CHIBI", lead: "二头身比例配高光大眼睛，把角色情绪放大到玩偶的尺度。", tags: ["Q 版", "可爱", "角色"] },
      "10": { en: "LE LOL STYLE", lead: "建模感的光效与金属反射，专治需要史诗感的游戏角色立绘。", tags: ["英雄联盟", "建模感", "光效"] },
      "11": { en: "MESSY COLOR WORLD", lead: "故意不守规矩的涂鸦笔触与撞色，把秩序打散，留一点手作的毛边。", tags: ["涂鸦", "色彩", "手作"] },
    },
  },
  {
    key: "personal",
    route: "works",
    index: "05",
    name: "个人作品",
    en: "PERSONAL WORK",
    lead: "个人作品 · AI 创作之外的基本功积累。早期板绘与产品界面设计，构成这套审美的底层支撑。",
    featured: ["01", "02"],
    cats: {
      "01": { en: "UI PAGES", lead: "电商 App 的界面长图：首页、分类、活动到个人中心，练的是信息层级、栅格，和一眼找得到按钮。", tags: ["界面", "长图", "电商"] },
      "02": { en: "EARLY DIGITAL PAINTING", lead: "使用 AI 之前早期的板绘作品。从线条、结构到上色一笔一笔打磨，在反复练习里积累扎实的基本功与审美，为后来的创作打下底子。", tags: ["板绘", "早期", "基础积累"] },
    },
  },
];

export const groupByRoute = (route) => groups.find((g) => g.route === route);

export const navItems = [
  { label: "首页", id: "top" },
  { label: "关于", id: "about" },
  { label: "AIGC作品", id: "sec-aigc" },
  { label: "视频作品", id: "sec-video" },
  { label: "AI模型", id: "sec-models" },
  { label: "个人作品", id: "sec-works" },
  { label: "优势", id: "sec-caps" },
];
