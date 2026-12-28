/* ==========================================================================
   星易秘境 · 占星、紫微、风水、生命灵数、五行八字核心数据 (astrology-ziwei.js)
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.DATA = window.XuanXue.DATA || {};

  // 五行与十神关系体系
  const WUXING = [
    { id: 'wood', name: '木', color: '#34d399', season: '春', dir: '东', nature: '生发、伸展、仁慈、成长', person: '像参天大树或藤蔓：有向上生长的野心、重同理心、爱学习新知，讨厌被死板框住。', generates: 'fire', controls: 'earth', stems: ['甲(阳木·参天树)', '乙(阴木·花草藤)'], branches: ['寅', '卯'] },
    { id: 'fire', name: '火', color: '#fb7185', season: '夏', dir: '南', nature: '炎上、光明、热情、礼仪', person: '像太阳或烛火：感染力强、行动力快、爱美爱表达，容易三分钟热度或情绪来去如风。', generates: 'earth', controls: 'metal', stems: ['丙(阳火·太阳光)', '丁(阴火·烛灯光)'], branches: ['巳', '午'] },
    { id: 'earth', name: '土', color: '#fbbf24', season: '季末', dir: '中', nature: '承载、包容、信用、转化', person: '像高山或沃土：稳重靠谱、重承诺、擅整合资源，缺点是容易想太多或略显固执。', generates: 'metal', controls: 'water', stems: ['戊(阳土·巍峨山)', '己(阴土·田园土)'], branches: ['辰', '戌', '丑', '未'] },
    { id: 'metal', name: '金', color: '#e2e8f0', season: '秋', dir: '西', nature: '收敛、刚毅、果断、义气', person: '像利剑或珠玉：逻辑清晰、讲原则重义气、执行利落，讲究效率也偏要强好面子。', generates: 'water', controls: 'wood', stems: ['庚(阳金·斧钺剑)', '辛(阴金·珠玉饰)'], branches: ['申', '酉'] },
    { id: 'water', name: '水', color: '#38bdf8', season: '冬', dir: '北', nature: '润下、灵动、智慧、谋略', person: '像江海或雨露：脑子转得快、适应力极强、善察言观色，但容易思虑过重或缺乏定锚。', generates: 'wood', controls: 'fire', stems: ['壬(阳水·大江海)', '癸(阴水·春雨露)'], branches: ['亥', '子'] }
  ];

  const TEN_GODS_RELATIONS = {
    same: { name: '比劫（同我）', metaphor: '队友 / 竞争者', positive: '自信独立、人脉义气、抗压协作', watch: '过旺则固执争强、容易破财或内耗竞争' },
    output: { name: '食伤（我生）', metaphor: '才华 / 输出引擎', positive: '表达力、创意审美、动手变现与情绪释放', watch: '过旺则挑剔叛逆、精力容易透支' },
    wealth: { name: '财星（我克）', metaphor: '资源 / 掌控目标', positive: '务实目标感、理财经营力、落地结果', watch: '身弱财太旺就像「小孩扛巨箱」，容易焦虑劳累' },
    power: { name: '官杀（克我）', metaphor: '规则 / 事业压力', positive: '自律担当、职级荣誉、抗压磨砺成大器', watch: '过重则精神紧绷、自我苛责、总怕做错' },
    resource: { name: '印星（生我）', metaphor: '贵人 / 知识后盾', positive: '学习吸收力、长辈庇护、安全感与好心态', watch: '过旺则偏懒散依赖、想得多做得少' }
  };

  // 西洋占星：行星 × 星座 × 宫位
  const ASTRO_PLANETS = [
    { id: 'sun', name: '太阳', symbol: '☉', role: '核心自我与人生主舞台', verb: '追求自我实现与发光' },
    { id: 'moon', name: '月亮', symbol: '☽', role: '内在情绪、安全感与下意识反应', verb: '寻找情绪安稳与滋养' },
    { id: 'mercury', name: '水星', symbol: '☿', role: '思维方式、沟通与学习习惯', verb: '思考分析与对外表达' },
    { id: 'venus', name: '金星', symbol: '♀', role: '审美偏好、恋爱观与吸金方式', verb: '建立吸引、审美与愉悦关系' },
    { id: 'mars', name: '火星', symbol: '♂', role: '行动力、冲劲、边界与发火模式', verb: '主动出击、争取目标与捍卫边界' },
    { id: 'jupiter', name: '木星', symbol: '♃', role: '扩张机遇、幸运领域与格局信念', verb: '拓展视野与放大机会' },
    { id: 'saturn', name: '土星', symbol: '♄', role: '长期功课、自律门槛与延迟大成', verb: '经由打磨建立稳固实力' }
  ];

  const ASTRO_SIGNS = [
    { id: 'aries', name: '白羊座', symbol: '♈', element: '火', mode: '开创', dates: '3/21-4/19', style: '直接果敢、先干再说、充满开创冲劲' },
    { id: 'taurus', name: '金牛座', symbol: '♉', element: '土', mode: '固定', dates: '4/20-5/20', style: '稳健务实、注重质感与长期安全感' },
    { id: 'gemini', name: '双子座', symbol: '♊', element: '风', mode: '变动', dates: '5/21-6/21', style: '好奇灵动、擅长信息连接与多线沟通' },
    { id: 'cancer', name: '巨蟹座', symbol: '♋', element: '水', mode: '开创', dates: '6/22-7/22', style: '细腻护短、以共情与归属感为核心' },
    { id: 'leo', name: '狮子座', symbol: '♌', element: '火', mode: '固定', dates: '7/23-8/22', style: '慷慨坦荡、渴望舞台认可与创意表达' },
    { id: 'virgo', name: '处女座', symbol: '♍', element: '土', mode: '变动', dates: '8/23-9/22', style: '条理精细、追求实用优化与解决问题' },
    { id: 'libra', name: '天秤座', symbol: '♎', element: '风', mode: '开创', dates: '9/23-10/23', style: '优雅平衡、重视关系和谐与审美权衡' },
    { id: 'scorpio', name: '天蝎座', symbol: '♏', element: '水', mode: '固定', dates: '10/24-11/22', style: '深沉敏锐、追求极致真相与深度绑定' },
    { id: 'sagittarius', name: '射手座', symbol: '♐', element: '火', mode: '变动', dates: '11/23-12/21', style: '乐观洒脱、热爱探索远方与宏大意义' },
    { id: 'capricorn', name: '摩羯座', symbol: '♑', element: '土', mode: '开创', dates: '12/22-1/19', style: '克制远谋、目标感极强并擅长长期筑基' },
    { id: 'aquarius', name: '水瓶座', symbol: '♒', element: '风', mode: '固定', dates: '1/20-2/18', style: '独立前卫、跳脱常规并以客观视角看世界' },
    { id: 'pisces', name: '双鱼座', symbol: '♓', element: '水', mode: '变动', dates: '2/19-3/20', style: '浪漫共情、拥有极强艺术想象与包容边界' }
  ];

  const ASTRO_HOUSES = [
    { num: 1, name: '第一宫 · 命宫', domain: '外在形象、第一印象与人生起跑姿势', eastMatch: '紫微·命宫' },
    { num: 2, name: '第二宫 · 财帛宫', domain: '个人赚钱能力、消费观与自我价值感', eastMatch: '紫微·财帛宫' },
    { num: 3, name: '第三宫 · 兄弟/沟通宫', domain: '日常学习、表达写作、短途出行与同辈互动', eastMatch: '紫微·兄弟宫' },
    { num: 4, name: '第四宫 · 田宅宫', domain: '原生家庭、居住环境与内心深处港湾', eastMatch: '紫微·田宅宫' },
    { num: 5, name: '第五宫 · 子女/创意宫', domain: '浪漫恋爱、兴趣玩乐、艺术创作与自我表达', eastMatch: '紫微·子女宫' },
    { num: 6, name: '第六宫 · 奴仆/职场宫', domain: '日常工作流、专业技能打磨、作息与健康', eastMatch: '紫微·疾厄/交友' },
    { num: 7, name: '第七宫 · 夫妻/合作宫', domain: '一对一亲密伴侣、长期合伙人与镜子关系', eastMatch: '紫微·夫妻宫' },
    { num: 8, name: '第八宫 · 疾厄/深层宫', domain: '共享资源、投资心理、亲密信任与危机蜕变', eastMatch: '紫微·财库/疾厄' },
    { num: 9, name: '第九宫 · 迁移/远行宫', domain: '高等教育、哲学信仰、跨文化远行与出版传播', eastMatch: '紫微·迁移宫' },
    { num: 10, name: '第十宫 · 官禄/天顶宫', domain: '社会名望、职业天花板、公众角色与长期成就', eastMatch: '紫微·官禄宫' },
    { num: 11, name: '第十一宫 · 福德/社群宫', domain: '同频圈子、团队愿景、粉丝大众与理想抱负', eastMatch: '紫微·交友/福德' },
    { num: 12, name: '第十二宫 · 玄秘/潜意识宫', domain: '独处疗愈、潜意识梦境、幕后积蓄与慈悲智慧', eastMatch: '紫微·福德深层' }
  ];

  // 紫微斗数：十二宫（按传统顺时针地支方盘位置，0=寅 .. 11=丑）与十四主星
  const ZIWEI_PALACES = [
    { idx: 0, branch: '寅', name: '命宫', short: '命', desc: '整张盘的总司令，决定核心性格、天赋底牌与看世界的视角。', gridPos: [3, 0] },
    { idx: 1, branch: '卯', name: '父母宫', short: '父', desc: '看与长辈/上司缘分、成长教养环境及对外文书仪态。', gridPos: [2, 0] },
    { idx: 2, branch: '辰', name: '福德宫', short: '福', desc: '精神世界、幸福感来源、花钱爽点与晚年心态。', gridPos: [1, 0] },
    { idx: 3, branch: '巳', name: '田宅宫', short: '田', desc: '居住环境、不动产积累能力、家庭氛围与存钱财库。', gridPos: [0, 0] },
    { idx: 4, branch: '午', name: '官禄宫', short: '官', desc: '做事风格、适合的职业赛道、事业推进方式与专注度。', gridPos: [0, 1] },
    { idx: 5, branch: '未', name: '交友宫', short: '友', desc: '同辈朋友、下属同事、客户群体质量与社交能量。', gridPos: [0, 2] },
    { idx: 6, branch: '申', name: '迁移宫', short: '迁', desc: '出门在外的第一印象、异地发展机遇与社会适应力。', gridPos: [0, 3] },
    { idx: 7, branch: '酉', name: '疾厄宫', short: '疾', desc: '体质弱点、情绪压力出口与潜意识真实脾气。', gridPos: [1, 3] },
    { idx: 8, branch: '戌', name: '财帛宫', short: '财', desc: '赚钱手法、现金流节奏与对待金钱的价值观。', gridPos: [2, 3] },
    { idx: 9, branch: '亥', name: '子女宫', short: '子', desc: '与晚辈/学生缘分、创造力延伸与合伙投资运势。', gridPos: [3, 3] },
    { idx: 10, branch: '子', name: '夫妻宫', short: '夫', desc: '亲密关系偏好、理想伴侣类型与感情相处模式。', gridPos: [3, 2] },
    { idx: 11, branch: '丑', name: '兄弟宫', short: '兄', desc: '手足闺蜜铁哥们、核心私密人脉以及短期流动现金库。', gridPos: [3, 1] }
  ];

  const ZIWEI_STARS = [
    { name: '紫微', group: '北斗帝星', type: '领导型', archetype: '统筹全局的CEO', traits: '尊贵稳重、有大局观、耳根有时偏软；最喜左辅右弼（好团队）相伴，切忌孤芳自赏。' },
    { name: '天机', group: '南斗善星', type: '支援型', archetype: '点子不断的军师', traits: '智商高、反应快、善策划洞察；缺点是容易想太多睡不着、想法变太快。' },
    { name: '太阳', group: '中天主星', type: '支援型', archetype: '照亮众人的发光体', traits: '热情大方、乐于助人、擅长公众表达；记得给自己留电量，别把爱全给别人耗空自己。' },
    { name: '武曲', group: '北斗财星', type: '领导型', archetype: '务实高效的金融家', traits: '执行力满格、重视实际回报、刚毅重诺；感情表达偏直男/直女，多练柔和沟通更无敌。' },
    { name: '天同', group: '南斗福星', type: '合作型', archetype: '知足常乐的治愈师', traits: '温和好相处、重审美享受、有童心福气；需要一点目标推力防止太佛系躺平。' },
    { name: '廉贞', group: '北斗次桃花', type: '开创型', archetype: '精致傲骨的公关鬼才', traits: '敏锐有魅力、既讲规则又有野心、擅长复杂人情局；遇事放平心态防钻牛角尖。' },
    { name: '天府', group: '南斗令星', type: '领导型', archetype: '守财稳重的库房大管家', traits: '包容厚道、抗风险强、擅长守成与资源整合；需要新刺激才不会陷入舒适圈。' },
    { name: '太阴', group: '中天财星', type: '合作型', archetype: '温柔细腻的美学收藏家', traits: '共情力强、爱干净重细节、擅长细水长流攒资产；内心戏偏多，多晒太阳少内耗。' },
    { name: '贪狼', group: '北斗大桃花', type: '开创型', archetype: '多才多艺的跨界玩家', traits: '学习快、社交魅力强、对玄学与新鲜事物天生好奇；聚焦核心赛道防止贪多嚼不烂。' },
    { name: '巨门', group: '北斗暗星', type: '支援型', archetype: '深度剖析的辩手/研究员', traits: '观察极毒辣、口才好、适合专业咨询/教学/法务；说话留三分温柔就能化是非为贵人。' },
    { name: '天相', group: '南斗印星', type: '领导型', archetype: '体面靠谱的二把手/外交官', traits: '注重形象礼仪、处事公道、擅长协调大局；记得建立主见，别轻易受环境左右。' },
    { name: '天梁', group: '南斗荫星', type: '合作型', archetype: '自带长辈气场的侠客顾问', traits: '热心照顾人、逢凶化吉能力强、重原则；注意别好为人师，点到为止最受欢迎。' },
    { name: '七杀', group: '南斗将星', type: '开创型', archetype: '敢闯孤峰的先锋大将', traits: '极度果断独立、敢啃硬骨头、不服输；情绪来得猛，学会借团队合作事半功倍。' },
    { name: '破军', group: '北斗耗星', type: '开创型', archetype: '先破后立的颠覆创新者', traits: '讨厌一成不变、创意爆发力强、天生适合从0到1改革；记得配个稳重伙伴帮你收尾。' }
  ];

  // 生命灵数 1-9 与大师数 11/22/33
  const NUMEROLOGY = {
    1: { title: '1 号 · 开创领袖', keywords: ['独立', '行动力', '从0到1', '自信'], summary: '天生的破冰者与开路先锋，喜欢自己掌舵，在能自主决策的环境里爆发力最强。', challenge: '有时太要强不爱求助，学会倾听队友能让格局翻倍。' },
    2: { title: '2 号 · 温和协作者', keywords: ['共情', '细节', '默契', '平衡'], summary: '天生的关系润滑剂与审美捕手，直觉细腻，总能察觉别人忽略的情绪与细节。', challenge: '容易顾虑他人而纠结拖延，练习先尊重自己内心需求。' },
    3: { title: '3 号 · 创意表达者', keywords: ['灵感', '沟通', '幽默', '审美'], summary: '点子源源不断的气氛担当与内容创作者，把枯燥事物讲生动是你的天赋。', challenge: '容易同时开十个坑却没收尾，配个清单落地就无敌。' },
    4: { title: '4 号 · 稳健架构师', keywords: ['秩序', '靠谱', '执行', '安全感'], summary: '最值得托付的实干派，能把天马行空的蓝图拆解成一步步稳固现实。', challenge: '对突发变化容易焦虑，给自己留 15% 弹性空间会更轻松。' },
    5: { title: '5 号 · 自由探索家', keywords: ['变化', '好奇', '跨界', '体验'], summary: '讨厌一眼望到头的枯燥生活，擅长快速学习跨界整合，走到哪都能打开局面。', challenge: '自由不等于散漫，用阶段性小目标给热情加上聚焦点。' },
    6: { title: '6 号 · 疗愈守护者', keywords: ['责任', '审美', '关怀', '和谐'], summary: '温暖有担当的照顾者，在教育、设计、咨询与维系亲密社区里极具感染力。', challenge: '警惕过度操心别人的课题，把「帮人」和「背锅」分开。' },
    7: { title: '7 号 · 真理思辨者', keywords: ['洞察', '分析', '独立思考', '灵性'], summary: '爱刨根问底的学者型人格，不轻信人云亦云，对玄学、科学和底层逻辑天生敏感。', challenge: '容易想太多而慢半拍，多把深刻洞见转化成作品分享出来。' },
    8: { title: '8 号 · 格局显化者', keywords: ['商业', '掌控', '影响力', '务实'], summary: '天生具备资源整合与做大局的潜质，直面现实世界规则并创造看得见的成果。', challenge: '别只盯着输赢效率，允许自己在亲密关系里卸下盔甲。' },
    9: { title: '9 号 · 博爱理想家', keywords: ['大格局', '同理心', '艺术', '愿景'], summary: '具备跨界包容心与宏观视角，渴望做对更多人有意义的事，富有感染力与智慧。', challenge: '别为理想消耗过度，先落地照顾好自己的生活边界。' },
    11: { title: '11 号大师数 · 灵感灯塔', keywords: ['超强直觉', '启发他人', '敏锐', '双倍2号'], summary: '由 1+1 汇成的直觉放大器，常有一针见血的洞察力，天生适合做教练、创作或精神引领。', challenge: '高敏感伴随高内耗，保持规律作息与接地气运动很重要。' },
    22: { title: '22 号大师数 · 蓝图建筑师', keywords: ['宏大落地', '系统能力', '双倍4号'], summary: '把大理想变成真实系统的超级建设者，兼具远见与惊人执行力。', challenge: '给自己太高标准容易压力山大，允许大事拆成小里程碑。' },
    33: { title: '33 号大师数 · 无私导师', keywords: ['深度疗愈', '创作传道', '双倍6号'], summary: '极强的共情与教育感召力，通过艺术、文字或陪伴为周围人带来温暖力量。', challenge: '先充盈自己的杯子，才能长久滋养他人。' }
  };

  const NUM_LINES = [
    { nums: [1, 2, 3], name: '1-2-3 艺术表达线', desc: '自带审美直觉与创意表达天赋，讨厌死板，适合内容、设计、演绎。' },
    { nums: [4, 5, 6], name: '4-5-6 组织执行线', desc: '极强的规划统筹力与标准感，说到做到，适合管理、运营、项目落地。' },
    { nums: [7, 8, 9], name: '7-8-9 贵人影响力线', desc: '自带人脉磁场与领导气质，遇事易得助力，擅长资源撬动。' },
    { nums: [1, 4, 7], name: '1-4-7 务实物质线', desc: '脚踏实地、重安全感与看得见的成果，理财与稳健经营力出众。' },
    { nums: [2, 5, 8], name: '2-5-8 情感表达线', desc: '极懂人心与沟通氛围，表达真诚动人，擅长谈判、咨询与情感连接。' },
    { nums: [3, 6, 9], name: '3-6-9 智慧创意线', desc: '思维跳脱聪慧、学习举一反三，适合策略研究、教学与创新工作。' },
    { nums: [1, 5, 9], name: '1-5-9 事业行动线', desc: '极强的工作狂/目标冲刺潜质，一旦定下方向就自带全速推进引擎。' },
    { nums: [3, 5, 7], name: '3-5-7 人缘洞察线', desc: '社交魅力与敏锐直觉并存，既受欢迎又不易被忽悠，人气磁场极好。' }
  ];

  // 风水后天八卦九宫（按标准上南下北九宫格布局）
  const FENGSHUI_PALACES = [
    { pos: 0, trigram: '巽 ☴', dir: '东南', element: '木', theme: '文昌财源 · 成长区', desc: '温和晨光与微风聚集处，适合放置书架、绿植或轻盈收纳，象征资源与学业稳步生长。', tip: '保持通风洁净，避免堆满过期杂物堵住生气。' },
    { pos: 1, trigram: '离 ☲', dir: '正南', element: '火', theme: '声望曝光 · 明亮区', desc: '全日采光最佳方位，主视觉焦点与对外形象，影响人的精气神与行动力。', tip: '保持明亮通透，最适合客厅主采光面或展示心爱作品。' },
    { pos: 2, trigram: '坤 ☷', dir: '西南', element: '土', theme: '亲密和谐 · 稳定区', desc: '温和包容的大地能量，关联家庭情绪稳定与亲密关系的舒适感。', tip: '适合暖色调灯光、成对摆设与柔软织物，营造放松归属感。' },
    { pos: 3, trigram: '震 ☳', dir: '正东', element: '木', theme: '健康起步 · 朝阳区', desc: '旭日东升之位，主行动力、家庭活力与身体清晨唤醒节律。', tip: '适合朝阳窗景、运动角或生机绿植，忌长期阴暗潮湿。' },
    { pos: 4, trigram: '中宫 ☯', dir: '中央', element: '土', theme: '太极枢纽 · 动线核心', desc: '整套房子的心脏，连接各个功能区的交通枢纽，决定空间压抑还是开阔。', tip: '切忌堆放杂物箱或大型暗柜，留白通畅就是最好的「藏风聚气」。' },
    { pos: 5, trigram: '兑 ☱', dir: '正西', element: '金', theme: '悦享沟通 · 创意区', desc: '夕阳余晖之位，关联社交愉悦、口才沟通与下班后的放松体验。', tip: '适合茶歇角、音乐/影音娱乐或精致简洁的金属质感装饰。' },
    { pos: 6, trigram: '艮 ☶', dir: '东北', element: '土', theme: '沉淀思考 · 书房区', desc: '如山般安静稳重，非常适合深度阅读、复盘学习与个人充电。', tip: '非常适合摆书桌，座位背靠实墙、面向开阔处，安全感与专注度双升。' },
    { pos: 7, trigram: '坎 ☵', dir: '正北', element: '水', theme: '事业通道 · 沉静区', desc: '深邃流动的思考之位，关联职业路径规划与深度休息睡眠。', tip: '适合静谧卧室或工作收纳，色彩清爽整洁，忌漏水发霉。' },
    { pos: 8, trigram: '乾 ☰', dir: '西北', element: '金', theme: '贵人决策 · 格局区', desc: '代表屋主定力、长期规划与外部贵人支持，讲究端正有序。', tip: '保持整齐利落与良好照明，避免凌乱垃圾桶或刺鼻杂味。' }
  ];

  window.XuanXue.DATA.WUXING = WUXING;
  window.XuanXue.DATA.TEN_GODS_RELATIONS = TEN_GODS_RELATIONS;
  window.XuanXue.DATA.ASTRO_PLANETS = ASTRO_PLANETS;
  window.XuanXue.DATA.ASTRO_SIGNS = ASTRO_SIGNS;
  window.XuanXue.DATA.ASTRO_HOUSES = ASTRO_HOUSES;
  window.XuanXue.DATA.ZIWEI_PALACES = ZIWEI_PALACES;
  window.XuanXue.DATA.ZIWEI_STARS = ZIWEI_STARS;
  window.XuanXue.DATA.NUMEROLOGY = NUMEROLOGY;
  window.XuanXue.DATA.NUM_LINES = NUM_LINES;
  window.XuanXue.DATA.FENGSHUI_PALACES = FENGSHUI_PALACES;
})();
