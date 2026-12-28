/* ==========================================================================
   星易秘境 · 24 节微课专属可视化互动组件库 (js/lessonVisuals.js)
   让每一页概念精讲都有可点击、可旋转、可对比、一眼秒懂的动态视觉教具！
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};

  function mountVisual(slot, lessonId, slideIdx) {
    if (!slot) return;
    const key = `${lessonId}:${slideIdx}`;
    const fn = REGISTRY[key];
    if (!fn) {
      slot.innerHTML = '';
      return;
    }
    slot.innerHTML = '';
    fn(slot);
  }

  /* ========================================================================
     一、东方 · 五行八字可视化组件 (bazi-1, bazi-2, bazi-3)
     ======================================================================== */
  function renderWuxingSeasons(el) {
    const items = [
      { id: 'wood', name: '木', icon: '🌱', season: '春 · 生发', color: '#34d399', desc: '树苗破土向上伸展：好奇、生长、扩张、仁爱', angle: -162 },
      { id: 'fire', name: '火', icon: '🔥', season: '夏 · 炎上', color: '#fb7185', desc: '正午太阳热烈发光：表达、行动、热情、感染力', angle: -90 },
      { id: 'earth', name: '土', icon: '⛰️', season: '季末 · 承载', color: '#fbbf24', desc: '大地承载转换万物：稳重、信用、落地、整合', angle: -18 },
      { id: 'metal', name: '金', icon: '⚔️', season: '秋 · 收敛', color: '#e2e8f0', desc: '秋收剪枝去芜存菁：边界、逻辑、决断、规则', angle: 54 },
      { id: 'water', name: '水', icon: '💧', season: '冬 · 润下', color: '#38bdf8', desc: '暗河藏蓄润物无声：智慧、灵活、洞察、蓄能', angle: 126 }
    ];
    let active = 0;

    function draw() {
      const cur = items[active];
      const cx = 140, cy = 122, r = 82;
      const nodes = items.map((it, i) => {
        const rad = (it.angle * Math.PI) / 180;
        const x = cx + r * Math.cos(rad);
        const y = cy + r * Math.sin(rad);
        const sel = i === active;
        return `
          <g class="lv-click" data-idx="${i}" transform="translate(${x},${y})">
            ${sel ? `<circle r="33" fill="none" stroke="${it.color}" stroke-opacity="0.4" stroke-dasharray="4 3" class="lv-spin"/>` : ''}
            <circle r="${sel ? 26 : 22}" fill="#0c1528" stroke="${it.color}" stroke-width="${sel ? 3 : 1.6}"/>
            <text y="6" text-anchor="middle" font-size="${sel ? 20 : 17}">${it.icon}</text>
            <text y="${sel ? 42 : 36}" text-anchor="middle" fill="${it.color}" font-size="11" font-weight="700">${it.name}</text>
          </g>
        `;
      }).join('');

      el.innerHTML = `
        <div class="lv-stage lv-split">
          <svg viewBox="0 0 280 245" class="lv-svg-sm">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(227,190,116,0.3)" stroke-width="2" stroke-dasharray="6 5" class="lv-dash-flow"/>
            <text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="#e3be74" font-size="12" opacity="0.8">点击感受四季</text>
            ${nodes}
          </svg>
          <div class="lv-detail-card" style="border-color:${cur.color}55">
            <div class="lv-badge" style="color:${cur.color}">${cur.icon} ${cur.season}</div>
            <h4>「${cur.name}」的动态能量像什么？</h4>
            <p>${cur.desc}</p>
            <div class="lv-pill-row">
              ${items.map((it, i) => `<button class="lv-pill ${i === active ? 'active' : ''}" data-idx="${i}">${it.icon} ${it.name}</button>`).join('')}
            </div>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-idx]').forEach(n => { n.onclick = () => { active = Number(n.getAttribute('data-idx')); draw(); }; });
    }
    draw();
  }

  function renderWuxingFlowDemo(el) {
    let mode = 'gen'; // 'gen' | 'ctrl'
    const scenes = {
      gen: [
        { pair: '木 → 火', icon: '🌲🔥', text: '钻木取火：木柴滋养火焰燃烧' },
        { pair: '火 → 土', icon: '🔥⛰️', text: '化灰归土：热烈之后沉淀为肥沃大地' },
        { pair: '土 → 金', icon: '⛰️⚔️', text: '土中藏矿：厚实积累提炼出真金' },
        { pair: '金 → 水', icon: '⚔️💧', text: '金属凝露：清晰框架汇出智慧之水' },
        { pair: '水 → 木', icon: '💧🌲', text: '雨露润木：智慧滋养新一轮生长' }
      ],
      ctrl: [
        { pair: '金 ⚔ 木', icon: '🪓🌲', text: '斧头修枝：克不是害人，是把野树雕成栋梁！' },
        { pair: '火 ⚔ 金', icon: '🔥⚔️', text: '烈火炼剑：经过高压锤炼才能成大器！' },
        { pair: '水 ⚔ 火', icon: '💧🔥', text: '水济烈火：给急躁上头降降温、保持清醒！' },
        { pair: '土 ⚔ 水', icon: '⛰️🌊', text: '筑堤挡水：用清晰边界管住泛滥思绪！' },
        { pair: '木 ⚔ 土', icon: '🌲⛰️', text: '树根抓土：防止死板僵化、注入突破生机！' }
      ]
    };

    function draw() {
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-toggle-bar">
            <button class="lv-seg ${mode === 'gen' ? 'active gold' : ''}" data-m="gen">🔄 相生循环（互相充电）</button>
            <button class="lv-seg ${mode === 'ctrl' ? 'active rose' : ''}" data-m="ctrl">⚔️ 相克塑形（刹车与雕琢）</button>
          </div>
          <div class="lv-scene-grid">
            ${scenes[mode].map(s => `
              <div class="lv-scene-tile ${mode}">
                <div class="lv-st-icon">${s.icon}</div>
                <strong>${s.pair}</strong>
                <p>${s.text}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { mode = b.getAttribute('data-m'); draw(); }; });
    }
    draw();
  }

  function renderBaziAnatomy(el) {
    const pillars = [
      { name: '年柱', top: '丙', bot: '子', topN: '第1字', botN: '第2字', role: '家族背景与少年根基', tip: '像你出生时的时代天气与原生家庭氛围。' },
      { name: '月柱', top: '丙', bot: '申', topN: '第3字', botN: '第4字', role: '成长气候与职场舞台', tip: '决定整张盘的冷暖季节，对能量强弱影响最大！' },
      { name: '日柱（主角）', top: '甲', bot: '午', topN: '第5字·日主', botN: '第6字·配偶宫', role: '★ 你自己（能量原点）', tip: '新手看盘第一眼永远锁定第 5 个字「日主」——其他 7 个字全都是围绕它展开生克！', hero: true },
      { name: '时柱', top: '己', bot: '巳', topN: '第7字', botN: '第8字', role: '内心渴望与晚年成果', tip: '藏着你内心真正的长期追求、事业收成与晚辈缘。' }
    ];
    let sel = 2;

    function draw() {
      const cur = pillars[sel];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">👇 点击四柱任意一列，透视 8 个字分别代表什么：</div>
          <div class="lv-pillars-row">
            ${pillars.map((p, i) => `
              <button class="lv-pillar ${i === sel ? 'active' : ''} ${p.hero ? 'is-hero' : ''}" data-pi="${i}">
                <span class="lv-p-name">${p.name}</span>
                <span class="lv-p-char ${p.hero ? 'pulse-gold' : ''}">${p.top}<small>${p.topN}</small></span>
                <span class="lv-p-char bot">${p.bot}<small>${p.botN}</small></span>
              </button>
            `).join('')}
          </div>
          <div class="lv-caption-box">
            <strong>${cur.name} · ${cur.role}</strong>
            <p>${cur.tip}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-pi]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-pi')); draw(); }; });
    }
    draw();
  }

  function renderTianganCards(el) {
    const stems = [
      { c: '甲', y: '阳木', icon: '🌲', desc: '参天大树：直爽顶天立地、不爱绕弯' },
      { c: '乙', y: '阴木', icon: '🌿', desc: '藤蔓花草：柔韧借势、极具适应力' },
      { c: '丙', y: '阳火', icon: '☀️', desc: '正午太阳：热情大方、照亮全场' },
      { c: '丁', y: '阴火', icon: '🕯️', desc: '温暖烛火：聚焦细腻、懂洞察人心' },
      { c: '戊', y: '阳土', icon: '⛰️', desc: '巍峨高山：厚重靠谱、一诺千金' },
      { c: '己', y: '阴土', icon: '🌾', desc: '田园沃土：包容务实、擅长培育整合' },
      { c: '庚', y: '阳金', icon: '⚔️', desc: '锋利宝剑：硬核果断、讲效率义气' },
      { c: '辛', y: '阴金', icon: '💎', desc: '精致珠玉：注重质感、体面敏锐' },
      { c: '壬', y: '阳水', icon: '🌊', desc: '奔腾江海：大格局、脑子转得飞快' },
      { c: '癸', y: '阴水', icon: '💧', desc: '春雨清露：温柔共情、润物细无声' }
    ];
    let active = 0;

    function draw() {
      const cur = stems[active];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">👇 点击任意天干，感受「阳干外显宏大 vs 阴干细腻灵巧」的意象画面：</div>
          <div class="lv-stem-grid">
            ${stems.map((s, i) => `
              <button class="lv-stem-tile ${i === active ? 'active' : ''}" data-si="${i}">
                <span class="lv-stem-ic">${s.icon}</span>
                <strong>${s.c}</strong>
                <small>${s.y}</small>
              </button>
            `).join('')}
          </div>
          <div class="lv-caption-box">
            <strong>${cur.icon} ${cur.c}（${cur.y}）</strong>
            <p>${cur.desc}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-si]').forEach(b => { b.onclick = () => { active = Number(b.getAttribute('data-si')); draw(); }; });
    }
    draw();
  }

  function renderDizhiClock(el) {
    const branches = [
      { b: '寅', z: '虎', s: '春·木', col: '#34d399' }, { b: '卯', z: '兔', s: '春·木', col: '#34d399' }, { b: '辰', z: '龙', s: '换季·土', col: '#fbbf24' },
      { b: '巳', z: '蛇', s: '夏·火', col: '#fb7185' }, { b: '午', z: '马', s: '夏·火', col: '#fb7185' }, { b: '未', z: '羊', s: '换季·土', col: '#fbbf24' },
      { b: '申', z: '猴', s: '秋·金', col: '#e2e8f0' }, { b: '酉', z: '鸡', s: '秋·金', col: '#e2e8f0' }, { b: '戌', z: '狗', s: '换季·土', col: '#fbbf24' },
      { b: '亥', z: '猪', s: '冬·水', col: '#38bdf8' }, { b: '子', z: '鼠', s: '冬·水', col: '#38bdf8' }, { b: '丑', z: '牛', s: '换季·土', col: '#fbbf24' }
    ];
    let sel = 2; // 辰
    function draw() {
      const cx = 135, cy = 128, r = 92;
      const cur = branches[sel];
      el.innerHTML = `
        <div class="lv-stage lv-split">
          <svg viewBox="0 0 270 256" class="lv-svg-sm">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(227,190,116,0.22)" stroke-dasharray="3 4"/>
            <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="#f5d896" font-size="14" font-weight="700">${cur.b} · ${cur.z}</text>
            <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="${cur.col}" font-size="12">${cur.s}</text>
            ${branches.map((it, i) => {
              const a = ((i * 30 - 90) * Math.PI) / 180;
              const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
              const isSel = i === sel;
              return `
                <g class="lv-click" data-bi="${i}" transform="translate(${x},${y})">
                  <circle r="${isSel ? 21 : 17}" fill="#0c1528" stroke="${it.col}" stroke-width="${isSel ? 2.8 : 1.3}"/>
                  <text y="5" text-anchor="middle" fill="${it.col}" font-size="13" font-weight="700">${it.b}</text>
                </g>
              `;
            }).join('')}
          </svg>
          <div class="lv-detail-card">
            <div class="lv-badge" style="color:${cur.col}">四季地支时钟</div>
            <h4>注意金色四库：辰、未、戌、丑</h4>
            <p>每两月旺季结束后，都安排一个「土」地支作为换季缓冲站！正好组成 4 季 × 3 月 = 12 地支。</p>
            <div class="lv-chip-grid">
              <span class="mini-chip" style="color:#34d399">春木：寅卯</span>
              <span class="mini-chip" style="color:#fb7185">夏火：巳午</span>
              <span class="mini-chip" style="color:#e2e8f0">秋金：申酉</span>
              <span class="mini-chip" style="color:#38bdf8">冬水：亥子</span>
              <span class="mini-chip" style="color:#fbbf24">四季土：辰未戌丑</span>
            </div>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-bi]').forEach(g => { g.onclick = () => { sel = Number(g.getAttribute('data-bi')); draw(); }; });
    }
    draw();
  }

  function renderClimateSlider(el) {
    let temp = 25; // 0=寒冬, 50=舒适平衡, 100=盛夏燥热
    function draw() {
      let stateText = '', color = '#4fd1c5', advice = '';
      if (temp < 35) {
        stateText = '❄️ 偏寒湿（如冬月生人）';
        color = '#38bdf8';
        advice = '最喜「火（温暖行动/阳光平台）」来解冻提神，忌一味憋在冰冷内耗里！';
      } else if (temp > 65) {
        stateText = '☀️ 偏炎燥（如盛夏火旺）';
        color = '#fb7185';
        advice = '最喜「水（冷静思考/复盘沉淀）」来降温润局，防冲动急躁！';
      } else {
        stateText = '🌿 寒暖适中（五行流通）';
        color = '#34d399';
        advice = '气候温和宜人，重点放在扬长避短、把天赋转化为稳定作品！';
      }
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">🌡️ 拖动气候滑块，秒懂八字「调候思维」（为什么先看冷暖再看强弱）：</div>
          <div class="lv-slider-wrap">
            <span>❄️ 寒冬水重</span>
            <input type="range" min="0" max="100" value="${temp}" id="lvTempSlider" class="lv-range"/>
            <span>🔥 盛夏炎燥</span>
          </div>
          <div class="lv-caption-box" style="border-left:3px solid ${color}">
            <strong style="color:${color}">${stateText}</strong>
            <p>${advice}</p>
          </div>
        </div>
      `;
      el.querySelector('#lvTempSlider').oninput = (e) => { temp = Number(e.target.value); draw(); };
    }
    draw();
  }

  function renderTenGodsHub(el) {
    const roles = [
      { id: 'in', name: '印星', rel: '生我', icon: '📚', col: '#38bdf8', desc: '贵人、长辈、学习充电、安全感护盾' },
      { id: 'bi', name: '比劫', rel: '同我', icon: '🤝', col: '#34d399', desc: '平辈好友、搭档、自信主见与竞争' },
      { id: 'shi', name: '食伤', rel: '我生', icon: '🎨', col: '#f472b6', desc: '创意表达、才华输出、情绪释放' },
      { id: 'cai', name: '财星', rel: '我克', icon: '💰', col: '#fbbf24', desc: '现实资源、理财变现、务实结果' },
      { id: 'guan', name: '官杀', rel: '克我', icon: '⚖️', col: '#a78bfa', desc: '规则自律、事业台阶、高压磨砺' }
    ];
    let sel = 2;
    function draw() {
      const cur = roles[sel];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">👇 点击环绕「我（日主）」的 5 种角色，立刻把抽象五行翻译成人生剧本：</div>
          <div class="lv-hub-row">
            ${roles.map((r, i) => `
              <button class="lv-hub-btn ${i === sel ? 'active' : ''}" style="--hc:${r.col}" data-ri="${i}">
                <span class="lv-hub-ic">${r.icon}</span>
                <strong>${r.name}</strong>
                <small>${r.rel}</small>
              </button>
            `).join('')}
          </div>
          <div class="lv-caption-box" style="border-left:3px solid ${cur.col}">
            <strong style="color:${cur.col}">${cur.icon} ${cur.name}（${cur.rel}）</strong>
            <p>${cur.desc}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-ri]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-ri')); draw(); }; });
    }
    draw();
  }

  function renderTenGodsPairs(el) {
    const pairs = [
      { a: '正官（温柔规矩）', b: '七杀（破局魄力）', tip: '异阴阳走正统体面管理，同阴阳敢打硬仗成大将！' },
      { a: '正财（稳健工资）', b: '偏财（商业嗅觉）', tip: '正财积少成多，偏财擅长撬动大格局机会！' },
      { a: '食神（温和享受）', b: '伤官（颠覆创新）', tip: '食神像美食家/工匠，伤官像爆款自媒体与革新者！' },
      { a: '正印（学院派）', b: '偏印（玄学直觉）', tip: '正印擅长系统考证，偏印对冷门小众与神秘学天生开挂！' }
    ];
    el.innerHTML = `
      <div class="lv-stage">
        <div class="lv-pair-list">
          ${pairs.map(p => `
            <div class="lv-pair-card">
              <div class="lv-pair-vs">
                <span class="tag tag-east">${p.a}</span>
                <span class="muted">vs</span>
                <span class="tag tag-west">${p.b}</span>
              </div>
              <p class="muted" style="margin:6px 0 0;font-size:0.84rem;">${p.tip}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderTenGodsCombo(el) {
    let combo = 'shicai';
    function draw() {
      const isA = combo === 'shicai';
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-toggle-bar">
            <button class="lv-seg ${isA ? 'active gold' : ''}" data-c="shicai">🎨 食伤生财（才华变现链）</button>
            <button class="lv-seg ${!isA ? 'active gold' : ''}" data-c="shayin">⚔️ 杀印相生（抗压升维链）</button>
          </div>
          <div class="lv-flow-chain">
            ${isA ? `
              <div class="lv-chain-node"><span>我（日主）</span><small>能量源头</small></div>
              <div class="lv-chain-arrow">生 →</div>
              <div class="lv-chain-node highlight"><span>🎨 食伤</span><small>作品/表达/技术</small></div>
              <div class="lv-chain-arrow">生 →</div>
              <div class="lv-chain-node gold"><span>💰 财星</span><small>市场回报/变现</small></div>
            ` : `
              <div class="lv-chain-node rose"><span>⚔️ 七杀</span><small>难题/高压挑战</small></div>
              <div class="lv-chain-arrow">生 →</div>
              <div class="lv-chain-node highlight"><span>📚 印星</span><small>学习/谋略/贵人</small></div>
              <div class="lv-chain-arrow">生 →</div>
              <div class="lv-chain-node gold"><span>👑 我（日主）</span><small>化压力为权柄</small></div>
            `}
          </div>
        </div>
      `;
      el.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { combo = b.getAttribute('data-c'); draw(); }; });
    }
    draw();
  }

  /* ========================================================================
     二、西方 · 经典韦特塔罗可视化组件 (tarot-1, tarot-2, tarot-3)
     ======================================================================== */
  function renderTarotFoolActs(el) {
    const ARCANA = window.XuanXue.DATA.MAJOR_ARCANA;
    let act = 1;
    const actCards = {
      1: [0, 1, 2, 4, 6, 7],
      2: [8, 9, 10, 12, 13, 14],
      3: [15, 16, 17, 18, 19, 21]
    };
    const actDesc = {
      1: '第一幕（0–VII 走入社会）：轻装出发 → 掌握工具 → 听直觉 → 建规则 → 凭意志出征！',
      2: '第二幕（VIII–XIV 向内修炼）：温柔驯服焦虑 → 独处思考 → 换位思考 → 告别旧章并调和平衡！',
      3: '第三幕（XV–XXI 破执觉悟）：看清松开的锁链 → 戳破幻想 → 星光疗愈 → 阳光坦荡直至圆满世界！'
    };
    function draw() {
      const list = actCards[act].map(id => ARCANA[id]);
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-toggle-bar">
            <button class="lv-seg ${act === 1 ? 'active gold' : ''}" data-act="1">第一幕 · 走入社会 (0-VII)</button>
            <button class="lv-seg ${act === 2 ? 'active gold' : ''}" data-act="2">第二幕 · 向内修炼 (VIII-XIV)</button>
            <button class="lv-seg ${act === 3 ? 'active gold' : ''}" data-act="3">第三幕 · 破执觉悟 (XV-XXI)</button>
          </div>
          <div class="lv-rws-strip">
            ${list.map(c => `
              <div class="lv-rws-mini">
                <img src="${c.img}" alt="${c.name}" loading="lazy"/>
                <div class="lv-rws-cap">${c.roman} ${c.name}</div>
              </div>
            `).join('')}
          </div>
          <p class="muted" style="text-align:center;margin-top:8px;">${actDesc[act]}</p>
        </div>
      `;
      el.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => { act = Number(b.getAttribute('data-act')); draw(); }; });
    }
    draw();
  }

  function renderTarotSpotlight(el, defaultIds) {
    const ARCANA = window.XuanXue.DATA.MAJOR_ARCANA;
    const ids = defaultIds || [0, 13, 15];
    let cardId = ids[0];
    let spotIdx = 0;

    function draw() {
      const card = ARCANA[cardId];
      const spot = card.hotspots[spotIdx] || card.hotspots[0];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-toggle-bar">
            ${ids.map(id => `
              <button class="lv-seg ${id === cardId ? 'active gold' : ''}" data-cid="${id}">
                🔍 ${ARCANA[id].roman} ${ARCANA[id].name}（韦特原画）
              </button>
            `).join('')}
          </div>
          <div class="lv-spotlight-wrap">
            <div class="lv-rws-hotspot-frame">
              <img src="${card.img}" alt="${card.name}"/>
              ${card.hotspots.map((hs, i) => `
                <button class="rws-pin ${i === spotIdx ? 'active' : ''}" style="left:${hs.x}%;top:${hs.y}%;" data-hsi="${i}" title="${hs.title}">
                  <span>${i + 1}</span>
                </button>
              `).join('')}
            </div>
            <div class="lv-spot-info">
              <div class="lv-badge">✨ 点击画上的金色光点，用眼睛直接读牌！</div>
              <h4>${card.roman} ${card.name} · ${card.en}</h4>
              <div class="lv-spot-card">
                <strong>光点 ${spotIdx + 1}：${spot.title}</strong>
                <p>${spot.meaning}</p>
              </div>
              <div class="lv-spot-tabs">
                ${card.hotspots.map((hs, i) => `
                  <button class="lv-pill ${i === spotIdx ? 'active' : ''}" data-hsi="${i}">${i + 1}. ${hs.title}</button>
                `).join('')}
              </div>
              <p class="muted" style="margin-top:8px;">💡 核心课题：${card.lesson}</p>
            </div>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-cid]').forEach(b => {
        b.onclick = () => { cardId = Number(b.getAttribute('data-cid')); spotIdx = 0; draw(); };
      });
      el.querySelectorAll('[data-hsi]').forEach(b => {
        b.onclick = () => { spotIdx = Number(b.getAttribute('data-hsi')); draw(); };
      });
    }
    draw();
  }

  function renderTarotSuitsFormula(el) {
    const suits = [
      { id: 'wands', icon: '🔥', name: '权杖', el: '火', domain: '行动热情与事业创意' },
      { id: 'cups', icon: '💧', name: '圣杯', el: '水', domain: '情感流动与亲密共鸣' },
      { id: 'swords', icon: '⚔️', name: '宝剑', el: '风', domain: '思维分析、真相与边界' },
      { id: 'pentacles', icon: '🪙', name: '星币', el: '土', domain: '财务技能、健康与现实落地' }
    ];
    const nums = [
      { n: 1, tag: '种子起步', meaning: '全新机会、纯粹火花与良好开端' },
      { n: 2, tag: '权衡协作', meaning: '二元平衡、合作对接或站在路口权衡' },
      { n: 3, tag: '初步扩张', meaning: '团队协同、创意发芽与初见成果' },
      { n: 4, tag: '稳固筑基', meaning: '阶段休整、建好安全边界与稳住阵脚' },
      { n: 5, tag: '冲突考验', meaning: '摩擦波折、竞争分歧并倒逼成长调整' },
      { n: 6, tag: '回暖流通', meaning: '互惠回流、阶段小胜与和谐恢复' },
      { n: 7, tag: '坚守评估', meaning: '面对诱惑或挑战，需要坚持判断与策略' },
      { n: 8, tag: '专注打磨', meaning: '全速推进、匠心精进或突破惯性束缚' },
      { n: 9, tag: '近乎圆满', meaning: '独立丰收、积累厚实，只差临门收尾' },
      { n: 10, tag: '满溢收官', meaning: '阶段极致圆满，或因负荷过满准备开启新循环' }
    ];
    let suitId = 'pentacles';
    let numVal = 1;
    function draw() {
      const s = suits.find(x => x.id === suitId) || suits[0];
      const n = nums.find(x => x.n === numVal) || nums[0];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">🧪 亲手组合「4 大花色 × 数字 1~10」，不用背书也能现推小阿卡纳！</div>
          <div class="lv-formula-pickers">
            <div class="lv-pill-row">
              ${suits.map(it => `<button type="button" class="lv-pill ${it.id === suitId ? 'active' : ''}" data-suit="${it.id}">${it.icon} ${it.name}(${it.el})</button>`).join('')}
            </div>
            <div class="lv-pill-row">
              ${nums.map(it => `<button type="button" class="lv-pill ${it.n === numVal ? 'active' : ''}" data-num="${it.n}">${it.n} · ${it.tag}</button>`).join('')}
            </div>
          </div>
          <div class="lv-caption-box gold-glow">
            <strong>${s.icon} ${s.name}${n.n}（${s.el}元素 × ${n.tag}）</strong>
            <p>即时推导牌意：在「<strong>${s.domain}</strong>」领域，正迎来「<strong>${n.meaning}</strong>」！</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-suit]').forEach(b => { b.onclick = () => { suitId = b.getAttribute('data-suit'); draw(); }; });
      el.querySelectorAll('[data-num]').forEach(b => { b.onclick = () => { numVal = Number(b.getAttribute('data-num')); draw(); }; });
    }
    draw();
  }

  function renderTarotRevFlipper(el) {
    const ARCANA = window.XuanXue.DATA.MAJOR_ARCANA;
    const ids = [15, 7, 4, 19]; // 恶魔、战车、皇帝、太阳
    let idx = 0;
    let rev = false;

    function draw() {
      const c = ARCANA[ids[idx]];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-toggle-bar">
            ${ids.map((id, i) => `<button class="lv-seg ${i === idx ? 'active gold' : ''}" data-ri="${i}">${ARCANA[id].name}</button>`).join('')}
          </div>
          <div class="lv-spotlight-wrap">
            <div class="lv-flip-demo" id="lvRotateCard" title="点击翻转正逆位">
              <img src="${c.img}" alt="${c.name}" class="${rev ? 'is-rot-180' : ''}"/>
              <span class="lv-flip-tip">🔄 点击牌面旋转 180°</span>
            </div>
            <div class="lv-spot-info">
              <div class="lv-badge" style="color:${rev ? '#fda4af' : '#f5d896'}">当前状态：${c.name} · ${rev ? '逆位（倒置）' : '正位（顺流）'}</div>
              <p><strong>核心关键词：</strong>${(rev ? c.reversed : c.upright).join(' / ')}</p>
              <p class="muted">${rev ? '看到没？尤其是「恶魔逆位」，反而意味着松开执念锁链、拿回自由，逆位绝不是简单的「变坏」！' : '正位代表该原型能量顺畅外显；点击左侧牌面旋转看看逆位怎么转化！'}</p>
              <button class="btn btn-sm btn-gold" id="btnFlipDemo">🔄 切换为${rev ? '正位' : '逆位'}</button>
            </div>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-ri]').forEach(b => { b.onclick = () => { idx = Number(b.getAttribute('data-ri')); draw(); }; });
      const toggle = () => { rev = !rev; draw(); };
      el.querySelector('#lvRotateCard').onclick = toggle;
      el.querySelector('#btnFlipDemo').onclick = toggle;
    }
    draw();
  }

  function renderTarotStorySpread(el) {
    const ARCANA = window.XuanXue.DATA.MAJOR_ARCANA;
    const cards = [
      { pos: '过去成因', card: ARCANA[16], note: '旧有不稳定假设被闪电打破' },
      { pos: '当下调整', card: ARCANA[12], note: '主动按下暂停键、换个视角思考' },
      { pos: '未来趋势', card: ARCANA[19], note: '迷雾散尽，迎来阳光明朗的新阶段！' }
    ];
    el.innerHTML = `
      <div class="lv-stage">
        <div class="lv-hint">🎬 看懂三张经典韦特牌怎么连成一部完整的「蜕变微电影」：</div>
        <div class="lv-story-spread">
          ${cards.map((it, i) => `
            <div class="lv-story-card">
              <span class="tag tag-gold">${i + 1}. ${it.pos}</span>
              <img src="${it.card.img}" alt="${it.card.name}"/>
              <strong>${it.card.roman} ${it.card.name}</strong>
              <p class="muted">${it.note}</p>
            </div>
            ${i < 2 ? '<div class="lv-story-arrow">➔</div>' : ''}
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     三、东方 · 易经八卦可视化组件 (iching-1, iching-2, iching-3)
     ======================================================================== */
  function renderBaguaBinaryWidget(el) {
    const TMAP = window.XuanXue.DATA.TRIGRAM_MAP;
    let bits = [1, 0, 1]; // 默认离火 ☲

    function draw() {
      const t = TMAP[bits.join('')];
      el.innerHTML = `
        <div class="lv-stage lv-split">
          <div class="lv-bin-stack">
            <div class="lv-hint" style="margin-bottom:6px;">👇 点按任意一爻翻转阴阳（从下往上垒）：</div>
            ${[2, 1, 0].map(i => `
              <button class="yao-row" data-bit="${i}">
                <span class="yao-label">${i === 2 ? '上爻(天)' : i === 1 ? '中爻(人)' : '初爻(地)'}</span>
                <span class="yao-bar ${bits[i] ? 'yang' : 'yin'}">${bits[i] ? '<i></i>' : '<i></i><i></i>'}</span>
                <span class="yao-type">${bits[i] ? '1 阳' : '0 阴'}</span>
              </button>
            `).join('')}
          </div>
          <div class="lv-detail-card" style="text-align:center;">
            <div style="font-size:3rem;line-height:1.1;color:#f5d896;">${t.symbol}</div>
            <h4 style="margin:6px 0;">${t.name}卦 · 代表「${t.nature}」</h4>
            <div class="mini-chip">${t.mnemonic}</div>
            <p class="muted" style="margin-top:8px;">特质：${t.trait} ｜ 五行：${t.element} ｜ 方位：${t.dir}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-bit]').forEach(b => {
        b.onclick = () => { const idx = Number(b.getAttribute('data-bit')); bits[idx] = 1 - bits[idx]; draw(); };
      });
    }
    draw();
  }

  function renderHexPhysicsDemo(el) {
    let pair = 'taipi';
    function draw() {
      const isTP = pair === 'taipi';
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-toggle-bar">
            <button class="lv-seg ${isTP ? 'active gold' : ''}" data-hp="taipi">🌍 地天泰 vs 天地否</button>
            <button class="lv-seg ${!isTP ? 'active gold' : ''}" data-hp="jiwei">🔥 水火既济 vs 火水未济</button>
          </div>
          <div class="lv-phys-grid">
            ${isTP ? `
              <div class="lv-phys-card good">
                <div class="lv-phys-head">䷊ 地天泰（上地 ☷ · 下天 ☰）</div>
                <div class="lv-phys-anim converge">
                  <div class="phys-layer top">☷ 地气 ↓ 往下沉</div>
                  <div class="phys-mid">✨ 迎面交融 · 沟通顺畅！</div>
                  <div class="phys-layer bot">☰ 天气 ↑ 往上升</div>
                </div>
              </div>
              <div class="lv-phys-card warn">
                <div class="lv-phys-head">䷋ 天地否（上天 ☰ · 下地 ☷）</div>
                <div class="lv-phys-anim diverge">
                  <div class="phys-layer top">☰ 天气 ↑ 越飘越高</div>
                  <div class="phys-mid">⚡ 背道而驰 · 暂时闭塞</div>
                  <div class="phys-layer bot">☷ 地气 ↓ 越沉越低</div>
                </div>
              </div>
            ` : `
              <div class="lv-phys-card good">
                <div class="lv-phys-head">䷾ 水火既济（上水 ☵ · 下火 ☲）</div>
                <div class="lv-phys-anim converge">
                  <div class="phys-layer top">☵ 水壶在上面承热</div>
                  <div class="phys-mid">🍵 烧开一壶好茶 · 大功初成！</div>
                  <div class="phys-layer bot">☲ 炉火在下面加热</div>
                </div>
              </div>
              <div class="lv-phys-card warn">
                <div class="lv-phys-head">䷿ 火水未济（上火 ☲ · 下水 ☵）</div>
                <div class="lv-phys-anim diverge">
                  <div class="phys-layer top">☲ 火在上方空烧</div>
                  <div class="phys-mid">🌱 尚未交融 · 蕴含新循环起点</div>
                  <div class="phys-layer bot">☵ 水在下方凉着</div>
                </div>
              </div>
            `}
          </div>
        </div>
      `;
      el.querySelectorAll('[data-hp]').forEach(b => { b.onclick = () => { pair = b.getAttribute('data-hp'); draw(); }; });
    }
    draw();
  }

  function renderDragonStairs(el) {
    const steps = [
      { n: '初爻', t: '潜龙勿用', d: '刚起步实力尚薄，扎深根基别急着出风头。' },
      { n: '二爻', t: '见龙在田', d: '崭露头角，结交贵人展示扎实基本功。' },
      { n: '三爻', t: '终日乾乾', d: '爬坡压力最大期，勤勉复盘、守住底线。' },
      { n: '四爻', t: '或跃在渊', d: '关键跃迁路口，看准时机可进可退。' },
      { n: '五爻', t: '飞龙在天', d: '巅峰黄金舞台，大方担当释放最大价值！' },
      { n: '上爻', t: '亢龙有悔', d: '盛极必反，见好就收、懂得留余地与传承。' }
    ];
    let sel = 0;
    function draw() {
      const cur = steps[sel];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">🐉 点击乾卦六级阶梯，体会易经「不同位置，不同策略」的时位智慧：</div>
          <div class="lv-stairs">
            ${steps.map((s, i) => `
              <button class="lv-stair ${i === sel ? 'active' : ''}" style="--h:${32 + i * 11}px" data-st="${i}">
                <small>${s.n}</small>
                <strong>${s.t}</strong>
              </button>
            `).join('')}
          </div>
          <div class="lv-caption-box">
            <strong>${cur.n} · ${cur.t}</strong>
            <p>${cur.d}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-st]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-st')); draw(); }; });
    }
    draw();
  }

  function renderMiniCoinToss(el) {
    let coins = [3, 3, 3];
    function draw() {
      const sum = coins[0] + coins[1] + coins[2];
      const map = {
        6: { name: '老阴 (6)', badge: '动爻 · 阴极变阳 ×', bar: 'yin', move: true },
        7: { name: '少阳 (7)', badge: '静爻 · 稳定阳爻', bar: 'yang', move: false },
        8: { name: '少阴 (8)', badge: '静爻 · 稳定阴爻', bar: 'yin', move: false },
        9: { name: '老阳 (9)', badge: '动爻 · 阳极变阴 ○', bar: 'yang', move: true }
      };
      const info = map[sum];
      el.innerHTML = `
        <div class="lv-stage" style="text-align:center;">
          <div class="lv-hint">🪙 随堂试摇一次三枚古钱（字=2，背=3），亲眼看懂 6/7/8/9 怎么来！</div>
          <div class="coins-row" style="margin:10px 0;">
            ${coins.map(c => `<div class="antique-coin" style="width:56px;height:56px;font-size:0.72rem;"><div class="coin-hole" style="width:12px;height:12px;"></div><span>${c === 2 ? '字·2' : '背·3'}</span></div>`).join('')}
          </div>
          <div style="margin:10px 0;">
            <strong style="color:#f5d896;">${coins.join(' + ')} = ${sum} → ${info.name}</strong>
            <span class="tag ${info.move ? 'tag-gold' : 'tag-east'}" style="margin-left:8px;">${info.badge}</span>
          </div>
          <button class="btn btn-sm btn-gold" id="btnMiniToss">🎲 再摇一次试试</button>
        </div>
      `;
      el.querySelector('#btnMiniToss').onclick = () => {
        coins = [0, 1, 2].map(() => (Math.random() < 0.5 ? 2 : 3));
        draw();
      };
    }
    draw();
  }

  /* ========================================================================
     四、西方 · 西洋占星可视化组件 (astro-1, astro-2, astro-3)
     ======================================================================== */
  function renderAstroBig3Rings(el) {
    const layers = [
      { id: 'asc', name: '外圈 · 上升星座 (ASC)', col: '#4fd1c5', desc: '你的社交面具与第一印象：陌生人第一眼感觉到的气质与应对姿态。' },
      { id: 'sun', name: '中圈 · 太阳星座 (☉)', col: '#f5d896', desc: '你的人生主舞台与核心志向：想要活出的光芒、成就感与生命活力。' },
      { id: 'moon', name: '内核 · 月亮星座 (☽)', col: '#a78bfa', desc: '你最柔软的内在情绪与安全感：深夜独处、卸下防备后真实的样子。' }
    ];
    let sel = 1;
    function draw() {
      const cur = layers[sel];
      el.innerHTML = `
        <div class="lv-stage lv-split">
          <svg viewBox="0 0 240 240" class="lv-svg-sm">
            <circle cx="120" cy="120" r="102" fill="${sel === 0 ? 'rgba(79,209,197,0.18)' : 'rgba(15,24,43,0.7)'}" stroke="#4fd1c5" stroke-width="${sel === 0 ? 3 : 1.4}" class="lv-click" data-li="0"/>
            <text x="120" y="34" text-anchor="middle" fill="#4fd1c5" font-size="11" font-weight="700" pointer-events="none">ASC 上升面具</text>
            <circle cx="120" cy="120" r="70" fill="${sel === 1 ? 'rgba(227,190,116,0.22)' : 'rgba(15,24,43,0.85)'}" stroke="#f5d896" stroke-width="${sel === 1 ? 3 : 1.4}" class="lv-click" data-li="1"/>
            <text x="120" y="68" text-anchor="middle" fill="#f5d896" font-size="11" font-weight="700" pointer-events="none">☉ 太阳志向</text>
            <circle cx="120" cy="120" r="38" fill="${sel === 2 ? 'rgba(167,139,250,0.32)' : 'rgba(11,18,34,0.95)'}" stroke="#a78bfa" stroke-width="${sel === 2 ? 3 : 1.4}" class="lv-click" data-li="2"/>
            <text x="120" y="124" text-anchor="middle" fill="#ddd6fe" font-size="11" font-weight="700" pointer-events="none">☽ 月亮内核</text>
          </svg>
          <div class="lv-detail-card" style="border-color:${cur.col}55">
            <div class="lv-badge" style="color:${cur.col}">点击同心圆切换人格层次</div>
            <h4>${cur.name}</h4>
            <p>${cur.desc}</p>
            <p class="muted" style="font-size:0.84rem;">✨ 比如「上升摩羯 + 太阳射手 + 月亮巨蟹」＝外表高冷靠谱、职场爱闯荡、回家最恋家！</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-li]').forEach(c => { c.onclick = () => { sel = Number(c.getAttribute('data-li')); draw(); }; });
    }
    draw();
  }

  function renderAstro4x3Matrix(el) {
    const SIGNS = window.XuanXue.DATA.ASTRO_SIGNS;
    const rows = ['火', '土', '风', '水'];
    const cols = ['开创', '固定', '变动'];
    let picked = SIGNS[4]; // 狮子座
    function draw() {
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">⚡ 点击 4 元素 × 3 模式任意一格，一秒推导出 12 星座底层逻辑：</div>
          <div class="lv-matrix-grid">
            <div class="lv-mh"></div>
            ${cols.map(c => `<div class="lv-mh">${c}（${c === '开创' ? '起头' : c === '固定' ? '深耕' : '灵活'}）</div>`).join('')}
            ${rows.map(r => `
              <div class="lv-mh">${r === '火' ? '🔥火' : r === '土' ? '⛰️土' : r === '风' ? '💨风' : '💧水'}</div>
              ${cols.map(c => {
                const s = SIGNS.find(x => x.element === r && x.mode === c);
                return `<button class="lv-mcell ${picked.id === s.id ? 'active' : ''}" data-sid="${s.id}">${s.symbol} ${s.name.replace('座', '')}</button>`;
              }).join('')}
            `).join('')}
          </div>
          <div class="lv-caption-box">
            <strong>${picked.symbol} ${picked.name} =「${picked.mode}模式」×「${picked.element}元素」</strong>
            <p>${picked.style}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-sid]').forEach(b => {
        b.onclick = () => { picked = SIGNS.find(x => x.id === b.getAttribute('data-sid')); draw(); };
      });
    }
    draw();
  }

  function renderAstroAspectsWidget(el) {
    const aspects = [
      { deg: 0, sym: '☌', name: '0° 合相', col: '#f5d896', type: '强强融合', desc: '两颗行星肩并肩坐在一起，能量叠加成超级亮点！' },
      { deg: 120, sym: '△', name: '120° 拱相(蓝线)', col: '#38bdf8', type: '同元素顺流', desc: '默契好友毫不费力的天赋顺风车！' },
      { deg: 90, sym: '□', name: '90° 刑相(红线)', col: '#fb7185', type: '摩擦发动机', desc: '内在拉扯虽让人纠结，却是逼出行动突破的超强引擎！' },
      { deg: 180, sym: '☍', name: '180° 冲相(红线)', col: '#fb923c', type: '两极拔河', desc: '站在圆盘两端对望，功课是学会整合两端而非二选一！' }
    ];
    let sel = 2;
    function draw() {
      const a = aspects[sel];
      const cx = 115, cy = 115, r = 82;
      const p1 = { x: cx + r, y: cy }; // 0 deg
      const rad = (-a.deg * Math.PI) / 180;
      const p2 = { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
      el.innerHTML = `
        <div class="lv-stage lv-split">
          <svg viewBox="0 0 230 230" class="lv-svg-sm">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(227,190,116,0.28)" stroke-width="1.5"/>
            <line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${a.col}" stroke-width="3" stroke-dasharray="${a.deg === 90 || a.deg === 180 ? '6 4' : ''}"/>
            <circle cx="${p1.x}" cy="${p1.y}" r="11" fill="#f5d896"/><text x="${p1.x}" y="${p1.y + 4}" text-anchor="middle" fill="#090e1c" font-size="11" font-weight="700">☉</text>
            <circle cx="${p2.x}" cy="${p2.y}" r="11" fill="${a.col}"/><text x="${p2.x}" y="${p2.y + 4}" text-anchor="middle" fill="#090e1c" font-size="11" font-weight="700">♂</text>
            <text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="${a.col}" font-size="20" font-weight="700">${a.sym} ${a.deg}°</text>
          </svg>
          <div class="lv-detail-card">
            <div class="lv-pill-row" style="margin-bottom:10px;">
              ${aspects.map((it, i) => `<button class="lv-pill ${i === sel ? 'active' : ''}" data-ai="${i}">${it.sym} ${it.deg}°</button>`).join('')}
            </div>
            <h4 style="color:${a.col}">${a.name} · ${a.type}</h4>
            <p>${a.desc}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-ai]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-ai')); draw(); }; });
    }
    draw();
  }

  /* ========================================================================
     五、生命灵数、北欧卢恩、紫微斗数、风水理气可视化组件
     ======================================================================== */
  function renderNumOverlayDemo(el) {
    let mode = 'both';
    const A = new Set([1, 2, 3, 5, 6]);
    const B = new Set([1, 4, 5, 7, 8]);
    function draw() {
      const cells = [1, 4, 7, 2, 5, 8, 3, 6, 9];
      const activeSet = mode === 'a' ? A : mode === 'b' ? B : new Set([...A, ...B]);
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-toggle-bar">
            <button class="lv-seg ${mode === 'a' ? 'active gold' : ''}" data-nm="a">单看 A（3号创意型 · 缺4）</button>
            <button class="lv-seg ${mode === 'b' ? 'active gold' : ''}" data-nm="b">单看 B（4号落地型 · 缺3）</button>
            <button class="lv-seg ${mode === 'both' ? 'active gold' : ''}" data-nm="both">✨ 双人叠盘（完美互补！）</button>
          </div>
          <div class="lv-mini-9grid">
            ${cells.map(n => {
              const inA = A.has(n), inB = B.has(n);
              const show = activeSet.has(n);
              const cls = mode === 'both' && inA && inB ? 'both' : show ? 'lit' : 'dim';
              return `<div class="lv-9cell ${cls}"><strong>${n}</strong><small>${mode === 'both' ? (inA && inB ? '共鸣' : inA ? 'A补位' : inB ? 'B补位' : '空') : show ? '●' : '—'}</small></div>`;
            }).join('')}
          </div>
          <p class="muted" style="text-align:center;margin-top:8px;">
            ${mode === 'both' ? '🎉 叠盘瞬间补齐 1-2-3 艺术线 + 4-5-6 执行线 + 1-4-7 物质线，1+1 远大于 2！' : '切换「✨ 双人叠盘」，看看彼此的空缺数如何像齿轮一样严丝合缝补位！'}
          </p>
        </div>
      `;
      el.querySelectorAll('[data-nm]').forEach(b => { b.onclick = () => { mode = b.getAttribute('data-nm'); draw(); }; });
    }
    draw();
  }

  function renderRunesShapeCards(el) {
    const picks = [
      { g: 'ᚠ', n: 'Fehu 菲胡', shape: '像昂扬的牛角', mean: '流动财富与资源启动' },
      { g: 'ᛁ', n: 'Isa 伊萨', shape: '像笔直的冰柱', mean: '冷静按下暂停键' },
      { g: 'ᛉ', n: 'Algiz 阿尔吉兹', shape: '像张开的麋鹿角', mean: '直觉雷达与安全护盾' },
      { g: 'ᛊ', n: 'Sowilo 索维洛', shape: '像划破黑夜的闪电光', mean: '清晰胜利与满格信心' },
      { g: 'ᛞ', n: 'Dagaz 达加兹', shape: '像黑夜白昼交界的沙漏', mean: '破晓跃迁与豁然开朗' },
      { g: 'ᛃ', n: 'Jera 耶拉', shape: '像咬合运转的四季齿轮', mean: '耕耘后的自然丰收' }
    ];
    el.innerHTML = `
      <div class="lv-stage">
        <div class="lv-hint">👁️ 「看图秒认」象形记忆法：盯着符文形状 3 秒就能永远记住！</div>
        <div class="lv-rune-cards">
          ${picks.map(p => `
            <div class="lv-rune-tile">
              <div class="lv-rg">${p.g}</div>
              <strong>${p.n}</strong>
              <small class="lv-rshape">${p.shape}</small>
              <p>${p.mean}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderZiweiLayers(el) {
    const layers = [
      { icon: '🚗', title: '本命盘 = 你的出厂车型', desc: '越野车（杀破狼）爱翻山越岭，商务车（紫府）擅稳跑高速——车型无高低，重在开对路！' },
      { icon: '🛣️', title: '大限（每10年）= 当下行驶路段', desc: '这十年走盘山路还是顺风高速，决定了人生阶段的主战场与节奏重心。' },
      { icon: '🌦️', title: '流年（每年）= 当年实时天气', desc: '晴天油门踩深大胆冲，雨天记得开雾灯、稳住方向盘别盲目超车！' }
    ];
    el.innerHTML = `
      <div class="lv-stage">
        <div class="lv-layers-3">
          ${layers.map(l => `
            <div class="lv-layer-card">
              <div class="lv-lic">${l.icon}</div>
              <strong>${l.title}</strong>
              <p class="muted">${l.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderZiweiSihua(el) {
    const items = [
      { k: '化禄', icon: '🍀', col: '#34d399', desc: '顺遂机遇、缘分好感、丰盛进账的「顺风加速灯」。' },
      { k: '化权', icon: '👑', col: '#fbbf24', desc: '主导权、决断魄力与主动扛事的「掌控推进灯」。' },
      { k: '化科', icon: '🏅', col: '#38bdf8', desc: '专业口碑、清誉贵人与逢凶化吉的「荣誉光环灯」。' },
      { k: '化忌', icon: '🔥', col: '#fb7185', desc: '绝不是诅咒！是你最在乎、最执着、最终逼你磨出绝活的「重点深耕灯」！' }
    ];
    let sel = 3;
    function draw() {
      const cur = items[sel];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">💡 点亮四化开关，秒懂「禄权科忌」四个高频标签：</div>
          <div class="lv-hub-row">
            ${items.map((it, i) => `
              <button class="lv-hub-btn ${i === sel ? 'active' : ''}" style="--hc:${it.col}" data-sh="${i}">
                <span class="lv-hub-ic">${it.icon}</span>
                <strong>${it.k}</strong>
              </button>
            `).join('')}
          </div>
          <div class="lv-caption-box" style="border-left:3px solid ${cur.col}">
            <strong style="color:${cur.col}">${cur.icon} ${cur.k}</strong>
            <p>${cur.desc}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-sh]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-sh')); draw(); }; });
    }
    draw();
  }

  function renderFengshuiBeforeAfter(el) {
    let fixed = false;
    function draw() {
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-toggle-bar">
            <button class="lv-seg ${!fixed ? 'active rose' : ''}" data-fs="0">❌ 改造前（背门 + 镜对床 + 动线杂乱）</button>
            <button class="lv-seg ${fixed ? 'active gold' : ''}" data-fs="1">✅ 零成本调气后（靠实墙 + 明堂留白 + 光影分区）</button>
          </div>
          <div class="svg-stage">
            <svg viewBox="0 0 420 210" class="lv-room-svg">
              <rect x="10" y="10" width="400" height="190" rx="12" fill="#091122" stroke="${fixed ? '#4fd1c5' : '#fb7185'}" stroke-width="2"/>
              <!-- 南窗 -->
              <rect x="120" y="6" width="160" height="8" rx="3" fill="#38bdf8"/>
              <text x="200" y="28" text-anchor="middle" fill="#7dd3fc" font-size="11">☀️ 朝南采光窗</text>
              <!-- 房门 -->
              <rect x="330" y="196" width="52" height="8" rx="3" fill="#e3be74"/>
              <text x="356" y="190" text-anchor="middle" fill="#f5d896" font-size="11">🚪 房门</text>

              ${!fixed ? `
                <!-- 踩雷布局 -->
                <rect x="275" y="42" width="90" height="44" rx="6" fill="rgba(251,113,133,0.22)" stroke="#fb7185"/>
                <text x="320" y="68" text-anchor="middle" fill="#fda4af" font-size="11">💻 书桌背对房门</text>
                <rect x="30" y="42" width="110" height="65" rx="8" fill="rgba(251,113,133,0.2)" stroke="#fb7185"/>
                <text x="85" y="78" text-anchor="middle" fill="#fda4af" font-size="11">🛏️ 床头靠空窗</text>
                <rect x="42" y="160" width="76" height="18" rx="4" fill="rgba(251,146,60,0.28)" stroke="#fb923c"/>
                <text x="80" y="173" text-anchor="middle" fill="#fed7aa" font-size="10">🪞 镜子照床</text>
                <rect x="168" y="88" width="84" height="46" rx="8" fill="rgba(251,146,60,0.2)" stroke="#fb923c" stroke-dasharray="4 3"/>
                <text x="210" y="114" text-anchor="middle" fill="#fed7aa" font-size="10">📦 中宫堆杂物</text>
                <path d="M 356 184 L 320 92" stroke="#fb7185" stroke-width="2" stroke-dasharray="5 4"/>
              ` : `
                <!-- 优化后布局 -->
                <rect x="26" y="50" width="106" height="96" rx="8" fill="rgba(79,209,197,0.18)" stroke="#4fd1c5"/>
                <text x="79" y="102" text-anchor="middle" fill="#a7f3d0" font-size="11">🛏️ 床头稳靠实墙</text>
                <rect x="292" y="48" width="100" height="52" rx="8" fill="rgba(227,190,116,0.18)" stroke="#e3be74"/>
                <text x="342" y="72" text-anchor="middle" fill="#f5d896" font-size="11">💻 书桌靠实墙</text>
                <text x="342" y="88" text-anchor="middle" fill="#cbd5e1" font-size="9">侧迎窗光·眼观房门</text>
                <circle cx="176" cy="54" r="18" fill="rgba(52,211,153,0.2)" stroke="#34d399"/>
                <text x="176" y="58" text-anchor="middle" fill="#6ee7b7" font-size="11">🪴 绿植</text>
                <ellipse cx="215" cy="126" rx="52" ry="32" fill="rgba(79,209,197,0.08)" stroke="#4fd1c5" stroke-dasharray="4 4"/>
                <text x="215" y="130" text-anchor="middle" fill="#a7f3d0" font-size="11">✨ 中宫明堂留白</text>
                <path d="M 356 184 Q 260 155 215 126 T 176 74" fill="none" stroke="#4fd1c5" stroke-width="2.2" class="lv-dash-flow"/>
              `}
            </svg>
          </div>
          <p class="muted" style="text-align:center;">
            ${fixed ? '✨ 气流柔和回旋、视线安心无盲区——不花大钱，挪挪家具就立刻住出高专注高舒适感！' : '👆 点上方「零成本调气后」，亲眼看看气流与心理安全感如何瞬间蜕变！'}
          </p>
        </div>
      `;
      el.querySelectorAll('[data-fs]').forEach(b => { b.onclick = () => { fixed = b.getAttribute('data-fs') === '1'; draw(); }; });
    }
    draw();
  }

  function renderSimpleVisualSummary(el, badges, caption) {
    el.innerHTML = `
      <div class="lv-stage">
        <div class="lv-visual-pills">
          ${badges.map(b => `
            <div class="lv-vpill">
              <span class="lv-vic">${b.icon}</span>
              <div><strong>${b.title}</strong><small>${b.sub}</small></div>
            </div>
          `).join('')}
        </div>
        ${caption ? `<p class="muted" style="text-align:center;margin-top:10px;">${caption}</p>` : ''}
      </div>
    `;
  }

  /* ========================================================================
     将全部 24 节微课 × 3 页（72 页）全部映射到直观可视化互动组件！
     ======================================================================== */
  const REGISTRY = {
    // 五行八字
    'bazi-1:0': renderWuxingSeasons,
    'bazi-1:1': renderWuxingFlowDemo,
    'bazi-1:2': renderBaziAnatomy,
    'bazi-2:0': renderTianganCards,
    'bazi-2:1': renderDizhiClock,
    'bazi-2:2': renderClimateSlider,
    'bazi-3:0': renderTenGodsHub,
    'bazi-3:1': renderTenGodsPairs,
    'bazi-3:2': renderTenGodsCombo,

    // 塔罗牌（全部采用经典 1909 韦特真实画面！）
    'tarot-1:0': (el) => renderTarotSpotlight(el, [0, 1, 21]),
    'tarot-1:1': renderTarotFoolActs,
    'tarot-1:2': renderTarotSuitsFormula,
    'tarot-2:0': renderTarotRevFlipper,
    'tarot-2:1': (el) => renderTarotSpotlight(el, [13, 15, 18]),
    'tarot-2:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '⏳', title: '明确时间窗', sub: '如「未来 3 个月」' },
      { icon: '🎯', title: '聚焦可控行动', sub: '「我该怎么调整？」' },
      { icon: '🧭', title: '开放式探索', sub: '对比机遇与盲区' }
    ], '好问题像激光聚焦镜：问得越清醒，韦特画面反馈就越一针见血！'),
    'tarot-3:0': (el) => renderTarotSpotlight(el, [17, 14, 19]),
    'tarot-3:1': renderTarotStorySpread,
    'tarot-3:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '1️⃣', title: '扫元素与正逆', sub: '看火土风水是否失衡' },
      { icon: '2️⃣', title: '对准牌位翻译', sub: '套入过去/当下/建议' },
      { icon: '3️⃣', title: '串起因果故事', sub: '用「因为…所以…」连线' },
      { icon: '4️⃣', title: '落回明日行动', sub: '写下 1 条立即可做动作' }
    ], '马上通关随堂测验，去「引导式韦特塔罗工坊」亲手翻牌实操！'),

    // 易经八卦
    'iching-1:0': renderBaguaBinaryWidget,
    'iching-1:1': renderBaguaBinaryWidget,
    'iching-1:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '☯', title: '先天八卦 · 宇宙对立', sub: '乾南坤北 · 离东坎西 · 哲学对称' },
      { icon: '🧭', title: '后天八卦 · 四季方位', sub: '离南火 · 坎北水 · 震东木 · 兑西金' }
    ], '记住一句话：聊对称哲学看先天，看风水与现实方位全用后天八卦！'),
    'iching-2:0': renderHexPhysicsDemo,
    'iching-2:1': renderHexPhysicsDemo,
    'iching-2:2': renderDragonStairs,
    'iching-3:0': renderMiniCoinToss,
    'iching-3:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '📍', title: '本卦（起点现状）', sub: '此刻的局势底座与核心课题' },
      { icon: '⚡', title: '动爻（关键转折）', sub: '6/9 物极必反，最需你出手的抓手' },
      { icon: '🔭', title: '变卦（演化趋势）', sub: '顺着惯性发展将走向的新格局' }
    ], '本卦 → 动爻 → 变卦，就是一部动态局势推演微电影！'),
    'iching-3:2': renderMiniCoinToss,

    // 西洋占星
    'astro-1:0': renderAstroBig3Rings,
    'astro-1:1': renderAstro4x3Matrix,
    'astro-1:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '♍', title: '处女高阶', sub: '极致专业工匠 · 漏洞终结者' },
      { icon: '♏', title: '天蝎高阶', sub: '穿透表象洞察 · 绝境重生担当' },
      { icon: '♊', title: '双子高阶', sub: '跨界信息桥梁 · 妙语沟通大师' }
    ], '没有好坏星座，只有低阶焦虑与高阶绽放之分！'),
    'astro-2:0': (el) => renderSimpleVisualSummary(el, [
      { icon: '🎭', title: '行星 = 演员 (What)', sub: '金星演爱情 · 火星演行动' },
      { icon: '👘', title: '星座 = 戏服 (How)', sub: '白羊直冲 · 天蝎深沉' },
      { icon: '🏟️', title: '宫位 = 舞台 (Where)', sub: '2宫财富 · 10宫事业' }
    ], '三块积木一拼，任何人都能读懂星盘核心句子！'),
    'astro-2:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '🌙', title: '1~6 宫 · 下半球向内', sub: '自我→赚钱→学习→家庭→创意→日常工作' },
      { icon: '☀️', title: '7~12 宫 · 上半球向外', sub: '伴侣→深层资源→远行→事业巅峰→社群→潜意识' }
    ], '星盘 12 宫与紫微 12 宫几乎一一对应，空宫不代表缺失！'),
    'astro-2:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '♃', title: '木星 · 顺风放大器', sub: '落入宫位天生机遇多、视野开阔' },
      { icon: '♄', title: '土星 · 严师压舱石', sub: '先难后易，打磨成熟后成为最硬护城河' }
    ], '一松一紧，木星给你机会，土星帮你守住江山！'),
    'astro-3:0': renderAstroAspectsWidget,
    'astro-3:1': renderAstroAspectsWidget,
    'astro-3:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '1️⃣', title: '扫火土风水比例', sub: '抓出强势燃料与盲区' },
      { icon: '2️⃣', title: '看日月升铁三角', sub: '立住核心立体人格' },
      { icon: '3️⃣', title: '找群星聚光宫位', sub: '3 星齐聚即人生主战场' },
      { icon: '4️⃣', title: '读红蓝关键相位', sub: '识别天赋与行动张力' }
    ], '按这 4 步读任何星盘，条理清晰不迷路！'),

    // 生命灵数
    'num-1:0': (el) => renderSimpleVisualSummary(el, [
      { icon: '📅', title: '拆阳历生日', sub: '1+9+9+6+0+8+1+4' },
      { icon: '✨', title: '得天赋数', sub: '38（天赋含 3 与 8）' },
      { icon: '🎯', title: '化简主命数', sub: '3+8 = 11/2（大师数）' }
    ], '只需小学加法，10 秒就能手算出任何人的核心数字密码！'),
    'num-1:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '⚡', title: '11/2 灵感灯塔', sub: '双倍 1 号直觉 + 2 号共情' },
      { icon: '🏛️', title: '22/4 蓝图建筑师', sub: '宏大远见 + 4 号扎实落地' },
      { icon: '💖', title: '33/6 无私导师', sub: '双倍 3 号表达 + 6 号疗愈' }
    ], '大师数就像大排量引擎，发挥好了能量翻倍，累了回到基础数休整！'),
    'num-1:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '🚀', title: '1创 · 2合 · 3表达', sub: '起步破冰、细腻配合、创意传播' },
      { icon: '🧱', title: '4稳 · 5变 · 6顾家', sub: '建制秩序、破界探索、温暖关怀' },
      { icon: '🔭', title: '7研 · 8商 · 9天下', sub: '深度思辨、显化格局、博爱愿景' }
    ], '记住 1 到 9 的生命演化弧线，永不遗忘！'),
    'num-2:0': renderNumOverlayDemo,
    'num-2:1': renderNumOverlayDemo,
    'num-2:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '🌱', title: '1-3 年 · 播种曝光', sub: '开新局、找合作、大声表达' },
      { icon: '🛠️', title: '4-6 年 · 筑基破界', sub: '打基础、拥抱转型、稳关系' },
      { icon: '🌾', title: '7-9 年 · 丰收清田', sub: '进修复盘、商业兑现、断舍离' }
    ], '顺着九年波浪节奏冲浪，努力事半功倍！'),
    'num-3:0': renderNumOverlayDemo,
    'num-3:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '🎯', title: '跟 1 / 8 号聊', sub: '先抛结论与价值，干脆尊重主权' },
      { icon: '🤝', title: '跟 2 / 6 号聊', sub: '先共情认可付出，再商量方案' },
      { icon: '📊', title: '跟 4 / 7 号聊', sub: '给足逻辑数据与冷静思考时间' }
    ], '听懂不同数字的母语，职场和感情沟通立刻丝滑十倍！'),
    'num-3:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '1️⃣', title: '1 号 ↔ 魔术师', sub: '创造起点与资源显化' },
      { icon: '4️⃣', title: '4 号 ↔ 皇帝', sub: '秩序框架与边界担当' },
      { icon: '9️⃣', title: '9 号 ↔ 隐士', sub: '沉淀智慧与大格局明灯' }
    ], '西方神秘学的数字哲学处处相通！'),

    // 北欧卢恩
    'runes-1:0': renderRunesShapeCards,
    'runes-1:1': (el) => renderSimpleVisualSummary(el, [
      { icon: 'ᚠ', title: '第一家族 · 弗雷', sub: '物质资源、体力、表达与合作起步' },
      { icon: 'ᚺ', title: '第二家族 · 海姆达尔', sub: '风雪淬炼、聚焦暂停、守护与丰收' },
      { icon: 'ᛏ', title: '第三家族 · 提尔', sub: '勇气方向、搭档共鸣、破晓与传承' }
    ], '3 个家族 × 8 枚符文 = 24 枚古弗萨克，走完一场英雄蜕变之旅！'),
    'runes-1:2': renderRunesShapeCards,
    'runes-2:0': (el) => renderSimpleVisualSummary(el, [
      { icon: 'ᚺ', title: '冰雹 Hagalaz', sub: '计划外洗牌，顺势清掉旧包袱' },
      { icon: 'ᚾ', title: '匮乏 Nauthiz', sub: '钻木取火，用限制倒逼极度聚焦' },
      { icon: 'ᛁ', title: '寒冰 Isa', sub: '亮起黄灯，此刻不乱动就是最优解' }
    ], '北欧智慧最迷人之处：教你什么时候果断按暂停键！'),
    'runes-2:1': (el) => renderSimpleVisualSummary(el, [
      { icon: 'ᚱ', title: '律动 Raidho', sub: '回到正轨，按节奏稳步推进' },
      { icon: 'ᛃ', title: '年轮 Jera', sub: '前期扎实耕耘迎来如期丰收' },
      { icon: 'ᛏ', title: '战矛 Tiwaz', sub: '北极星已明，拿出担当果断攻坚' }
    ], '绿灯亮起三剑客：顺势、收成、决断！'),
    'runes-2:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '1️⃣', title: '乌尔德 Urd（根源）', sub: '过去已种下的条件与习惯' },
      { icon: '2️⃣', title: '薇儿丹蒂（当下）', sub: '眼前正在发生的真实课题' },
      { icon: '3️⃣', title: '诗蔻蒂（去向）', sub: '顺着行动将展开的未来建议' }
    ], '诺恩三女神阵与塔罗圣三角殊途同归！'),
    'runes-3:0': renderRunesShapeCards,
    'runes-3:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '🧊', title: 'ᛁ 寒冰 ↔ ䷳ 艮为山', sub: '知止静心 · 稳守定力' },
      { icon: '⛈️', title: 'ᚺ 冰雹 ↔ ䷰ 泽火革', sub: '打破旧壳 · 推陈出新' },
      { icon: '🌅', title: 'ᛞ 破晓 ↔ ䷗ 地雷复', sub: '黑夜尽头 · 一阳来复' }
    ], '万里之外的古中国与古北欧，写出了同一套自然智慧！'),
    'runes-3:2': renderRunesShapeCards,

    // 紫微斗数
    'ziwei-1:0': (el) => renderSimpleVisualSummary(el, [
      { icon: '👑', title: '命宫（总司令）', sub: '核心性格与人生底牌' },
      { icon: '💰', title: '财帛 & 官禄', sub: '赚钱手法与职业赛道' },
      { icon: '💞', title: '夫妻 & 福德', sub: '亲密模式与精神幸福感' },
      { icon: '✈️', title: '迁移宫（对宫）', sub: '出门印象与外部大舞台' }
    ], '先把 12 宫当成人生 12 个房间，核心 6 强宫一秒记牢！'),
    'ziwei-1:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '⭐', title: '本宫（主角）', sub: '例如：命宫' },
      { icon: '🪞', title: '对宫（正对面）', sub: '迁移宫 · 内外镜像' },
      { icon: '🔺', title: '左右三合宫', sub: '财帛宫 + 官禄宫组成铁三角！' }
    ], '学完马上进「紫微三方四正透视盘」点一点，金色连线瞬间让你恍然大悟！'),
    'ziwei-1:2': (el) => renderSimpleVisualSummary(el, [
      { icon: '⚔️', title: '开创战队', sub: '七杀·破军·廉贞·贪狼（敢闯爱变）' },
      { icon: '👑', title: '领导战队', sub: '紫微·天府·武曲·天相（稳重统筹）' },
      { icon: '💡', title: '支援战队', sub: '太阳·巨门·天机（智囊表达）' },
      { icon: '🌿', title: '合作战队', sub: '太阴·天梁·天同（细腻疗愈）' }
    ], '14 颗主星归入 4 支战队，一分钟全记住！'),
    'ziwei-2:0': (el) => renderSimpleVisualSummary(el, [
      { icon: '🗡️', title: '七杀 · 孤勇先锋', sub: '果断独立，专啃硬骨头' },
      { icon: '💥', title: '破军 · 颠覆创新', sub: '推翻旧体验，擅长 0→1 开荒' },
      { icon: '🦊', title: '贪狼 · 跨界玩家', sub: '社交魅力强，多才多艺' }
    ], '杀破狼不是凶星，是变化时代的天选破局组合！'),
    'ziwei-2:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '🧠', title: '天机 · 军师策划', sub: '点子多、洞察极快' },
      { icon: '🌙', title: '太阴 · 美学管家', sub: '细腻审美、细水长流攒资产' },
      { icon: '☁️', title: '天同 · 治愈福星', sub: '温和懂生活、好人缘' },
      { icon: '🛡️', title: '天梁 · 侠客顾问', sub: '讲原则、擅化解危机' }
    ], '机月同梁：大平台专业深耕、咨询策划与长期稳健长跑的黄金搭档！'),
    'ziwei-2:2': renderZiweiSihua,
    'ziwei-3:0': renderZiweiLayers,
    'ziwei-3:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '💰', title: '财帛宫（外显进账）', sub: '怎么赚钱、现金流节奏' },
      { icon: '⇄', title: '互为对宫联动', sub: '一阴一阳，彼此牵动！' },
      { icon: '🪷', title: '福德宫（内在体验）', sub: '赚得累不累、心里开不开心' }
    ], '高手看盘必看福德宫：赚钱与享福平衡，人生才真正富足！'),
    'ziwei-3:2': renderZiweiLayers,

    // 风水理气
    'fengshui-1:0': renderFengshuiBeforeAfter,
    'fengshui-1:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '⛰️', title: '后玄武（有靠山）', sub: '椅背/床头靠实墙，大脑零警觉消耗' },
      { icon: '☀️', title: '前朱雀（明堂宽）', sub: '视野开阔留白，思绪顺畅不压抑' },
      { icon: '🐉', title: '青龙白虎（左右护）', sub: '左略高放灯书，右留空顺手活动' }
    ], '传统四象格局，其实就是最懂大脑安全感的现代空间心理学！'),
    'fengshui-1:2': renderFengshuiBeforeAfter,
    'fengshui-2:0': (el) => renderSimpleVisualSummary(el, [
      { icon: '🧭', title: '上南下北罗盘观', sub: '正南离火采光 · 正北坎水沉静' },
      { icon: '🌱', title: '东/东南属木', sub: '朝阳活力与绿植文昌成长区' },
      { icon: '✨', title: '中央中宫太极', sub: '全屋交通枢纽，留白即聚气！' }
    ], '学完立刻去「风水九宫模拟器」拖动家具亲自做空间体检！'),
    'fengshui-2:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '🌿', title: '木 · 原木绿植', sub: '生机舒展' },
      { icon: '🕯️', title: '火 · 暖光香薰', sub: '20% 柔调增温' },
      { icon: '🏺', title: '土 · 陶瓷大地毯', sub: '沉稳归属感' },
      { icon: '✨', title: '金 · 极简金属灯', sub: '利落清晰秩序' },
      { icon: '💧', title: '水 · 玻璃深蓝角', sub: '沉静思考流畅' }
    ], '不用奇奇怪怪的摆件，用现代软装 20% 轻柔点缀才最高级！'),
    'fengshui-2:2': renderFengshuiBeforeAfter,
    'fengshui-3:0': renderFengshuiBeforeAfter,
    'fengshui-3:1': (el) => renderSimpleVisualSummary(el, [
      { icon: '💡', title: '暖白层次光', sub: '3000K-3500K 消除阴暗角' },
      { icon: '🌬️', title: '每日换气 15 分钟', sub: '换走滞闷，大脑立刻清醒' },
      { icon: '🪴', title: '圆润阔叶常绿', sub: '枯叶及时修剪保持生气' }
    ], '五感舒服的空间，好状态自然天天在线！'),
    'fengshui-3:2': renderFengshuiBeforeAfter
  };

  window.XuanXue.LessonVisuals = { mountVisual };
})();
