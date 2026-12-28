/* ==========================================================================
   星易秘境 · 八大体系元信息、四阶路线图、东西方对照与成就 (disciplines.js)
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.DATA = window.XuanXue.DATA || {};

  const STAGES = [
    {
      stage: 1,
      name: '第一阶 · 筑基启蒙',
      subtitle: '建立东西方底层符号语言：五行关系与原型意象',
      unlockHint: '新手起跑线 · 默认开放',
      color: '#e3be74'
    },
    {
      stage: 2,
      name: '第二阶 · 推演进阶',
      subtitle: '掌握动态变化模型：六十四卦演化与星盘时空坐标',
      unlockHint: '完成第一阶任意 2 节微课自动解锁（或开启自由探索）',
      color: '#4fd1c5'
    },
    {
      stage: 3,
      name: '第三阶 · 精微解码',
      subtitle: '轻量化快速工具：数字密码计算与北欧古符直觉',
      unlockHint: '完成第二阶任意 2 节微课自动解锁',
      color: '#a78bfa'
    },
    {
      stage: 4,
      name: '第四阶 · 殿堂大成',
      subtitle: '东方高阶殿堂：紫微星曜盘局与人居环境理气',
      unlockHint: '完成第三阶任意 2 节微课自动解锁',
      color: '#f59e0b'
    }
  ];

  const DISCIPLINES = [
    {
      id: 'bazi',
      name: '五行八字',
      en: 'Five Elements & BaZi',
      tradition: 'east',
      stage: 1,
      icon: '☯',
      accent: '#4fd1c5',
      tagline: '用出生时空读懂性格底色与能量节律',
      beginnerTip: '不需要背天书！先认清「我是哪种五行」，再看生我克我的五组关系就入门了。',
      sandboxId: 'wuxing',
      sandboxName: '五行生克与日主速查台',
      difficulty: '入门友好',
      duration: '约 12 分钟'
    },
    {
      id: 'tarot',
      name: '塔罗牌',
      en: 'Tarot Archetypes',
      tradition: 'west',
      stage: 1,
      icon: '🃏',
      accent: '#a78bfa',
      tagline: '借 78 张原型画作照见潜意识与决策盲区',
      beginnerTip: '别死记硬背牌意！看懂「愚人成长旅程」+ 四大元素，你就能靠画面推理。',
      sandboxId: 'workshop-tarot',
      sandboxName: '引导式塔罗解牌工坊',
      difficulty: '入门友好',
      duration: '约 12 分钟'
    },
    {
      id: 'iching',
      name: '易经八卦',
      en: 'I-Ching & Bagua',
      tradition: 'east',
      stage: 2,
      icon: '☰',
      accent: '#38bdf8',
      tagline: '宇宙最早的二进制模型：读懂事物演变趋势',
      beginnerTip: '记住 8 个自然意象（天地雷风水火山泽），两两上下叠加，64 卦瞬间有画面感！',
      sandboxId: 'bagua',
      sandboxName: '八卦叠加 64 卦推演台',
      difficulty: '循序进阶',
      duration: '约 15 分钟'
    },
    {
      id: 'astro',
      name: '西洋占星',
      en: 'Western Astrology',
      tradition: 'west',
      stage: 2,
      icon: '☉',
      accent: '#818cf8',
      tagline: '超越娱乐星座：行星×星座×宫位三轴星盘解码',
      beginnerTip: '牢记万能造句公式：「什么行星（演员）」用「什么星座（风格）」在「什么宫位（舞台）」演出。',
      sandboxId: 'astrology',
      sandboxName: '星盘三要素造句机',
      difficulty: '循序进阶',
      duration: '约 15 分钟'
    },
    {
      id: 'num',
      name: '生命灵数',
      en: 'Pythagorean Numerology',
      tradition: 'west',
      stage: 3,
      icon: '⟐',
      accent: '#f472b6',
      tagline: '毕达哥拉斯数字哲学：10 秒算出天赋与课题',
      beginnerTip: '最适合立刻上手帮朋友看盘的体系：只需会加法，就能看懂 1-9 号能量与九宫连线。',
      sandboxId: 'numerology',
      sandboxName: '生命灵数九宫解析器',
      difficulty: '极易上手',
      duration: '约 10 分钟'
    },
    {
      id: 'runes',
      name: '卢恩符文',
      en: 'Elder Futhark Runes',
      tradition: 'west',
      stage: 3,
      icon: 'ᚠ',
      accent: '#34d399',
      tagline: '北欧古老维京铭文：24 枚符石的行动指引',
      beginnerTip: '相比塔罗的细腻情绪，卢恩更干脆直接——像一位务实的北欧老友给你的行动建议。',
      sandboxId: 'runes',
      sandboxName: '北欧 24 符文石阵',
      difficulty: '直观明快',
      duration: '约 10 分钟'
    },
    {
      id: 'ziwei',
      name: '紫微斗数',
      en: 'Zi Wei Dou Shu',
      tradition: 'east',
      stage: 4,
      icon: '✦',
      accent: '#fbbf24',
      tagline: '东方星象命理学：十四主星与十二宫的人生棋盘',
      beginnerTip: '先别被满盘小星吓到！只要抓牢「命宫 + 三方四正」四格和 14 颗主星原型，你就超越 80% 新手。',
      sandboxId: 'ziwei',
      sandboxName: '紫微三方四正透视盘',
      difficulty: '殿堂进阶',
      duration: '约 15 分钟'
    },
    {
      id: 'fengshui',
      name: '风水理气',
      en: 'Feng Shui & Bagua',
      tradition: 'east',
      stage: 4,
      icon: '🧭',
      accent: '#fb7185',
      tagline: '空间心理学与古人环境工程学：藏风聚气指南',
      beginnerTip: '抛掉「摆个招财猫就暴富」的误区，用采光、动线、方位与九宫能量看懂居住舒适度。',
      sandboxId: 'fengshui',
      sandboxName: '家居九宫方位模拟器',
      difficulty: '实用落地',
      duration: '约 12 分钟'
    }
  ];

  const EAST_WEST_BRIDGE = [
    {
      dimension: '宇宙基本元素',
      eastTitle: '东方 · 五行（木火土金水）',
      eastDesc: '强调动态循环与制衡：木生发、火热烈、土转化承载、金收敛决断、水润泽智慧。核心是「生克平衡」。',
      westTitle: '西方 · 四元素（火土风水）',
      westDesc: '强调气质与行动维度：火行动力、土务实显化、风思考沟通、水情绪直觉。对应塔罗四花色与占星四象星座。',
      bridgeInsight: '打通心法：东方「金」的逻辑决断与西方「风」的理性分析高度共鸣；东方「木」的破土萌发接近西方「火」的开创冲动；「土」「水」在东西方含义几乎一致！'
    },
    {
      dimension: '出生时空蓝图',
      eastTitle: '东方 · 八字 & 紫微斗数',
      eastDesc: '八字用年月日时四柱干支看五行气候与「十神」人际关系；紫微用 12 宫 + 14 主星呈现人生各领域的具体剧本。',
      westTitle: '西方 · 西洋占星 & 生命灵数',
      westDesc: '占星用天体实时黄道经度落入 12 星座与 12 宫位；灵数把出生日期化简为 1-9 核心数字与九宫分布。',
      bridgeInsight: '打通心法：紫微的「十二宫（命、财帛、官禄、夫妻…）」与占星的「十二宫位」几乎是一一对应的镜像兄弟！学会一套，另一套秒懂一半。'
    },
    {
      dimension: '当下事件问卜',
      eastTitle: '东方 · 易经六十四卦',
      eastDesc: '借阴阳爻变化组成上下卦（内情+外境），重点看「动爻」指出事物正往哪个阶段演变，讲究顺势而为。',
      westTitle: '西方 · 塔罗牌 & 卢恩符文',
      westDesc: '塔罗通过牌阵与画面原型映射潜意识与多方心态；卢恩符文借 24 枚古老符石给出简洁有力的当下提醒。',
      bridgeInsight: '打通心法：易经偏重「客观局势演变与时机进退」，塔罗偏重「人的心理动机与关系张力」，二者结合能做到内外兼修。'
    },
    {
      dimension: '空间与环境调和',
      eastTitle: '东方 · 风水峦头与理气',
      eastDesc: '通过地形（峦头）与后天八卦九宫方位（理气），优化气流、光照、动线与居住者的安全感与专注度。',
      westTitle: '西方 · 圣境空间与元素祭坛思维',
      westDesc: '西方神秘学同样重视东南西北四方位对应风火水土，强调清理杂乱、建立仪式感角落以稳定心神。',
      bridgeInsight: '打通心法：无论东西，好环境的本质都是「减少潜意识消耗、放大正向注意力」，先整理通风采光，再谈布局锦上添花。'
    }
  ];

  const BADGES = [
    { id: 'first_lesson', name: '初窥星门', icon: '✦', desc: '完成你的第 1 节玄学微课' },
    { id: 'east_west_bridge', name: '东西合璧', icon: '☯', desc: '同时完成至少 1 节东方与 1 节西方微课' },
    { id: 'stage1_clear', name: '筑基圆满', icon: '☽', desc: '完成第一阶「五行八字」与「塔罗牌」共 6 节以上微课' },
    { id: 'sandbox_explorer', name: '原理实验家', icon: '⚙', desc: '亲手体验过 3 个以上可视化交互沙盒' },
    { id: 'sandbox_master', name: '全能造物主', icon: '❂', desc: '点亮全部 7 大交互沙盒' },
    { id: 'practitioner', name: '实战手账师', icon: '📜', desc: '在塔罗或起卦工坊记录第 1 篇实操解盘笔记' },
    { id: 'case_solver', name: '初试断案', icon: '⚖', desc: '在「你来断一断」实战考场通过 3 道案例' },
    { id: 'case_master', name: '明眼断师', icon: '👁', desc: '在实战考场累计通关 20 道以上东西方案例' },
    { id: 'transfer_adept', name: '举一反三', icon: '🔄', desc: '在实战考场累计通关 50 道以上变式断案' },
    { id: 'case_legend', name: '百案宗师', icon: '👑', desc: '在实战考场突破 100 道真实多步实战案例！' },
    { id: 'scholar_12', name: '半壁通晓', icon: '📚', desc: '累计通关 52 节微课（104 节总课表过半）' },
    { id: 'grand_master', name: '星易宗师', icon: '✧', desc: '圆满通关东西方八大体系全部 104 节精深微课' }
  ];

  window.XuanXue.DATA.STAGES = STAGES;
  window.XuanXue.DATA.DISCIPLINES = DISCIPLINES;
  window.XuanXue.DATA.EAST_WEST_BRIDGE = EAST_WEST_BRIDGE;
  window.XuanXue.DATA.BADGES = BADGES;
})();
