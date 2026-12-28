/* ==========================================================================
   星易秘境 · 经典 1909 韦特 22 大阿卡纳（含画面符号热点）+ 四元素小牌 + 24 卢恩
   (tarot-runes.js)
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.DATA = window.XuanXue.DATA || {};

  const MAJOR_ARCANA = [
    {
      id: 0, roman: '0', name: '愚人', en: 'The Fool', act: 1, element: '风', img: 'assets/tarot/rws-00.jpg',
      upright: ['崭新起点', '好奇信任', '轻装出发', '无限可能'],
      reversed: ['盲目冲动', '犹豫不敢迈步', '忽略现实风险'],
      visual: '悬崖边的白衣旅人手握白玫瑰、脚边跟着跃跃欲试的小白狗，仰望太阳全然信任旅程。',
      lesson: '允许自己以「初学者心态」上路，很多路只有走出去才看得清。',
      advice: '带着基本底线勇敢试水，别把还没发生的担忧当成借口。',
      hotspots: [
        { x: 85, y: 12, title: '右上角纯白太阳', meaning: '温暖明亮的祝福，暗示前路充满光亮与保护。' },
        { x: 84, y: 30, title: '手捧白玫瑰', meaning: '象征纯粹初心与毫无算计的热爱。' },
        { x: 76, y: 72, title: '悬崖边的小白狗', meaning: '本能直觉与忠实伙伴：既提醒脚下边界，也为你欢呼助威。' }
      ]
    },
    {
      id: 1, roman: 'I', name: '魔术师', en: 'The Magician', act: 1, element: '风', img: 'assets/tarot/rws-01.jpg',
      upright: ['显化能力', '资源齐备', '专注行动', '沟通说服'],
      reversed: ['精力分散', '光说不练', '缺乏自信或炫技'],
      visual: '头顶无限符号，右手高举白杖指向天空、左手指向大地，桌上齐备权杖、圣杯、宝剑、星币四元素工具。',
      lesson: '你已经拥有起步所需的全部工具，缺的只是把想法落到现实的手。',
      advice: '聚焦单一目标，立刻把脑中构想做成第一个可见版本。',
      hotspots: [
        { x: 50, y: 15, title: '头顶无限符号 ∞', meaning: '源源不断的创意与精神潜能，连接灵感宇宙。' },
        { x: 35, y: 31, title: '一手指天一手指地', meaning: '「如其在上，如其在下」——把抽象想法落地成现实作品。' },
        { x: 52, y: 73, title: '桌上的四元素法器', meaning: '火水风土工具已经全部备齐，别再借口「还没准备好」！' }
      ]
    },
    {
      id: 2, roman: 'II', name: '女祭司', en: 'The High Priestess', act: 1, element: '水', img: 'assets/tarot/rws-02.jpg',
      upright: ['内在直觉', '静观其变', '潜意识洞察', '保守秘密'],
      reversed: ['忽略内心声音', '过度猜忌', '只看表面喧嚣'],
      visual: '端坐于黑白两柱（B 与 J）之间，脚踏弯弯新月，身后石榴帷幔半遮神秘海洋。',
      lesson: '不是每个问题都要立刻大张旗鼓行动，答案常在安静时浮现。',
      advice: '先别急着表态，留时间独处观察，留意让你隐隐觉得不对劲的细节。',
      hotspots: [
        { x: 20, y: 44, title: '黑白双柱 B 与 J', meaning: '象征理性与直觉、显露与隐藏的二元平衡。' },
        { x: 50, y: 23, title: '三相月亮王冠', meaning: '高度敏锐的直觉雷达与深度觉察力。' },
        { x: 34, y: 84, title: '脚下的新月', meaning: '安稳驾驭潜意识情绪，不被慌乱牵着走。' }
      ]
    },
    {
      id: 3, roman: 'III', name: '皇后', en: 'The Empress', act: 1, element: '土', img: 'assets/tarot/rws-03.jpg',
      upright: ['丰盛滋养', '审美创造', '温暖包容', '自然生长'],
      reversed: ['创意枯竭', '过度操心控制', '忘记照顾自己'],
      visual: '头戴十二星冠、倚坐金星心形盾牌旁，身前金色麦田丰盈、森林流水生机勃勃。',
      lesson: '真正的丰盛来自滋养而非焦虑逼迫，像照顾花园一样照顾你的项目与生活。',
      advice: '给自己和身边人多一点耐心与美感体验，先滋养好自己再输出。',
      hotspots: [
        { x: 50, y: 19, title: '十二星辰王冠', meaning: '呼应十二星座与四季循环的自然创造力。' },
        { x: 52, y: 69, title: '金星 ♀ 心形盾', meaning: '象征爱、审美享乐、感官滋养与富足感。' },
        { x: 24, y: 80, title: '成熟麦田', meaning: '用心培育的项目终将结出看得见的丰硕成果。' }
      ]
    },
    {
      id: 4, roman: 'IV', name: '皇帝', en: 'The Emperor', act: 1, element: '火', img: 'assets/tarot/rws-04.jpg',
      upright: ['秩序规则', '结构担当', '理性边界', '掌控全局'],
      reversed: ['过于固执控制', '缺乏章法', '逃避责任'],
      visual: '身披红袍端坐刻有公羊头的石座，右手生命十字权杖、左手金球，背后巍峨山脉矗立。',
      lesson: '自由需要秩序托底；清晰的边界、计划表和责任划分能让混乱秒变可控。',
      advice: '拿出一张时间表或 SOP，把情绪问题转化为可执行的规则。',
      hotspots: [
        { x: 24, y: 42, title: '公羊头石雕宝座', meaning: '呼应白羊座的开拓决断与坚如磐石的架构底盘。' },
        { x: 30, y: 51, title: '生命权杖与金球', meaning: '右手掌控行动章法，左手托住全局现实资源。' },
        { x: 82, y: 34, title: '赤红群山', meaning: '高远野心与可靠靠山，也提醒别太刚硬缺温柔。' }
      ]
    },
    {
      id: 5, roman: 'V', name: '教皇', en: 'The Hierophant', act: 1, element: '土', img: 'assets/tarot/rws-05.jpg',
      upright: ['传统智慧', '拜师学习', '体系规范', '群体共识'],
      reversed: ['打破陈规', '质疑僵化教条', '走自己的路'],
      visual: '端坐石柱之间，脚前交叉放着一金一银双钥匙，两位门徒仰望请教成熟心法。',
      lesson: '先学懂前人沉淀的标准套路，再决定哪些规则值得保留或打破。',
      advice: '找一位靠谱的导师、前辈或成熟框架借鉴，不必事事从零踩坑。',
      hotspots: [
        { x: 50, y: 20, title: '三重冠与教杖', meaning: '象征经过时间沉淀的系统知识与专业权威。' },
        { x: 35, y: 41, title: '举起祝福的手势', meaning: '传道授业、给予指引与建立共识规范。' },
        { x: 50, y: 73, title: '交叉金银双钥匙', meaning: '开启理性认知与内在智慧大门的成套方法论。' }
      ]
    },
    {
      id: 6, roman: 'VI', name: '恋人', en: 'The Lovers', act: 1, element: '风', img: 'assets/tarot/rws-06.jpg',
      upright: ['真诚契合', '价值观选择', '深度合作', '吸引共鸣'],
      reversed: ['内心撕扯', '逃避抉择', '关系失衡'],
      visual: '炽热太阳下的天使舒展双翼，下方两人并立于知识之树与火焰之树间，面临忠于本心的选择。',
      lesson: '这张牌不只是谈恋爱，更是「你究竟认同什么价值观、愿意忠于哪个选择」。',
      advice: '听从长期价值观而非短期讨好，明确说「是」也勇敢说「不」。',
      hotspots: [
        { x: 50, y: 20, title: '阳光中的大天使', meaning: '更高维度的祝福，照亮你内心最真实的初心。' },
        { x: 20, y: 63, title: '果树与火焰树', meaning: '象征诱惑、热情与成熟责任的并存与抉择。' },
        { x: 50, y: 68, title: '坦诚相望的两人', meaning: '卸下伪装的深度信任，以及清晰的价值观对齐。' }
      ]
    },
    {
      id: 7, roman: 'VII', name: '战车', en: 'The Chariot', act: 1, element: '水', img: 'assets/tarot/rws-07.jpg',
      upright: ['意志推进', '驾驭矛盾', '突破障碍', '胜利冲刺'],
      reversed: ['方向失控', '内心两股力量拉扯', '急躁翻车'],
      visual: '星辰华盖下的勇士手握权杖，无需缰绳仅凭坚定意志同时驾驭一黑一白两只狮身人面兽前行。',
      lesson: '成功不是消灭内心矛盾，而是让理性与感性朝着同一个目标发力。',
      advice: '锁定核心里程碑，屏蔽杂音，一鼓作气拿下当前硬仗。',
      hotspots: [
        { x: 50, y: 18, title: '星空华盖', meaning: '心怀高远目标与清晰方向感，不被眼前琐事带偏。' },
        { x: 50, y: 62, title: '带翼太阳盾', meaning: '行动力与平衡感合一的护盾标志。' },
        { x: 50, y: 82, title: '一黑一白狮身人面兽', meaning: '代表内心拉扯的两股力量——靠清晰目标让它们齐步向前！' }
      ]
    },
    {
      id: 8, roman: 'VIII', name: '力量', en: 'Strength', act: 2, element: '火', img: 'assets/tarot/rws-08.jpg',
      upright: ['以柔克刚', '内在定力', '温柔驯服恐惧', '长期韧性'],
      reversed: ['自我怀疑', '情绪压抑爆发', '能量透支'],
      visual: '白衣女子头顶无限符号，毫无畏惧地轻抚雄狮下颌，用笃定的温柔融化焦躁野性。',
      lesson: '真正的强大不是硬碰硬，而是接纳自己的冲动与脆弱，温和地引导它。',
      advice: '面对难缠的人或焦虑情绪，放软语调但守住底线，持久力会帮你赢。',
      hotspots: [
        { x: 50, y: 18, title: '头顶无限符号 ∞', meaning: '取之不尽的内在韧性与情绪稳定力。' },
        { x: 43, y: 60, title: '轻柔抚狮的双手', meaning: '不靠蛮力压制，而是用同理心与耐心化解冲突。' },
        { x: 64, y: 68, title: '温顺的红狮', meaning: '被接纳后的欲望与冲劲，反而化为你最强的生命燃料！' }
      ]
    },
    {
      id: 9, roman: 'IX', name: '隐士', en: 'The Hermit', act: 2, element: '土', img: 'assets/tarot/rws-09.jpg',
      upright: ['深度内省', '独立思考', '寻找真相', '沉淀蓄力'],
      reversed: ['过度封闭孤立', '逃避社交', '钻牛角尖'],
      visual: '灰袍长者立于寂静雪峰，高举藏着六芒星的提灯，灯光虽只照亮眼前一步却无比澄澈。',
      lesson: '适时从外界噪音中抽离，把标准收回到自己心里，你会看清真正方向。',
      advice: '安排一段不被打扰的独处复盘时间，写出你最真实的想法。',
      hotspots: [
        { x: 34, y: 34, title: '六芒星提灯', meaning: '真相不需要照亮十公里，看清脚下这一步就足够勇敢前行。' },
        { x: 69, y: 55, title: '长者的手杖', meaning: '过去走过的弯路与经验，都是此刻支撑你的底气。' },
        { x: 50, y: 84, title: '远离喧嚣的雪峰', meaning: '主动退一步登高望远，才能听见内心最真实的声音。' }
      ]
    },
    {
      id: 10, roman: 'X', name: '命运之轮', en: 'Wheel of Fortune', act: 2, element: '火', img: 'assets/tarot/rws-10.jpg',
      upright: ['周期转折', '顺势机遇', '意外变化', '格局抬升'],
      reversed: ['抗拒改变', '旧模式循环', '暂时卡在低谷'],
      visual: '刻着 TARO 与炼金符号的金色巨轮凌空旋转，四角云端四圣兽手捧典籍见证周期流转。',
      lesson: '你无法停住风向变化，但能调整自己的风帆；低谷与高峰都会过去。',
      advice: '拥抱正在发生的新转折，检查自己是不是在重复同一个旧习惯。',
      hotspots: [
        { x: 50, y: 50, title: 'TARO 金色巨轮', meaning: '顺逆起伏皆是常态，轮心不动则内心不慌。' },
        { x: 50, y: 20, title: '轮顶持剑狮身人面兽', meaning: '在变化浪潮中守住清醒判断与定锚点。' },
        { x: 18, y: 18, title: '四角读经圣兽', meaning: '呼应四大固定星座（火土风水）带来的周期规律与学习机会。' }
      ]
    },
    {
      id: 11, roman: 'XI', name: '正义', en: 'Justice', act: 2, element: '风', img: 'assets/tarot/rws-11.jpg',
      upright: ['客观权衡', '因果清晰', '契约公平', '如实承担'],
      reversed: ['带着偏见判断', '逃避责任', '内心天平失衡'],
      visual: '正义女神正襟端坐，右手高举笔直双刃剑、左手稳持金色天平，目光直视前方不偏不倚。',
      lesson: '你今天收到的结果，都是过去选择的回响；诚实面对事实就能拿回主动权。',
      advice: '拿纸列出利弊清单与契约条款，用证据而非情绪做判断。',
      hotspots: [
        { x: 25, y: 38, title: '直立双刃剑', meaning: '切开情绪迷雾与自欺欺人，直指客观真相。' },
        { x: 76, y: 49, title: '金色天平', meaning: '理性权衡付出与回报、理想与现实的公平契约。' },
        { x: 50, y: 32, title: '领口方扣', meaning: '提醒守住规则与承诺，对自己的决定坦荡负责。' }
      ]
    },
    {
      id: 12, roman: 'XII', name: '倒吊人', en: 'The Hanged Man', act: 2, element: '水', img: 'assets/tarot/rws-12.jpg',
      upright: ['换位思考', '主动暂停', '延迟满足', '顿悟视角'],
      reversed: ['白白内耗拖延', '固执不愿松手', '受害者心态'],
      visual: '安详倒悬于发芽活木上的旅人神情淡定，双脚摆出数字 4，头部绽放灿烂金色顿悟光环。',
      lesson: '有时候卡住不是坏事，而是在逼你停下来用完全相反的新视角重审局势。',
      advice: '暂时别硬推进度，问自己：如果站在对方或三年后的视角会怎么看？',
      hotspots: [
        { x: 26, y: 16, title: '萌发新叶的木架', meaning: '暂停绝不是停滞死亡，暗处正在孕育全新生机。' },
        { x: 53, y: 36, title: '从容交叉的双腿', meaning: '他是「主动选择暂停」而非被迫受困，随时可以放下执念。' },
        { x: 50, y: 74, title: '头顶金色光环', meaning: '换个颠倒视角看世界，困扰许久的难题瞬间豁然开朗！' }
      ]
    },
    {
      id: 13, roman: 'XIII', name: '死神', en: 'Death', act: 2, element: '水', img: 'assets/tarot/rws-13.jpg',
      upright: ['彻底告别旧章', '自然蜕变', '断舍离重生', '全新黎明'],
      reversed: ['抓着过期关系/习惯不放', '害怕转型', '停滞不前'],
      visual: '身披黑甲的骑士骑白马缓缓前行，高举五瓣白玫瑰黑旗，远方双塔之间正升起灿烂金色朝阳！',
      lesson: '新手最怕的牌其实最治愈：它从不代表字面厄运，而是「旧周期圆满谢幕，腾出空间迎接新生」。',
      advice: '体面结束一件早已耗尽热爱的旧事，你松手那一刻转机就进来。',
      hotspots: [
        { x: 60, y: 17, title: '五瓣白玫瑰旗帜', meaning: '剥离浮华后留下的纯净生命力与自然蜕变。' },
        { x: 85, y: 37, title: '双塔间升起的朝阳！', meaning: '解这张牌最关键的隐藏彩蛋：告别黑夜后，黎明已经在路上了！' },
        { x: 52, y: 55, title: '迈步向前的白马', meaning: '改变不可逆转，顺势拥抱比死死抓着过去轻松百倍。' }
      ]
    },
    {
      id: 14, roman: 'XIV', name: '节制', en: 'Temperance', act: 2, element: '火', img: 'assets/tarot/rws-14.jpg',
      upright: ['调和平衡', '循序融合', '疗愈修复', '中庸智慧'],
      reversed: ['走极端失衡', '操之过急', '精力分配失调'],
      visual: '大天使一脚踏水一脚踏地，优雅地将两只圣杯中的水流凌空融合，远方金光照亮绵延小路。',
      lesson: '不需要非黑即白二选一，把两种看似冲突的需求按比例调和，就能走出第三条路。',
      advice: '放慢一点步调，在工作与休息、理想与现实之间找到可持续的配比。',
      hotspots: [
        { x: 50, y: 52, title: '双杯凌空融合的水流', meaning: '把理性与感性、主业与热爱巧妙融合，酿出新方案。' },
        { x: 50, y: 83, title: '一脚踩水一脚踩地', meaning: '既保持灵感流动，又稳稳扎根在现实地面上。' },
        { x: 78, y: 44, title: '通向金色光冠的小径', meaning: '耐心按节奏调和，长远目标水到渠成。' }
      ]
    },
    {
      id: 15, roman: 'XV', name: '恶魔', en: 'The Devil', act: 3, element: '土', img: 'assets/tarot/rws-15.jpg',
      upright: ['直面欲望执念', '识别成瘾束缚', '现实诱惑', '拿回自主权'],
      reversed: ['觉醒挣脱枷锁', '戒掉消耗习惯', '看清套路与内耗'],
      visual: '暗夜石台上坐着牛角恶魔，下方两人虽被锁链套住脖颈，但仔细一看——铁环其实非常宽松！',
      lesson: '真正困住我们的往往不是外界，而是对短期快感、面子或恐惧的执念。',
      advice: '诚实点出那个让你欲罢不能又消耗精力的习惯，意识到它就已经松绑一半。',
      hotspots: [
        { x: 50, y: 20, title: '倒五芒星与朝下火炬', meaning: '提醒警惕被物质焦虑、攀比或短期诱惑牵着鼻子走。' },
        { x: 50, y: 74, title: '极其宽松的脖颈锁链！', meaning: '韦特画面最神的一笔：锁链根本没锁死，只要你清醒，随时能自己摘下！' },
        { x: 28, y: 84, title: '两人背后的尾巴', meaning: '承认内心真实的欲望与恐惧，正是重获自由的起点。' }
      ]
    },
    {
      id: 16, roman: 'XVI', name: '高塔', en: 'The Tower', act: 3, element: '火', img: 'assets/tarot/rws-16.jpg',
      upright: ['打破幻象', '真相曝光', '推倒重建', '瞬间清醒'],
      reversed: ['延迟必要的改变', '内心震荡但外部缓和', '逃避危机'],
      visual: '一道刺目金色闪电击碎建立在狭窄悬崖上的高塔王冠，火焰迸发，迫使虚假高墙轰然倒塌。',
      lesson: '被闪电劈掉的本来就是摇摇欲坠的假象，早点看清真相才能把新房子盖在真地基上。',
      advice: '别再死守明显行不通的旧假设，接纳震荡、迅速止损、轻装重建。',
      hotspots: [
        { x: 64, y: 19, title: '闪电劈落金冠', meaning: '突发真相打破固执的傲慢或一厢情愿的旧假设。' },
        { x: 42, y: 40, title: '破窗而出的金色火舌', meaning: '压抑已久的问题彻底暴露，长痛不如短痛。' },
        { x: 50, y: 84, title: '坚硬的黑色岩基', meaning: '拆掉虚浮楼阁后，终于回到踏实可靠的地面重新开始。' }
      ]
    },
    {
      id: 17, roman: 'XVII', name: '星星', en: 'The Star', act: 3, element: '风', img: 'assets/tarot/rws-17.jpg',
      upright: ['希望疗愈', '灵感清澈', '回归本真', '长远愿景'],
      reversed: ['短暂失去信心', '自我贬低', '忽略眼前的光'],
      visual: '澄澈夜空闪耀着巨大八芒主星与七颗星辰，女子坦然跪于池畔，双手同时滋润池水与大地。',
      lesson: '经历风暴后最静谧的疗愈牌——你正在走在正确轨道上，不必再伪装自己。',
      advice: '保持真诚表达与长期愿景，相信细水长流的复利。',
      hotspots: [
        { x: 50, y: 20, title: '八芒希望主星', meaning: '穿过黑夜后最明亮的精神北极星，象征方向感恢复。' },
        { x: 38, y: 63, title: '双壶流水滋润天地', meaning: '既有内在情绪疗愈（入池），也有外在行动滋养（入土）。' },
        { x: 80, y: 44, title: '树梢停歇的朱鹭', meaning: '象征纯粹的艺术灵感、觉知与新希望的悄悄降临。' }
      ]
    },
    {
      id: 18, roman: 'XVIII', name: '月亮', en: 'The Moon', act: 3, element: '水', img: 'assets/tarot/rws-18.jpg',
      upright: ['潜意识浮现', '迷雾未清', '直觉敏感', '面对不安'],
      reversed: ['真相逐渐明朗', '走出焦虑幻想', '释怀心结'],
      visual: '清冷月光照耀着通向远山双塔的蜿蜒小路，家犬与野狼对着月亮低吠，池中缓缓爬出一只小龙虾。',
      lesson: '雾天开车不是不能走，而是要降速、开近光灯、用事实校验脑中的不安。',
      advice: '先别把猜测当事实，去查证关键信息，允许答案晚几天再水落石出。',
      hotspots: [
        { x: 50, y: 18, title: '若隐若现的月亮', meaning: '光线柔和却容易制造阴影——你害怕的事有一半是脑补放大。' },
        { x: 34, y: 68, title: '驯服的狗与野性的狼', meaning: '理性习惯与本能恐惧在月光下同时响起警报。' },
        { x: 50, y: 84, title: '爬出深水的小龙虾', meaning: '潜意识深处被压抑的情绪或真相正在浮出水面。' }
      ]
    },
    {
      id: 19, roman: 'XIX', name: '太阳', en: 'The Sun', act: 3, element: '火', img: 'assets/tarot/rws-19.jpg',
      upright: ['阳光坦荡', '喜悦成果', '高能自信', '清晰明朗'],
      reversed: ['短暂云遮日', '过度追求完美', '喜悦被延后'],
      visual: '光芒万丈的笑脸太阳普照向日葵高墙，纯真孩童张开双臂骑在白马上，高扬鲜红胜利旗帜。',
      lesson: '大方展示你的光芒与热情，坦诚和乐观本身就是最强的吸引力。',
      advice: '庆祝已经取得的进步，用最直白真诚的方式表达你的需求与善意。',
      hotspots: [
        { x: 50, y: 18, title: '万丈光芒的笑脸太阳', meaning: '一切迷雾彻底散去，坦荡、活力与好消息正面到来！' },
        { x: 78, y: 38, title: '盛开的四朵向日葵', meaning: '面向阳光自然盛开，呼应火土风水四元素全面丰盛。' },
        { x: 48, y: 56, title: '张开双臂的孩童', meaning: '找回不装腔作势的纯粹热爱与自信舒展状态。' }
      ]
    },
    {
      id: 20, roman: 'XX', name: '审判', en: 'Judgement', act: 3, element: '火', img: 'assets/tarot/rws-20.jpg',
      upright: ['灵魂觉醒', '复盘升维', '使命召唤', '与过去和解'],
      reversed: ['过度自责悔恨', '无视内心召唤', '不敢迈向新阶段'],
      visual: '云端大天使吹响金色号角，十字旗飘扬，下方沉睡者纷纷起身张开双臂回应更高维度的召唤。',
      lesson: '把过去的遗憾当成成长养分而不是枷锁，听见那个让你心潮澎湃的新召唤。',
      advice: '做一次阶段性大复盘，原谅曾经不够成熟的自己，回应真正想做的事。',
      hotspots: [
        { x: 50, y: 24, title: '云端金色号角', meaning: '清晰的内心召唤或重要转折消息把你从惯性中唤醒。' },
        { x: 52, y: 42, title: '白底红十字旗', meaning: '放下过往纠结与评判，迎来清澈坦然的新自我。' },
        { x: 50, y: 78, title: '起身拥抱新生的人群', meaning: '告别旧壳、整合经验，跃升到更高一阶的人生赛道！' }
      ]
    },
    {
      id: 21, roman: 'XXI', name: '世界', en: 'The World', act: 3, element: '土', img: 'assets/tarot/rws-21.jpg',
      upright: ['阶段圆满', '融会贯通', '格局打开', '迈向新循环'],
      reversed: ['差临门一脚收尾', '不舍得毕业', '小缺口待补齐'],
      visual: '翠绿月桂花环环绕轻盈起舞的旅者，双手持双杖，四角齐聚四圣兽——愚人之旅至此圆满大成！',
      lesson: '一个完整章程已修成正果，整合你的全部经验，你已准备好迈入更高一阶。',
      advice: '认真给当前阶段画上漂亮句号，盘点收获，然后迈向更大舞台。',
      hotspots: [
        { x: 50, y: 50, title: '翠绿月桂胜利花环', meaning: '一个完整成长周期的辉煌毕业与通透圆满。' },
        { x: 50, y: 48, title: '手持双杖的舞者', meaning: '从 1 号魔术师的单杖进化到双杖：内外兼修、游刃有余！' },
        { x: 82, y: 82, title: '四角四元素圣兽', meaning: '火土风水融会贯通，你已具备开启更高阶旅程的全部智慧。' }
      ]
    }
  ];

  const MINOR_SUITS = [
    { name: '权杖 Wands', element: '火', icon: '🔥', domain: '行动力、热情、事业企图、创造力', eastBridge: '接近东方「木/火」生发升腾能量', keyTip: '看到权杖，先问「热情还在吗？行动节奏太快还是太慢？」' },
    { name: '圣杯 Cups', element: '水', icon: '💧', domain: '情感、关系、直觉、潜意识与心灵满足', eastBridge: '对应东方「水」的流动共情与阴柔滋润', keyTip: '看到圣杯，先问「内心真实感受是什么？关系流动是否顺畅？」' },
    { name: '宝剑 Swords', element: '风', icon: '⚔️', domain: '思维逻辑、沟通表达、真相决断与焦虑内耗', eastBridge: '呼应东方「金」的果断剖析与边界切割', keyTip: '看到宝剑，先问「是清晰理性的洞察，还是想太多把自己困住了？」' },
    { name: '星币 Pentacles', element: '土', icon: '🪙', domain: '财务、工作技能、身体健康、长期落地成果', eastBridge: '几乎等同东方「土」的务实承载与积累', keyTip: '看到星币，先问「现实资源、时间投入和可落地回报是否匹配？」' }
  ];

  // 北欧古弗萨克 24 卢恩符文 (3 Aetts × 8)
  const RUNES = [
    { id: 'fehu', glyph: 'ᚠ', name: 'Fehu', cn: '菲胡 · 丰盛之牛', sound: 'F', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '流动的财富与家畜', upright: '资源到位、收获回流、新项目启动能量充沛。', challenge: '谨防守财焦虑或过度挥霍，财富要流动起来才活。', action: '盘点手里现有筹码，把第一笔资源投向高价值处。' },
    { id: 'uruz', glyph: 'ᚢ', name: 'Uruz', cn: '乌鲁兹 · 野牛之力', sound: 'U', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '原始生命力与体魄', upright: '精力恢复、直面挑战的硬核耐力、破茧成长。', challenge: '注意别用蛮力硬扛，也别低估自己的恢复力。', action: '先调好睡眠与体能，用扎实行动取代空想。' },
    { id: 'thurisaz', glyph: 'ᚦ', name: 'Thurisaz', cn: '苏里萨兹 · 荆棘之门', sound: 'Th', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '巨人与保护性荆棘', upright: '突破前的暂停门户、设立强有力边界、谨慎防卫。', challenge: '情绪化冲动反应容易扎伤自己和他人。', action: '行动前先深呼吸停三秒，守住原则边界再回应。' },
    { id: 'ansuz', glyph: 'ᚨ', name: 'Ansuz', cn: '安苏兹 · 智慧之口', sound: 'A', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '奥丁的启示与语言', upright: '好消息到来、灵感表达顺畅、遇到贵人点拨。', challenge: '听清楚言外之意，防误解或信息失真。', action: '把你的想法坦诚说出来，或多向有经验的人请教。' },
    { id: 'raidho', glyph: 'ᚱ', name: 'Raidho', cn: '莱多 · 律动之车', sound: 'R', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '旅程、节奏与正轨', upright: '进展回到正确节奏、出行顺利、按步骤稳步推进。', challenge: '别急着抄近道，打乱节奏反而变慢。', action: '享受过程本身，按计划完成今天该走的那一程。' },
    { id: 'kenaz', glyph: 'ᚲ', name: 'Kenaz', cn: '肯纳兹 · 启明火炬', sound: 'K', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '火把、技艺与洞见', upright: '灵感点亮、看透问题本质、手艺与专业能力发光。', challenge: '创意熄火时别硬憋，换个环境重新找回好奇心。', action: '把你最拿手的专业技能亮出来照亮当前课题。' },
    { id: 'gebo', glyph: 'ᚷ', name: 'Gebo', cn: '吉博 · 互惠赠礼', sound: 'G', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '礼物与平等交换', upright: '双赢合作、情感默契、付出与回报对等流动。', challenge: '（对称符无逆位）警惕不对等的单方面讨好。', action: '思考你既能给对方什么价值，也坦然接受对方善意。' },
    { id: 'wunjo', glyph: 'ᚹ', name: 'Wunjo', cn: '温约 · 和谐喜悦', sound: 'W', aett: 1, aettName: '第一家族 · 弗雷（起步与资源）', literal: '旗帜、归属与喜乐', upright: '阶段性开心成果、团队融洽、内心轻盈满足。', challenge: '别因完美主义剥夺自己庆祝小胜利的权利。', action: '和同频伙伴分享快乐，让好状态延续下去。' },
    { id: 'hagalaz', glyph: 'ᚺ', name: 'Hagalaz', cn: '哈格拉兹 · 破局冰雹', sound: 'H', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '骤降冰雹与自然洗牌', upright: '计划外变化打破僵局，看似混乱实则在清场重塑。', challenge: '（对称符）抗拒变化最累，顺势收拾局面最快。', action: '接纳不可控变量，从中找出原本藏着的升级机会。' },
    { id: 'nauthiz', glyph: 'ᚾ', name: 'Nauthiz', cn: '诺迪兹 · 刚需之火', sound: 'N', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '匮乏感与钻木取火', upright: '资源受限反而逼出聚焦与创意，先满足最核心需求。', challenge: '别陷入抱怨稀缺，限制条件就是最好的筛子。', action: '砍掉非必需选项，用最小成本解决最痛的那个点。' },
    { id: 'isa', glyph: 'ᛁ', name: 'Isa', cn: '伊萨 · 静谧寒冰', sound: 'I', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '凝结的冰面与静止', upright: '一切按下暂停键，冷静定格，看清冰面下方的真实。', challenge: '（对称符）此刻越用力滑冰越易摔，等融雪最明智。', action: '不急着签字或表态，先稳住现状让子弹飞一会儿。' },
    { id: 'jera', glyph: 'ᛃ', name: 'Jera', cn: '耶拉 · 丰收年轮', sound: 'J', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '四季轮回与如期收获', upright: '一分耕耘一分收获，前期积累开始兑现自然回报。', challenge: '（对称符）作物成熟需要时间，切忌拔苗助长。', action: '信任时间复利，稳扎稳打做好当下这一季的功课。' },
    { id: 'eihwaz', glyph: 'ᛇ', name: 'Eihwaz', cn: '艾瓦兹 · 紫杉之韧', sound: 'Ei', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '柔韧抗风的紫杉树', upright: '以柔韧耐力穿越过渡期，内在定力保护你稳步转型。', challenge: '（对称符）弯而不折，别因暂时慢就怀疑方向。', action: '坚持长期主义核心目标，灵活调整战术姿势。' },
    { id: 'perthro', glyph: 'ᛈ', name: 'Perthro', cn: '佩索 · 命运骰盅', sound: 'P', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '秘密、机缘与惊喜', upright: '隐藏线索浮出水面，保持好奇会迎来意想不到的好运。', challenge: '不确定的事别死盯结果，留一点给巧合发挥的空间。', action: '多留意生活里的偶遇、直觉与突然出现的线索。' },
    { id: 'algiz', glyph: 'ᛉ', name: 'Algiz', cn: '阿尔吉兹 · 守护鹿角', sound: 'Z', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '麋鹿角与警觉庇护', upright: '直觉雷达在线、贵人庇佑、及时避开潜在风险。', challenge: '如果感到疲惫或直觉拉警报，立刻加强自我防护。', action: '相信你的第一道风险预警，给项目和边界加好安全垫。' },
    { id: 'sowilo', glyph: 'ᛊ', name: 'Sowilo', cn: '索维洛 · 胜利烈日', sound: 'S', aett: 2, aettName: '第二家族 · 海姆达尔（淬炼与转化）', literal: '太阳光芒与清晰指引', upright: '迷雾散尽、信心满格、目标达成与正向曝光。', challenge: '（对称符）光芒太强时也要记得休息防过劳。', action: '充满底气地站到台前，光明磊落地推进核心目标。' },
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
