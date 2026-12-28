/* ==========================================================================
   星易秘境 · 完整 22 大阿卡纳 + 四元素小牌 + 24 北欧卢恩符文 (tarot-runes.js)
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.DATA = window.XuanXue.DATA || {};

  const MAJOR_ARCANA = [
    { id: 0, roman: '0', name: '愚人', en: 'The Fool', element: '风', motif: 'sun-cliff', upright: ['崭新起点', '好奇信任', '轻装出发', '无限可能'], reversed: ['盲目冲动', '犹豫不敢迈步', '忽略现实风险'], visual: '悬崖边的旅人手握白玫瑰、脚边跟着小狗，仰望天空全然信任旅程。', lesson: '允许自己以「初学者心态」上路，很多路只有走出去才看得清。', advice: '带着基本底线勇敢试水，别把还没发生的担忧当成借口。' },
    { id: 1, roman: 'I', name: '魔术师', en: 'The Magician', element: '风', motif: 'infinity', upright: ['显化能力', '资源齐备', '专注行动', '沟通说服'], reversed: ['精力分散', '光说不练', '缺乏自信或炫技'], visual: '头顶无限符号，桌上齐备权杖、圣杯、宝剑、星币四元素工具。', lesson: '你已经拥有起步所需的全部工具，缺的只是把想法落到现实的手。', advice: '聚焦单一目标，立刻把脑中构想做成第一个可见版本。' },
    { id: 2, roman: 'II', name: '女祭司', en: 'The High Priestess', element: '水', motif: 'crescent', upright: ['内在直觉', '静观其变', '潜意识洞察', '保守秘密'], reversed: ['忽略内心声音', '过度猜忌', '只看表面喧嚣'], visual: '端坐于黑白两柱之间，脚踏新月，身后帷幔遮住神秘海洋。', lesson: '不是每个问题都要立刻大张旗鼓行动，答案常在安静时浮现。', advice: '先别急着表态，留时间独处观察，留意让你隐隐觉得不对劲的细节。' },
    { id: 3, roman: 'III', name: '皇后', en: 'The Empress', element: '土', motif: 'venus-wheat', upright: ['丰盛滋养', '审美创造', '温暖包容', '自然生长'], reversed: ['创意枯竭', '过度操心控制', '忘记照顾自己'], visual: '金星盾牌、麦田与星空王冠，散发蓬勃的生命力与感官愉悦。', lesson: '真正的丰盛来自滋养而非焦虑逼迫，像照顾花园一样照顾你的项目与生活。', advice: '给自己和身边人多一点耐心与美感体验，先滋养好自己再输出。' },
    { id: 4, roman: 'IV', name: '皇帝', en: 'The Emperor', element: '火', motif: 'throne-crown', upright: ['秩序规则', '结构担当', '理性边界', '掌控全局'], reversed: ['过于固执控制', '缺乏章法', '逃避责任'], visual: '端坐石座、手握权杖与宝球，背后群山矗立，象征稳固架构。', lesson: '自由需要秩序托底；清晰的边界、计划表和责任划分能让混乱秒变可控。', advice: '拿出一张时间表或 SOP，把情绪问题转化为可执行的规则。' },
    { id: 5, roman: 'V', name: '教皇', en: 'The Hierophant', element: '土', motif: 'keys-pillar', upright: ['传统智慧', '拜师学习', '体系规范', '群体共识'], reversed: ['打破陈规', '质疑僵化教条', '走自己的路'], visual: '双钥匙与高柱象征知识传承与经过时间考验的方法论。', lesson: '先学懂前人沉淀的标准套路，再决定哪些规则值得保留或打破。', advice: '找一位靠谱的导师、前辈或成熟框架借鉴，不必事事从零踩坑。' },
    { id: 6, roman: 'VI', name: '恋人', en: 'The Lovers', element: '风', motif: 'twin-stars', upright: ['真诚契合', '价值观选择', '深度合作', '吸引共鸣'], reversed: ['内心撕扯', '逃避抉择', '关系失衡'], visual: '天使祝福下的两人站在选择路口，背后太阳照耀清晰初心。', lesson: '这张牌不只是谈恋爱，更是「你究竟认同什么价值观、愿意忠于哪个选择」。', advice: '听从长期价值观而非短期讨好，明确说「是」也勇敢说「不」。' },
    { id: 7, roman: 'VII', name: '战车', en: 'The Chariot', element: '水', motif: 'chariot-star', upright: ['意志推进', '驾驭矛盾', '突破障碍', '胜利冲刺'], reversed: ['方向失控', '内心两股力量拉扯', '急躁翻车'], visual: '勇士驾驭一黑一白两只狮身人面兽，不靠缰绳而靠坚定意志校准方向。', lesson: '成功不是消灭内心矛盾，而是让理性与感性朝着同一个目标发力。', advice: '锁定核心里程碑，屏蔽杂音，一鼓作气拿下当前硬仗。' },
    { id: 8, roman: 'VIII', name: '力量', en: 'Strength', element: '火', motif: 'lion-halo', upright: ['以柔克刚', '内在定力', '温柔驯服恐惧', '长期韧性'], reversed: ['自我怀疑', '情绪压抑爆发', '能量透支'], visual: '女子轻抚雄狮下颌，头顶无限符号，用温柔而非蛮力化解野性。', lesson: '真正的强大不是硬碰硬，而是接纳自己的冲动与脆弱，温和地引导它。', advice: '面对难缠的人或焦虑情绪，放软语调但守住底线，持久力会帮你赢。' },
    { id: 9, roman: 'IX', name: '隐士', en: 'The Hermit', element: '土', motif: 'lantern-star', upright: ['深度内省', '独立思考', '寻找真相', '沉淀蓄力'], reversed: ['过度封闭孤立', '逃避社交', '钻牛角尖'], visual: '老者站在雪峰提着六芒星提灯，灯光虽只照亮脚下一步却足够清晰。', lesson: '适时从外界噪音中抽离，把标准收回到自己心里，你会看清真正方向。', advice: '安排一段不被打扰的独处复盘时间，写出你最真实的想法。' },
    { id: 10, roman: 'X', name: '命运之轮', en: 'Wheel of Fortune', element: '火', motif: 'wheel', upright: ['周期转折', '顺势机遇', '意外变化', '格局抬升'], reversed: ['抗拒改变', '旧模式循环', '暂时卡在低谷'], visual: '刻满炼金符号的巨轮持续转动，提醒万物皆有高低节律。', lesson: '你无法停住风向变化，但能调整自己的风帆；低谷与高峰都会过去。', advice: '拥抱正在发生的新转折，检查自己是不是在重复同一个旧习惯。' },
    { id: 11, roman: 'XI', name: '正义', en: 'Justice', element: '风', motif: 'scales-sword', upright: ['客观权衡', '因果清晰', '契约公平', '如实承担'], reversed: ['带着偏见判断', '逃避责任', '内心天平失衡'], visual: '左手天平、右手双刃剑，剥离情绪滤镜直面客观事实。', lesson: '你今天收到的结果，都是过去选择的回响；诚实面对事实就能拿回主动权。', advice: '拿纸列出利弊清单与契约条款，用证据而非情绪做判断。' },
    { id: 12, roman: 'XII', name: '倒吊人', en: 'The Hanged Man', element: '水', motif: 'halo-invert', upright: ['换位思考', '主动暂停', '延迟满足', '顿悟视角'], reversed: ['白白内耗拖延', '固执不愿松手', '受害者心态'], visual: '安详倒悬于树上却头泛金光，换个角度看世界豁然开朗。', lesson: '有时候卡住不是坏事，而是在逼你停下来用完全相反的新视角重审局势。', advice: '暂时别硬推进度，问自己：如果站在对方或三年后的视角会怎么看？' },
    { id: 13, roman: 'XIII', name: '死神', en: 'Death', element: '水', motif: 'eclipse-rose', upright: ['彻底告别旧章', '自然蜕变', '断舍离重生', '全新黎明'], reversed: ['抓着过期关系/习惯不放', '害怕转型', '停滞不前'], visual: '远方地平线正升起金色朝阳，白玫瑰旗帜寓意结束后的纯净新生。', lesson: '新手最怕的牌其实最治愈：它从不代表字面厄运，而代表「旧周期圆满谢幕，腾出空间迎接新生」。', advice: '体面结束一件早已耗尽热爱的旧事，你松手那一刻转机就进来。' },
    { id: 14, roman: 'XIV', name: '节制', en: 'Temperance', element: '火', motif: 'chalices-flow', upright: ['调和平衡', '循序融合', '疗愈修复', '中庸智慧'], reversed: ['走极端失衡', '操之过急', '精力分配失调'], visual: '天使一脚踩水一脚踏地，将两杯水流轻盈融合出金色光弧。', lesson: '不需要非黑即白二选一，把两种看似冲突的需求按比例调和，就能走出第三条路。', advice: '放慢一点步调，在工作与休息、理想与现实之间找到可持续的配比。' },
    { id: 15, roman: 'XV', name: '恶魔', en: 'The Devil', element: '土', motif: 'chains-torch', upright: ['直面欲望执念', '识别成瘾束缚', '现实诱惑', '拿回自主权'], reversed: ['觉醒挣脱枷锁', '戒掉消耗习惯', '看清PUA或套路'], visual: '细看画面就会发现锁链其实很松，只要当事人愿意随时可以自己摘下。', lesson: '真正困住我们的往往不是外界，而是对短期快感、面子或恐惧的执念。', advice: '诚实点出那个让你欲罢不能又消耗精力的习惯，意识到它就已经松绑一半。' },
    { id: 16, roman: 'XVI', name: '高塔', en: 'The Tower', element: '火', motif: 'tower-bolt', upright: ['打破幻象', '真相曝光', '推倒重建', '瞬间清醒'], reversed: ['延迟必要的改变', '内心剧烈震荡但外部缓和', '逃避危机'], visual: '闪电劈开建立在脆弱地基上的高塔，迫使一切回归真实地面。', lesson: '被闪电劈掉的本来就是摇摇欲坠的假象，早点看清真相才能把新房子盖在真地基上。', advice: '别再死守明显行不通的旧假设，接纳震荡、迅速止损、轻装重建。' },
    { id: 17, roman: 'XVII', name: '星星', en: 'The Star', element: '风', motif: 'eight-star', upright: ['希望疗愈', '灵感清澈', '回归本真', '长远愿景'], reversed: ['短暂失去信心', '自我贬低', '忽略眼前的光'], visual: '夜空八芒主星闪烁，水流既润池塘也润土地，象征温柔持久的修复力。', lesson: '经历风暴后最静谧的疗愈牌——你正在走在正确轨道上，不必再伪装自己。', advice: '保持真诚表达与长期愿景，相信细水长流的复利。' },
    { id: 18, roman: 'XVIII', name: '月亮', en: 'The Moon', element: '水', motif: 'moon-path', upright: ['潜意识浮现', '迷雾未清', '直觉敏感', '面对不安'], reversed: ['真相逐渐明朗', '走出焦虑幻想', '释怀心结'], visual: '月光下真假难辨的蜿蜒小路，提醒眼前恐惧有一半是脑补放大的影子。', lesson: '雾天开车不是不能走，而是要降速、开近光灯、用事实校验脑中的不安。', advice: '先别把猜测当事实，去查证关键信息，允许答案晚几天再水落石出。' },
    { id: 19, roman: 'XIX', name: '太阳', en: 'The Sun', element: '火', motif: 'radiant-sun', upright: ['阳光坦荡', '喜悦成果', '高能自信', '清晰明朗'], reversed: ['短暂云遮日', '过度追求完美', '喜悦被延后'], visual: '灿烂朝阳与向日葵绽放，一切阴影消散，回归孩童般的纯粹活力。', lesson: '大方展示你的光芒与热情，坦诚和乐观本身就是最强的吸引力。', advice: '庆祝已经取得的进步，用最直白真诚的方式表达你的需求与善意。' },
    { id: 20, roman: 'XX', name: '审判', en: 'Judgement', element: '火', motif: 'trumpet-wings', upright: ['灵魂觉醒', '复盘升维', '使命召唤', '与过去和解'], reversed: ['过度自责悔恨', '无视内心召唤', '不敢迈向新阶段'], visual: '号角响起唤醒沉睡者，告别过去的评判，迎来更高维度的自我更新。', lesson: '把过去的遗憾当成成长养分而不是枷锁，听见那个让你心潮澎湃的新召唤。', advice: '做一次阶段性大复盘，原谅曾经不够成熟的自己，回应真正想做的事。' },
    { id: 21, roman: 'XXI', name: '世界', en: 'The World', element: '土', motif: 'laurel-ring', upright: ['阶段圆满', '融会贯通', '格局打开', '迈向新循环'], reversed: ['差临门一脚收尾', '不舍得毕业', '小缺口待补齐'], visual: '月桂花环环绕舞者，四角齐聚四元素，愚人之旅至此大成。', lesson: '一个完整章程已修成正果，整合你的全部经验，你已准备好迈入更高一阶。', advice: '认真给当前阶段画上漂亮句号，盘点收获，然后迈向更大舞台。' }
  ];

  const MINOR_SUITS = [
    { name: '权杖 Wands', element: '火', icon: '🔥', domain: '行动力、热情、事业企图、创造力', eastBridge: '接近东方「木/火」生发升腾能量', keyTip: '看到权杖，先问「热情还在吗？行动节奏太快还是太慢？」' },
    { name: '圣杯 Cups', element: '水', icon: '💧', domain: '情感、关系、直觉、潜意识与心灵满足', eastBridge: '对应东方「水」的流动共情与阴柔滋润', keyTip: '看到圣杯，先问「内心真实感受是什么？关系流动是否顺畅？」' },
    { name: '宝剑 Swords', element: '风', icon: '⚔️', domain: '思维逻辑、沟通表达、真相决断与焦虑内耗', eastBridge: '呼应东方「金」的果断剖析与边界切割', keyTip: '看到宝剑，先问「是清晰理性的洞察，还是想太多把自己困住了？」' },
    { name: '星币 Pentacles', element: '土', icon: '🪙', domain: '财务、工作技能、身体健康、长期落地成果', eastBridge: '几乎等同东方「土」的务实承载与积累', keyTip: '看到星币，先问「现实资源、时间投入和可落地回报是否匹配？」' }
  ];

  // 北欧古弗萨克 24 卢恩符文 (3 Aetts × 8)
  const RUNES = [
    // 第一艾特：弗雷家族 (Freyr's Aett) - 物质起步与创造基础
    { id: 'fehu', glyph: 'ᚠ', name: 'Fehu', cn: '菲胡 · 丰盛之牛', sound: 'F', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '流动的财富与家畜', upright: '资源到位、收获回流、新项目启动能量充沛。', challenge: '谨防守财焦虑或过度挥霍，财富要流动起来才活。', action: '盘点手里现有筹码，把第一笔资源投向高价值处。' },
    { id: 'uruz', glyph: 'ᚢ', name: 'Uruz', cn: '乌鲁兹 · 野牛之力', sound: 'U', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '原始生命力与体魄', upright: '精力恢复、直面挑战的硬核耐力、破茧成长。', challenge: '注意别用蛮力硬扛，也别低估自己的恢复力。', action: '先调好睡眠与体能，用扎实行动取代空想。' },
    { id: 'thurisaz', glyph: 'ᚦ', name: 'Thurisaz', cn: '苏里萨兹 · 荆棘之门', sound: 'Th', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '巨人与保护性荆棘', upright: '突破前的暂停门户、设立强有力边界、谨慎防卫。', challenge: '情绪化冲动反应容易扎伤自己和他人。', action: '行动前先深呼吸停三秒，守住原则边界再回应。' },
    { id: 'ansuz', glyph: 'ᚨ', name: 'Ansuz', cn: '安苏兹 · 智慧之口', sound: 'A', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '奥丁的启示与语言', upright: '好消息到来、灵感表达顺畅、遇到贵人点拨。', challenge: '听清楚言外之意，防误解或信息失真。', action: '把你的想法坦诚说出来，或多向有经验的人请教。' },
    { id: 'raidho', glyph: 'ᚱ', name: 'Raidho', cn: '莱多 · 律动之车', sound: 'R', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '旅程、节奏与正轨', upright: '进展回到正确节奏、出行顺利、按步骤稳步推进。', challenge: '别急着抄近道，打乱节奏反而变慢。', action: '享受过程本身，按计划完成今天该走的那一程。' },
    { id: 'kenaz', glyph: 'ᚲ', name: 'Kenaz', cn: '肯纳兹 · 启明火炬', sound: 'K', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '火把、技艺与洞见', upright: '灵感点亮、看透问题本质、手艺与专业能力发光。', challenge: '创意熄火时别硬憋，换个环境重新找回好奇心。', action: '把你最拿手的专业技能亮出来照亮当前课题。' },
    { id: 'gebo', glyph: 'ᚷ', name: 'Gebo', cn: '吉博 · 互惠赠礼', sound: 'G', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '礼物与平等交换', upright: '双赢合作、情感默契、付出与回报对等流动。', challenge: '（对称符无逆位）警惕不对等的单方面讨好。', action: '思考你既能给对方什么价值，也坦然接受对方善意。' },
    { id: 'wunjo', glyph: 'ᚹ', name: 'Wunjo', cn: '温约 · 和谐喜悦', sound: 'W', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '旗帜、归属与喜乐', upright: '阶段性开心成果、团队融洽、内心轻盈满足。', challenge: '别因完美主义剥夺自己庆祝小胜利的权利。', action: '和同频伙伴分享快乐，让好状态延续下去。' },

    // 第二艾特：海姆达尔家族 (Heimdall's Aett) - 考验淬炼与转化
    { id: 'hagalaz', glyph: 'ᚺ', name: 'Hagalaz', cn: '哈格拉兹 · 破局冰雹', sound: 'H', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '骤降冰雹与自然洗牌', upright: '计划外变化打破僵局，看似混乱实则在清场重塑。', challenge: '（对称符）抗拒变化最累，顺势收拾局面最快。', action: '接纳不可控变量，从中找出原本藏着的升级机会。' },
    { id: 'nauthiz', glyph: 'ᚾ', name: 'Nauthiz', cn: '诺迪兹 · 刚需之火', sound: 'N', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '匮乏感与钻木取火', upright: '资源受限反而逼出聚焦与创意，先满足最核心需求。', challenge: '别陷入抱怨稀缺，限制条件就是最好的筛子。', action: '砍掉非必需选项，用最小成本解决最痛的那个点。' },
    { id: 'isa', glyph: 'ᛁ', name: 'Isa', cn: '伊萨 · 静谧寒冰', sound: 'I', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '凝结的冰面与静止', upright: '一切按下暂停键，冷静定格，看清冰面下方的真实。', challenge: '（对称符）此刻越用力滑冰越易摔，等融雪最明智。', action: '不急着签字或表态，先稳住现状让子弹飞一会儿。' },
    { id: 'jera', glyph: 'ᛃ', name: 'Jera', cn: '耶拉 · 丰收年轮', sound: 'J', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '四季轮回与如期收获', upright: '一分耕耘一分收获，前期积累开始兑现自然回报。', challenge: '（对称符）作物成熟需要时间，切忌拔苗助长。', action: '信任时间复利，稳扎稳打做好当下这一季的功课。' },
    { id: 'eihwaz', glyph: 'ᛇ', name: 'Eihwaz', cn: '艾瓦兹 · 紫杉之韧', sound: 'Ei', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '柔韧抗风的紫杉树', upright: '以柔韧耐力穿越过渡期，内在定力保护你稳步转型。', challenge: '（对称符）弯而不折，别因暂时慢就怀疑方向。', action: '坚持长期主义核心目标，灵活调整战术姿势。' },
    { id: 'perthro', glyph: 'ᛈ', name: 'Perthro', cn: '佩索 · 命运骰盅', sound: 'P', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '秘密、机缘与惊喜', upright: '隐藏线索浮出水面，保持好奇会迎来意想不到的好运。', challenge: '不确定的事别死盯结果，留一点给巧合发挥的空间。', action: '多留意生活里的偶遇、直觉与突然出现的线索。' },
    { id: 'algiz', glyph: 'ᛉ', name: 'Algiz', cn: '阿尔吉兹 · 守护鹿角', sound: 'Z', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '麋鹿角与警觉庇护', upright: '直觉雷达在线、贵人庇佑、及时避开潜在风险。', challenge: '如果感到疲惫或直觉拉警报，立刻加强自我防护。', action: '相信你的第一道风险预警，给项目和边界加好安全垫。' },
    { id: 'sowilo', glyph: 'ᛊ', name: 'Sowilo', cn: '索维洛 · 胜利烈日', sound: 'S', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '太阳光芒与清晰指引', upright: '迷雾散尽、信心满格、目标达成与正向曝光。', challenge: '（对称符）光芒太强时也要记得休息防过劳。', action: '充满底气地站到台前，光明磊落地推进核心目标。' },

    // 第三艾特：提尔家族 (Tyr's Aett) - 格局、人际与圆满
    { id: 'tiwaz', glyph: 'ᛏ', name: 'Tiwaz', cn: '提瓦兹 · 战神之矛', sound: 'T', aett: 3, aettName: '第三家族 · 提尔（格局与圆满）', literal: '北极星指引与公平勇气', upright: '方向明确、以正直和担当取胜、果断攻坚。', challenge: '避免意气之争，真正的勇气是为正确原则负责。', action: '瞄准唯一北极星，干脆利落地拿下关键决策。' },
    { id: 'berkano', glyph: 'ᛒ', name: 'Berkano', cn: '贝尔卡诺 · 桦树新生', sound: 'B', aett: 3, aettName: '第三家族 · 提尔（格局与圆满）', literal: '春天发芽的桦树与孕育', upright: '新计划温柔萌芽、疗愈修复、家庭与情感滋养。', challenge: '给新想法多一点保密孵化的时间，别太早暴露受打击。', action: '像照顾嫩芽一样温柔推进新习惯或新作品。' },
    { id: 'ehwaz', glyph: 'ᛖ', name: 'Ehwaz', cn: '艾赫瓦兹 · 双马协行', sound: 'E', aett: 3, aettName: '第三家族 · 提尔（格局与圆满）', literal: '默契搭档与顺畅迁移', upright: '靠谱伙伴协同加速、搬迁/换赛道顺利过渡。', challenge: '团队不同频时先停下来对齐步伐再加速。', action: '主动找互补搭档联手，1+1 远大于 2。' },
    { id: 'mannaz', glyph: 'ᛗ', name: 'Mannaz', cn: '曼纳兹 · 人本共鸣', sound: 'M', aett: 3, aettName: '第三家族 · 提尔（格局与圆满）', literal: '人类智慧与社群镜子', upright: '自我认知清晰、在群体中获得支持、换位理解他人。', challenge: '别孤芳自赏，别人的反馈正好照见你的盲区。', action: '跳出单一视角，主动听听圈外好友的客观建议。' },
    { id: 'laguz', glyph: 'ᛚ', name: 'Laguz', cn: '拉古兹 · 灵动流水', sound: 'L', aett: 3, aettName: '第三家族 · 提尔（格局与圆满）', literal: '潮汐、灵感与潜意识', upright: '顺流而行、艺术灵感丰沛、情绪自然流动疗愈。', challenge: '别被焦虑漩涡卷走，辨清哪些是情绪哪些是事实。', action: '跟着灵感的顺流感走，多喝水散步让思路松弛下来。' },
    { id: 'ingwaz', glyph: 'ᛜ', name: 'Ingwaz', cn: '英瓦兹 · 种子蓄能', sound: 'Ng', aett: 3, aettName: '第三家族 · 提尔（格局与圆满）', literal: '饱满种子与静待绽放', upright: '内在孕育完成、安心收尾旧阶段、即将迎来跃迁。', challenge: '（对称符）专注收尾手头一件事，别同时开太多坑。', action: '把正在做的小闭环稳稳落地，能量就会自然破壳。' },
    { id: 'dagaz', glyph: 'ᛞ', name: 'Dagaz', cn: '达加兹 · 破晓晨光', sound: 'D', aett: 3, aettName: '第三家族 · 提尔（格局与圆满）', literal: '黑夜与白昼的交界突破', upright: '豁然开朗的思维跃迁、局面由暗转明、重大突破口。', challenge: '（对称符）天亮那一瞬最需要顺势换上新心态。', action: '拥抱顿悟时刻，用崭新的视角开启今天的行动。' },
    { id: 'othala', glyph: 'ᛟ', name: 'Othala', cn: '奥萨拉 · 传承家园', sound: 'O', aett: 3, aettName: '第三家族 · 提尔（格局与圆满）', literal: '祖产、根基与安稳归属', upright: '夯实长期资产、家族/团队沉淀发挥价值、心安处即归属。', challenge: '保留精华传统，同时果断放下过时的陈旧包袱。', action: '梳理你长期可复用的核心资产与知识库，把根扎深。' }
  ];

  window.XuanXue.DATA.MAJOR_ARCANA = MAJOR_ARCANA;
  window.XuanXue.DATA.MINOR_SUITS = MINOR_SUITS;
  window.XuanXue.DATA.RUNES = RUNES;
})();
