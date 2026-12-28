/* ==========================================================================
   星易秘境 · 东方四大可视化原理沙盒 (sandboxes/eastern.js)
   1. 五行生克与日主速查台 (wuxing)
   2. 易经八卦叠加 64 卦推演台 (bagua)
   3. 紫微斗数三方四正透视盘 (ziwei)
   4. 风水后天八卦九宫模拟器 (fengshui)
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.Sandboxes = window.XuanXue.Sandboxes || {};

  const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const STEM_ELEMENT = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
  const BRANCH_ELEMENT = ['water', 'earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water'];
  const STEM_DESC = [
    '甲木（阳木·参天大树）：直率挺拔、具开创担当、重成长空间',
    '乙木（阴木·花草藤蔓）：柔韧机敏、善于借势协调、生命力顽强',
    '丙火（阳火·正午太阳）：热情坦荡、自带感染力、光明磊落',
    '丁火（阴火·温暖烛光）：心思细腻、极具审美洞察、外柔内韧',
    '戊土（阳土·巍峨高山）：稳重守信、格局厚实、抗压可靠',
    '己土（阴土·田园沃土）：包容务实、擅长策划培育与细节整合',
    '庚金（阳金·斧钺利剑）：果敢重义、讲规则效率、敢破难局',
    '辛金（阴金·精致珠玉）：审美挑剔、气质细腻、重视体面质感',
    '壬水（阳水·奔腾江海）：思维开阔、自由机智、适应力极强',
    '癸水（阴水·春雨清露）：温柔敏锐、共情力强、润物细无声'
  ];

  // 计算任意天干相对日主的精确「十神」名称
  function getTenGodName(dayStemIdx, targetStemIdx) {
    const elOrder = ['wood', 'fire', 'earth', 'metal', 'water'];
    const dEl = elOrder.indexOf(STEM_ELEMENT[dayStemIdx]);
    const tEl = elOrder.indexOf(STEM_ELEMENT[targetStemIdx]);
    const samePol = (dayStemIdx % 2) === (targetStemIdx % 2);
    const diff = (tEl - dEl + 5) % 5;
    if (diff === 0) return samePol ? '比肩' : '劫财';
    if (diff === 1) return samePol ? '食神' : '伤官';
    if (diff === 2) return samePol ? '偏财' : '正财';
    if (diff === 3) return samePol ? '七杀' : '正官';
    return samePol ? '偏印' : '正印';
  }

  // 精确计算公历日期的日干支（基准：2000-01-01 为 戊午日 = 甲子起第54位）
  function computeGanzhi(dateStr, hourVal) {
    const parts = (dateStr || '1996-08-14').split('-').map(Number);
    const y = parts[0] || 1996;
    const m = parts[1] || 8;
    const d = parts[2] || 14;

    const baseUtc = Date.UTC(2000, 0, 1);
    const curUtc = Date.UTC(y, m - 1, d);
    const diffDays = Math.round((curUtc - baseUtc) / 86400000);
    const dayIdx = ((54 + diffDays) % 60 + 60) % 60;
    const dayStem = dayIdx % 10;
    const dayBranch = dayIdx % 12;

    // 简明公历年干支（立春约2月4日，1月按前一年计）
    const adjYear = (m === 1 || (m === 2 && d < 4)) ? y - 1 : y;
    const yearStem = ((adjYear - 4) % 10 + 10) % 10;
    const yearBranch = ((adjYear - 4) % 12 + 12) % 12;

    // 简明月支（立春起寅月）
    const monthBranchMap = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0]; // 1月丑, 2月寅...
    const mBranch = monthBranchMap[(m - 1) % 12];
    const tigerStem = ((yearStem % 5) * 2 + 2) % 10; // 五虎遁正月寅干
    const mOffset = (mBranch - 2 + 12) % 12;
    const mStem = (tigerStem + mOffset) % 10;

    // 时柱（五鼠遁日上起时）
    const h = Number(hourVal);
    const hBranch = Math.floor(((h + 1) % 24) / 2);
    const ratStem = ((dayStem % 5) * 2) % 10;
    const hStem = (ratStem + hBranch) % 10;

    const counts = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    [yearStem, mStem, dayStem, hStem].forEach(s => { counts[STEM_ELEMENT[s]]++; });
    [yearBranch, mBranch, dayBranch, hBranch].forEach(b => { counts[BRANCH_ELEMENT[b]]++; });

    return {
      pillars: [
        { name: '年柱', sub: '家族底色', tenGod: getTenGodName(dayStem, yearStem), stem: STEMS[yearStem], branch: BRANCHES[yearBranch], sEl: STEM_ELEMENT[yearStem], bEl: BRANCH_ELEMENT[yearBranch] },
        { name: '月柱', sub: '气候环境', tenGod: getTenGodName(dayStem, mStem), stem: STEMS[mStem], branch: BRANCHES[mBranch], sEl: STEM_ELEMENT[mStem], bEl: BRANCH_ELEMENT[mBranch] },
        { name: '日柱', sub: '日主(你自己)', tenGod: '日主(元男/女)', stem: STEMS[dayStem], branch: BRANCHES[dayBranch], sEl: STEM_ELEMENT[dayStem], bEl: BRANCH_ELEMENT[dayBranch], isSelf: true },
        { name: '时柱', sub: '潜能与晚景', tenGod: getTenGodName(dayStem, hStem), stem: STEMS[hStem], branch: BRANCHES[hBranch], sEl: STEM_ELEMENT[hStem], bEl: BRANCH_ELEMENT[hBranch] }
      ],
      dayMasterStem: dayStem,
      dayMasterElement: STEM_ELEMENT[dayStem],
      dayMasterDesc: STEM_DESC[dayStem],
      counts
    };
  }

  /* ------------------------------------------------------------------------
     1. 五行生克与日主速查台 (wuxing)
     ------------------------------------------------------------------------ */
  function renderWuxing(container) {
    const DATA = window.XuanXue.DATA;
    const WUXING = DATA.WUXING;
    const RELS = DATA.TEN_GODS_RELATIONS;

    let selectedId = 'wood';
    let birthDate = '1996-08-14';
    let birthHour = 10;

    // 五边形顶点坐标（上=火，右下=土，左下=金，左上=水? 标准顺时针：木(左)->火(上)->土(右)->金(右下)->水(左下)）
    const coords = {
      fire:  { x: 180, y: 46 },
      earth: { x: 308, y: 138 },
      metal: { x: 258, y: 288 },
      water: { x: 102, y: 288 },
      wood:  { x: 52,  y: 138 }
    };
    const genPairs = [['wood', 'fire'], ['fire', 'earth'], ['earth', 'metal'], ['metal', 'water'], ['water', 'wood']];
    const ctrlPairs = [['wood', 'earth'], ['earth', 'water'], ['water', 'fire'], ['fire', 'metal'], ['metal', 'wood']];

    function getRelType(selfId, targetId) {
      if (selfId === targetId) return 'same';
      const self = WUXING.find(w => w.id === selfId);
      const target = WUXING.find(w => w.id === targetId);
      if (self.generates === targetId) return 'output';
      if (self.controls === targetId) return 'wealth';
      if (target.generates === selfId) return 'resource';
      if (target.controls === selfId) return 'power';
      return 'same';
    }

    function draw() {
      const selfEl = WUXING.find(w => w.id === selectedId);
      const gz = computeGanzhi(birthDate, birthHour);
      const elMap = {};
      WUXING.forEach(w => { elMap[w.id] = w; });

      const relTagShort = {
        same: '比劫 · 同我',
        output: '食伤 · 我生',
        wealth: '财星 · 我克',
        power: '官杀 · 克我',
        resource: '印星 · 生我'
      };

      const svgLinesGen = genPairs.map(([a, b]) => {
        const p1 = coords[a], p2 = coords[b];
        const active = a === selectedId || b === selectedId;
        return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" class="wx-line-gen ${active ? 'active' : ''}" marker-end="url(#arrowGold)"/>`;
      }).join('');

      const svgLinesCtrl = ctrlPairs.map(([a, b]) => {
        const p1 = coords[a], p2 = coords[b];
        const active = a === selectedId || b === selectedId;
        return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" class="wx-line-ctrl ${active ? 'active' : ''}"/>`;
      }).join('');

      const svgNodes = WUXING.map(w => {
        const c = coords[w.id];
        const rel = getRelType(selectedId, w.id);
        const isSelf = w.id === selectedId;
        return `
          <g class="wx-node ${isSelf ? 'is-self' : ''}" data-wx="${w.id}" transform="translate(${c.x},${c.y})">
            <circle r="${isSelf ? 34 : 28}" fill="#0e172a" stroke="${w.color}" stroke-width="${isSelf ? 3.5 : 2}"/>
            ${isSelf ? `<circle r="41" fill="none" stroke="${w.color}" stroke-opacity="0.4" stroke-dasharray="4 4"/>` : ''}
            <text y="6" text-anchor="middle" fill="${w.color}" font-size="22" font-weight="700">${w.name}</text>
            <text y="${isSelf ? 53 : 45}" text-anchor="middle" fill="#e2e8f0" font-size="11">${relTagShort[rel]}</text>
          </g>
        `;
      }).join('');

      container.innerHTML = `
        <div class="sandbox-grid two-col">
          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>☯ 五行生克与十神动态图</h3>
                <p class="muted">点击任意五行设为「我的日主」，外圈金线为相生，内星虚线为相克。</p>
              </div>
              <span class="tag tag-east">当前日主：${selfEl.name}</span>
            </div>

            <div class="svg-stage">
              <svg viewBox="0 0 360 355" class="wx-svg" role="img" aria-label="五行生克关系交互图">
                <defs>
                  <marker id="arrowGold" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#e3be74" opacity="0.8"/>
                  </marker>
                </defs>
                ${svgLinesCtrl}
                ${svgLinesGen}
                ${svgNodes}
              </svg>
            </div>

            <div class="wx-legend">
              <span><i class="swatch-gen"></i> 外环顺时针：相生（滋养传递）</span>
              <span><i class="swatch-ctrl"></i> 内五角星：相克（制约塑形）</span>
            </div>

            <div class="wx-self-card" style="border-color:${selfEl.color}55">
              <div class="wx-self-title" style="color:${selfEl.color}">
                ${selfEl.name}元素底色 · ${selfEl.season}季 · ${selfEl.dir}方 · ${selfEl.nature}
              </div>
              <p>${selfEl.person}</p>
              <div class="chip-row">
                ${selfEl.stems.map(s => `<span class="mini-chip">${s}</span>`).join('')}
                <span class="mini-chip">对应地支：${selfEl.branches.join(' / ')}</span>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>以「${selfEl.name}」为我：五大十神关系一览</h3>
                <p class="muted">看懂这 5 组生克翻译，你就掌握了八字看盘的核心语法！</p>
              </div>
            </div>

            <div class="ten-gods-list">
              ${['resource', 'same', 'output', 'wealth', 'power'].map(relKey => {
                const target = WUXING.find(w => getRelType(selectedId, w.id) === relKey);
                const info = RELS[relKey];
                return `
                  <div class="tg-item" data-wx-jump="${target.id}">
                    <div class="tg-badge" style="color:${target.color};border-color:${target.color}55">${target.name}</div>
                    <div class="tg-body">
                      <div class="tg-head">
                        <strong>${info.name}</strong>
                        <span class="muted">${info.metaphor}</span>
                      </div>
                      <div class="tg-desc">✦ 正向：${info.positive}</div>
                      <div class="tg-watch">⚑ 过旺提醒：${info.watch}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="panel" style="margin-top:20px;">
          <div class="panel-head">
            <div>
              <h3>🧮 简易公历四柱与日主速查器（教学演练版）</h3>
              <p class="muted">输入公历出生日期与大致时辰，自动算出你的「日主」并查看四柱五行分布（注：节气交替日以标准历法近似，适合新手认识四柱结构）。</p>
            </div>
          </div>
          <div class="form-inline">
            <label>公历生日 <input type="date" id="bzDate" value="${birthDate}" min="1920-01-01" max="2035-12-31"/></label>
            <label>出生小时（0-23）
              <select id="bzHour">
                ${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h === birthHour ? 'selected' : ''}>${String(h).padStart(2, '0')}:00（${BRANCHES[Math.floor(((h + 1) % 24) / 2)]}时）</option>`).join('')}
              </select>
            </label>
            <button class="btn btn-gold btn-sm" id="btnSyncDayMaster">把我的日主「${elMap[gz.dayMasterElement].name}」投射到上方关系图 ↑</button>
          </div>

          <div class="bazi-pillars">
            ${gz.pillars.map(p => `
              <div class="pillar-card ${p.isSelf ? 'is-self' : ''}">
                <div class="pillar-name">${p.name}</div>
                <div class="pillar-sub">${p.sub}</div>
                <div class="mini-chip" style="margin-bottom:6px;font-size:0.74rem;color:#f5d896;">${p.tenGod}</div>
                <div class="pillar-char" style="color:${elMap[p.sEl].color}">${p.stem}</div>
                <div class="pillar-char" style="color:${elMap[p.bEl].color}">${p.branch}</div>
                <div class="pillar-els">${elMap[p.sEl].name} / ${elMap[p.bEl].name}</div>
              </div>
            `).join('')}
          </div>

          <div class="bazi-summary-box">
            <div><strong>你的日主原型：</strong>${gz.dayMasterDesc}</div>
            <div class="wx-bars">
              ${WUXING.map(w => {
                const cnt = gz.counts[w.id];
                const pct = Math.round((cnt / 8) * 100);
                return `
                  <div class="wx-bar-row">
                    <span style="color:${w.color};width:36px;font-weight:600">${w.name}</span>
                    <div class="wx-bar-track"><div class="wx-bar-fill" style="width:${Math.max(4, pct)}%;background:${w.color}"></div></div>
                    <span class="muted" style="width:46px;text-align:right">${cnt} 个</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-wx]').forEach(g => {
        g.onclick = () => { selectedId = g.getAttribute('data-wx'); draw(); };
      });
      container.querySelectorAll('[data-wx-jump]').forEach(el => {
        el.onclick = () => { selectedId = el.getAttribute('data-wx-jump'); draw(); };
      });
      const dateInput = container.querySelector('#bzDate');
      const hourSel = container.querySelector('#bzHour');
      if (dateInput) dateInput.onchange = () => { birthDate = dateInput.value || '1996-08-14'; draw(); };
      if (hourSel) hourSel.onchange = () => { birthHour = Number(hourSel.value); draw(); };
      const syncBtn = container.querySelector('#btnSyncDayMaster');
      if (syncBtn) syncBtn.onclick = () => { selectedId = gz.dayMasterElement; draw(); };
    }

    draw();
  }

  /* ------------------------------------------------------------------------
     2. 易经八卦叠加 64 卦推演台 (bagua)
     ------------------------------------------------------------------------ */
  function renderBagua(container) {
    const DATA = window.XuanXue.DATA;
    const TRIGRAMS = DATA.TRIGRAMS;
    const TRIGRAM_MAP = DATA.TRIGRAM_MAP;
    const HEX_BY_CODE = DATA.HEXAGRAM_BY_CODE;
    const HEXAGRAMS = DATA.HEXAGRAMS;

    // 6位数组 [初爻, 二爻, 三爻, 四爻, 五爻, 上爻]，默认：地天泰 (下乾111 + 上坤000)
    let lines = [1, 1, 1, 0, 0, 0];
    let searchQuery = '';

    function getCurrentHex() {
      const code = lines.join('');
      return HEX_BY_CODE[code] || HEXAGRAMS[0];
    }

    function draw() {
      const hex = getCurrentHex();
      const lowerKey = lines.slice(0, 3).join('');
      const upperKey = lines.slice(3, 6).join('');
      const lowerT = TRIGRAM_MAP[lowerKey];
      const upperT = TRIGRAM_MAP[upperKey];

      // 互卦（2-3-4为下卦，3-4-5为上卦）
      const huCode = [lines[1], lines[2], lines[3], lines[2], lines[3], lines[4]].join('');
      const cuoCode = lines.map(v => 1 - v).join('');
      const zongCode = lines.slice().reverse().join('');
      const huHex = HEX_BY_CODE[huCode];
      const cuoHex = HEX_BY_CODE[cuoCode];
      const zongHex = HEX_BY_CODE[zongCode];

      const yaoNames = ['初爻（起点）', '二爻（内显）', '三爻（转折）', '四爻（外探）', '五爻（核心）', '上爻（极点）'];

      const filteredHex = searchQuery.trim()
        ? HEXAGRAMS.filter(h => h.fullName.includes(searchQuery.trim()) || h.stage.includes(searchQuery.trim()) || h.summary.includes(searchQuery.trim()))
        : HEXAGRAMS;

      container.innerHTML = `
        <div class="sandbox-grid two-col">
          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>☰ 八卦叠加 · 64 卦实时推演器</h3>
                <p class="muted">点选上/下经卦，或直接点击任意一爻切换阴(--) / 阳(—)！</p>
              </div>
              <button class="btn btn-sm btn-ghost" id="btnRandHex">🎲 随机一卦</button>
            </div>

            <div class="trigram-picker-block">
              <div class="picker-label">上卦（外卦 · 外部环境/趋势）：<strong>${upperT.symbol} ${upperT.name}（${upperT.nature}）</strong></div>
              <div class="trigram-grid">
                ${TRIGRAMS.map(t => `
                  <button class="tri-btn ${t.key === upperKey ? 'active' : ''}" data-upper="${t.key}">
                    <span class="tri-sym">${t.symbol}</span>
                    <span>${t.name}·${t.nature}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="hex-visual-stage">
              ${[5, 4, 3, 2, 1, 0].map(idx => {
                const isYang = lines[idx] === 1;
                return `
                  <button class="yao-row ${idx === 3 ? 'split-gap' : ''}" data-flip="${idx}" title="点击切换阴阳爻">
                    <span class="yao-label">${yaoNames[idx]}</span>
                    <span class="yao-bar ${isYang ? 'yang' : 'yin'}">
                      ${isYang ? '<i></i>' : '<i></i><i></i>'}
                    </span>
                    <span class="yao-type">${isYang ? '阳 —' : '阴 - -'}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="trigram-picker-block">
              <div class="picker-label">下卦（内卦 · 我方状态/根基）：<strong>${lowerT.symbol} ${lowerT.name}（${lowerT.nature}）</strong></div>
              <div class="trigram-grid">
                ${TRIGRAMS.map(t => `
                  <button class="tri-btn ${t.key === lowerKey ? 'active' : ''}" data-lower="${t.key}">
                    <span class="tri-sym">${t.symbol}</span>
                    <span>${t.name}·${t.nature}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="hex-result-head">
              <div class="hex-big-glyph">${hex.symbol}</div>
              <div>
                <div class="muted">周易第 ${hex.num} 卦 · <span class="tag tag-gold">${hex.stage}</span></div>
                <h2 class="hex-title">${hex.fullName}（${hex.name}卦）</h2>
              </div>
            </div>

            <div class="hex-formula-box">
              <div class="hf-part">
                <span class="muted">外境（上${upperT.name}）</span>
                <strong>${upperT.nature} · ${upperT.trait}</strong>
              </div>
              <div class="hf-plus">+</div>
              <div class="hf-part">
                <span class="muted">内情（下${lowerT.name}）</span>
                <strong>${lowerT.nature} · ${lowerT.trait}</strong>
              </div>
            </div>

            <div class="callout callout-gold">
              <div class="callout-title">📖 画面象意（大白话）</div>
              <p>${hex.summary}</p>
            </div>

            <div class="callout callout-jade">
              <div class="callout-title">🧭 新手行动心法</div>
              <p>${hex.advice}</p>
            </div>

            <div class="hex-transforms">
              <div class="muted" style="margin-bottom:8px;">一键视角变换（高阶看卦三板斧）：</div>
              <div class="transform-row">
                <button class="transform-card" data-jump-code="${huCode}">
                  <small>互卦（暗藏过程）</small>
                  <strong>${huHex.symbol} ${huHex.fullName}</strong>
                </button>
                <button class="transform-card" data-jump-code="${cuoCode}">
                  <small>错卦（完全对立面）</small>
                  <strong>${cuoHex.symbol} ${cuoHex.fullName}</strong>
                </button>
                <button class="transform-card" data-jump-code="${zongCode}">
                  <small>综卦（换位站在对面）</small>
                  <strong>${zongHex.symbol} ${zongHex.fullName}</strong>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="panel" style="margin-top:20px;">
          <div class="panel-head">
            <div>
              <h3>📜 六十四卦速查星图（点击直达）</h3>
              <p class="muted">支持按卦名或关键词检索，如「谦」「泰」「等待」「止损」。</p>
            </div>
            <input type="search" id="hexSearch" class="search-input" placeholder="搜索 64 卦关键词..." value="${searchQuery}"/>
          </div>
          <div class="hex-mini-grid">
            ${filteredHex.map(h => `
              <button class="hex-mini-tile ${h.code === hex.code ? 'active' : ''}" data-jump-code="${h.code}">
                <span class="hm-sym">${h.symbol}</span>
                <span class="hm-name">${h.num}. ${h.fullName}</span>
                <span class="hm-stage">${h.stage}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;

      container.querySelectorAll('[data-upper]').forEach(btn => {
        btn.onclick = () => {
          const bits = btn.getAttribute('data-upper').split('').map(Number);
          lines = [lines[0], lines[1], lines[2], bits[0], bits[1], bits[2]];
          draw();
        };
      });
      container.querySelectorAll('[data-lower]').forEach(btn => {
        btn.onclick = () => {
          const bits = btn.getAttribute('data-lower').split('').map(Number);
          lines = [bits[0], bits[1], bits[2], lines[3], lines[4], lines[5]];
          draw();
        };
      });
      container.querySelectorAll('[data-flip]').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-flip'));
          lines[idx] = 1 - lines[idx];
          draw();
        };
      });
      container.querySelectorAll('[data-jump-code]').forEach(btn => {
        btn.onclick = () => {
          lines = btn.getAttribute('data-jump-code').split('').map(Number);
          draw();
        };
      });
      const randBtn = container.querySelector('#btnRandHex');
      if (randBtn) {
        randBtn.onclick = () => {
          lines = Array.from({ length: 6 }, () => Math.random() < 0.5 ? 0 : 1);
          draw();
        };
      }
      const searchEl = container.querySelector('#hexSearch');
      if (searchEl) {
        searchEl.oninput = (e) => {
          searchQuery = e.target.value;
          draw();
          const newInput = container.querySelector('#hexSearch');
          if (newInput) {
            newInput.focus();
            newInput.setSelectionRange(searchQuery.length, searchQuery.length);
          }
        };
      }
    }

    draw();
  }

  /* ------------------------------------------------------------------------
     3. 紫微斗数「三方四正」透视盘与十四主星图鉴 (ziwei)
     ------------------------------------------------------------------------ */
  function renderZiwei(container) {
    const DATA = window.XuanXue.DATA;
    const PALACES = DATA.ZIWEI_PALACES;
    const STARS = DATA.ZIWEI_STARS;

    let selectedIdx = 0; // 默认选中命宫
    let presetKey = 'shapolang';
    let starFilter = 'all';

    // 三个经典教学示范盘的主星分布 (idx -> 主星名)
    const PRESETS = {
      shapolang: {
        name: '示范盘 A · 杀破狼开创格',
        desc: '命宫破军、官禄贪狼、财帛七杀，天生敢于破旧立新与跨界拓荒。',
        stars: { 0: '破军', 1: '天同', 2: '武曲·天府', 3: '太阳·太阴', 4: '贪狼', 5: '天机·巨门', 6: '紫微·天相', 7: '天梁', 8: '七杀', 9: '空宫(借对)', 10: '廉贞', 11: '空宫(借对)' }
      },
      jiyuetongliang: {
        name: '示范盘 B · 机月同梁专业格',
        desc: '命宫天机、官禄天梁、财帛天同、迁移太阴，擅长策划咨询与体系深耕。',
        stars: { 0: '天机', 1: '紫微·破军', 2: '太阳', 3: '武曲·天府', 4: '天梁', 5: '廉贞·七杀', 6: '太阴', 7: '贪狼', 8: '天同', 9: '巨门', 10: '天相', 11: '空宫(借对)' }
      },
      zifu: {
        name: '示范盘 C · 紫府领导统筹格',
        desc: '命宫紫微、财帛武曲、官禄廉贞、迁移贪狼，大局观与商业落地兼备。',
        stars: { 0: '紫微', 1: '天机', 2: '破军', 3: '太阳', 4: '廉贞', 5: '天府', 6: '贪狼', 7: '太阴', 8: '武曲', 9: '天同', 10: '七杀', 11: '天相' }
      }
    };

    // 计算 4×4 方盘中每个外圈宫位面向中宫内庭的精准锚点（不遮挡宫内星曜文字）
    function cellAnchor(row, col) {
      let x = col * 100 + 50;
      let y = row * 100 + 50;
      if (row === 0) y = 102;
      else if (row === 3) y = 298;
      if (col === 0) x = 102;
      else if (col === 3) x = 298;
      return { x, y };
    }

    function draw() {
      const preset = PRESETS[presetKey];
      const selfP = PALACES[selectedIdx];
      const oppIdx = (selectedIdx + 6) % 12;
      const triAIdx = (selectedIdx + 4) % 12;
      const triBIdx = (selectedIdx + 8) % 12;

      const oppP = PALACES[oppIdx];
      const triAP = PALACES[triAIdx];
      const triBP = PALACES[triBIdx];

      const cSelf = cellAnchor(selfP.gridPos[0], selfP.gridPos[1]);
      const cOpp = cellAnchor(oppP.gridPos[0], oppP.gridPos[1]);
      const cTriA = cellAnchor(triAP.gridPos[0], triAP.gridPos[1]);
      const cTriB = cellAnchor(triBP.gridPos[0], triBP.gridPos[1]);

      // 构建 4×4 格子矩阵
      const gridMap = {};
      PALACES.forEach(p => { gridMap[`${p.gridPos[0]}-${p.gridPos[1]}`] = p; });

      let cellsHtml = '';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if ((r === 1 || r === 2) && (c === 1 || c === 2)) {
            if (r === 1 && c === 1) {
              cellsHtml += `
                <div class="zw-center">
                  <div class="zw-center-card">
                    <div class="zw-center-tag">三方四正透视中</div>
                    <h4>${selfP.name}（${selfP.branch}宫）</h4>
                    <p class="zw-center-desc">${selfP.desc}</p>
                    <div class="zw-links-mini">
                      <span>对宫：<strong>${oppP.name}</strong></span>
                      <span>三合：<strong>${triAP.name}</strong> · <strong>${triBP.name}</strong></span>
                    </div>
                  </div>
                </div>
              `;
            }
            continue;
          }
          const p = gridMap[`${r}-${c}`];
          let roleCls = '';
          let roleTag = '';
          if (p.idx === selectedIdx) { roleCls = 'is-self'; roleTag = '本宫'; }
          else if (p.idx === oppIdx) { roleCls = 'is-opp'; roleTag = '对宫'; }
          else if (p.idx === triAIdx || p.idx === triBIdx) { roleCls = 'is-tri'; roleTag = '三合'; }

          cellsHtml += `
            <button class="zw-cell ${roleCls}" data-zw="${p.idx}">
              <div class="zw-cell-top">
                <span class="zw-branch">${p.branch}</span>
                ${roleTag ? `<span class="zw-role-pill">${roleTag}</span>` : ''}
              </div>
              <div class="zw-star-name">${preset.stars[p.idx]}</div>
              <div class="zw-palace-name">${p.name}</div>
            </button>
          `;
        }
      }

      const filteredStars = starFilter === 'all' ? STARS : STARS.filter(s => s.type === starFilter);

      container.innerHTML = `
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>✦ 紫微斗数十二宫 · 「三方四正」透视盘</h3>
              <p class="muted">点击任意宫位，金色连线瞬间标出与它联动的「对宫 + 左右三合宫」！</p>
            </div>
            <div class="preset-tabs">
              ${Object.entries(PRESETS).map(([k, v]) => `
                <button class="btn btn-sm ${k === presetKey ? 'btn-gold' : 'btn-ghost'}" data-zw-preset="${k}">${v.name.split(' · ')[1]}</button>
              `).join('')}
            </div>
          </div>

          <div class="sandbox-grid two-col" style="margin-top:12px;">
            <div class="zw-board-wrap">
              <div class="zw-board">
                ${cellsHtml}
                <svg class="zw-overlay-svg" viewBox="0 0 400 400" pointer-events="none">
                  <polygon points="${cSelf.x},${cSelf.y} ${cTriA.x},${cTriA.y} ${cTriB.x},${cTriB.y}" fill="rgba(79,209,197,0.09)" stroke="#4fd1c5" stroke-width="2" opacity="0.85"/>
                  <line x1="${cSelf.x}" y1="${cSelf.y}" x2="${cOpp.x}" y2="${cOpp.y}" stroke="#fbbf24" stroke-width="2.4" stroke-dasharray="6 4" opacity="0.9"/>
                  <circle cx="${cSelf.x}" cy="${cSelf.y}" r="5" fill="#f5d896"/>
                  <circle cx="${cOpp.x}" cy="${cOpp.y}" r="4.5" fill="#fbbf24"/>
                  <circle cx="${cTriA.x}" cy="${cTriA.y}" r="4.5" fill="#4fd1c5"/>
                  <circle cx="${cTriB.x}" cy="${cTriB.y}" r="4.5" fill="#4fd1c5"/>
                </svg>
              </div>
            </div>

            <div class="zw-detail-col">
              <div class="callout callout-gold">
                <div class="callout-title">当前示例格局：${preset.name}</div>
                <p>${preset.desc}</p>
              </div>

              <div class="zw-linked-cards">
                <div class="zw-lcard is-self">
                  <div class="zw-lhead"><span>本宫（主角）</span><strong>${selfP.name} · ${preset.stars[selfP.idx]}</strong></div>
                  <p>${selfP.desc}</p>
                </div>
                <div class="zw-lcard is-opp">
                  <div class="zw-lhead"><span>对宫（外在镜像）</span><strong>${oppP.name} · ${preset.stars[oppP.idx]}</strong></div>
                  <p>${oppP.desc}</p>
                </div>
                <div class="zw-lcard is-tri">
                  <div class="zw-lhead"><span>三合左翼</span><strong>${triAP.name} · ${preset.stars[triAP.idx]}</strong></div>
                  <p>${triAP.desc}</p>
                </div>
                <div class="zw-lcard is-tri">
                  <div class="zw-lhead"><span>三合右翼</span><strong>${triBP.name} · ${preset.stars[triBP.idx]}</strong></div>
                  <p>${triBP.desc}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="panel" style="margin-top:20px;">
          <div class="panel-head">
            <div>
              <h3>🌟 十四主星性格卡牌图鉴</h3>
              <p class="muted">按四大性格战队筛选，1 分钟认识全部核心星曜！</p>
            </div>
            <div class="preset-tabs">
              ${['all', '开创型', '领导型', '支援型', '合作型'].map(f => `
                <button class="btn btn-sm ${f === starFilter ? 'btn-primary' : 'btn-ghost'}" data-star-filter="${f}">${f === 'all' ? '全部 14 星' : f}</button>
              `).join('')}
            </div>
          </div>
          <div class="stars-grid">
            ${filteredStars.map(s => `
              <div class="star-card">
                <div class="star-card-top">
                  <strong>${s.name}</strong>
                  <span class="mini-chip">${s.type}</span>
                </div>
                <div class="star-arch">${s.archetype}</div>
                <p class="muted">${s.traits}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      container.querySelectorAll('[data-zw]').forEach(btn => {
        btn.onclick = () => { selectedIdx = Number(btn.getAttribute('data-zw')); draw(); };
      });
      container.querySelectorAll('[data-zw-preset]').forEach(btn => {
        btn.onclick = () => { presetKey = btn.getAttribute('data-zw-preset'); draw(); };
      });
      container.querySelectorAll('[data-star-filter]').forEach(btn => {
        btn.onclick = () => { starFilter = btn.getAttribute('data-star-filter'); draw(); };
      });
    }

    draw();
  }

  /* ------------------------------------------------------------------------
     4. 风水后天八卦九宫方位模拟器 (fengshui)
     ------------------------------------------------------------------------ */
  function renderFengshui(container) {
    const PALACES = window.XuanXue.DATA.FENGSHUI_PALACES;
    let selectedPos = 1; // 默认选中正南离宫
    let activeTool = null; // 'door' | 'bed' | 'desk' | 'plant' | 'mirror'
    const items = {
      7: 'door',  // 默认正北入户门
      6: 'desk',  // 默认东北书桌
      0: 'plant', // 默认东南绿植
      8: 'bed'    // 默认西北床铺
    };

    const TOOLS = [
      { id: 'door', icon: '🚪', name: '房门' },
      { id: 'bed', icon: '🛏️', name: '床铺' },
      { id: 'desk', icon: '💻', name: '书桌' },
      { id: 'plant', icon: '🪴', name: '绿植' },
      { id: 'mirror', icon: '🪞', name: '落地镜' }
    ];
    const toolMap = {};
    TOOLS.forEach(t => { toolMap[t.id] = t; });

    function analyzeLayout() {
      const notes = [];
      const posOf = (id) => {
        const entry = Object.entries(items).find(([, v]) => v === id);
        return entry ? Number(entry[0]) : -1;
      };
      const doorP = posOf('door'), bedP = posOf('bed'), deskP = posOf('desk'), plantP = posOf('plant'), mirrorP = posOf('mirror');

      if (items[4]) {
        notes.push({ level: 'warn', text: `中宫（房屋中心动线枢纽）放置了「${toolMap[items[4]].name}」：容易造成动线拥堵与压抑感，建议保持中央清爽留白！` });
      } else {
        notes.push({ level: 'ok', text: '中宫留白通畅：整屋交通与视觉核心开阔，符合「藏风聚气、明堂舒展」第一原则！' });
      }

      if (deskP === 6 || deskP === 0) {
        notes.push({ level: 'ok', text: `书桌位于「${PALACES[deskP].dir} · ${PALACES[deskP].trigram}」：天然契合沉淀学习或文昌成长方位，建议坐姿背靠实墙、侧向迎光。` });
      } else if (deskP >= 0) {
        notes.push({ level: 'info', text: `书桌位于「${PALACES[deskP].dir}」：只要注意不背对房门、桌面留白 60% 并避免屏幕强反光，就能高效专注。` });
      }

      if (plantP === 0 || plantP === 3) {
        notes.push({ level: 'ok', text: `绿植摆在「${PALACES[plantP].dir}（木位）」：同频放大自然生机与清晨采光活力，优选圆叶阔叶植物！` });
      }

      if (bedP >= 0 && doorP >= 0) {
        const sameCol = (bedP % 3) === (doorP % 3);
        const sameRow = Math.floor(bedP / 3) === Math.floor(doorP / 3);
        if ((sameCol && Math.abs(bedP - doorP) === 6) || (sameRow && Math.abs(bedP - doorP) === 2)) {
          notes.push({ level: 'warn', text: '床铺与房门呈直线正对：进门视线直穿睡区易影响隐私与睡眠安全感，可微调位置或在门侧加柔和布帘/矮柜缓冲。' });
        } else {
          notes.push({ level: 'ok', text: '床铺避开了与房门的直冲轴线，隐私感与睡眠安稳度良好！' });
        }
      }

      if (mirrorP >= 0 && bedP >= 0 && (Math.abs(mirrorP - bedP) === 1 || Math.abs(mirrorP - bedP) === 3 || Math.abs(mirrorP - bedP) === 6)) {
        notes.push({ level: 'warn', text: '落地镜紧邻或正对床铺区域：起夜时反光人影易引发惊吓反射，建议调整角度朝向衣帽区或移至侧墙。' });
      }

      return notes;
    }

    function draw() {
      const cur = PALACES[selectedPos];
      const report = analyzeLayout();

      container.innerHTML = `
        <div class="sandbox-grid two-col">
          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>🧭 后天八卦九宫 · 家居方位模拟器</h3>
                <p class="muted">传统罗盘视角为「上南下北」；先选下方家居物件，再点格子摆放，或直接点格子看方位详解！</p>
              </div>
            </div>

            <div class="fs-toolbar">
              <button class="btn btn-sm ${activeTool === null ? 'btn-gold' : 'btn-ghost'}" data-fs-tool="">🔍 仅查看方位</button>
              ${TOOLS.map(t => `
                <button class="btn btn-sm ${activeTool === t.id ? 'btn-primary' : 'btn-ghost'}" data-fs-tool="${t.id}">
                  ${t.icon} 摆${t.name}
                </button>
              `).join('')}
              <button class="btn btn-sm btn-ghost" id="btnClearFs">清空家具</button>
            </div>

            <div class="fs-compass-label">▲ 正南（离 · 采光面）</div>
            <div class="fs-grid">
              ${PALACES.map(p => {
                const placed = items[p.pos] ? toolMap[items[p.pos]] : null;
                return `
                  <button class="fs-cell ${p.pos === selectedPos ? 'active' : ''} ${p.pos === 4 ? 'is-center' : ''}" data-fs-pos="${p.pos}">
                    <div class="fs-cell-top">
                      <span>${p.dir}</span>
                      <span class="fs-tri">${p.trigram}</span>
                    </div>
                    <div class="fs-placed">${placed ? `${placed.icon} ${placed.name}` : '<span class="muted">留白</span>'}</div>
                    <div class="fs-el">${p.element} · ${p.theme.split(' · ')[0]}</div>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="fs-compass-label">▼ 正北（坎 · 沉静面）</div>
          </div>

          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>${cur.dir}位 · ${cur.trigram}（五行属${cur.element}）</h3>
                <p class="muted">${cur.theme}</p>
              </div>
            </div>

            <div class="callout callout-gold">
              <div class="callout-title">🏡 空间心理学与方位解析</div>
              <p>${cur.desc}</p>
            </div>
            <div class="callout callout-jade">
              <div class="callout-title">✨ 实用微调建议</div>
              <p>${cur.tip}</p>
            </div>

            <div style="margin-top:18px;">
              <h4 style="margin:0 0 10px;">📋 实时户型摆位体检报告</h4>
              <div class="fs-report-list">
                ${report.map(r => `
                  <div class="fs-report-item ${r.level}">
                    <span>${r.level === 'ok' ? '✓' : r.level === 'warn' ? '⚑' : '✦'}</span>
                    <p>${r.text}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-fs-tool]').forEach(btn => {
        btn.onclick = () => {
          const val = btn.getAttribute('data-fs-tool');
          activeTool = val || null;
          draw();
        };
      });
      container.querySelectorAll('[data-fs-pos]').forEach(btn => {
        btn.onclick = () => {
          const pos = Number(btn.getAttribute('data-fs-pos'));
          selectedPos = pos;
          if (activeTool) {
            // 同类家具移到新格子（或再次点击移除）
            if (items[pos] === activeTool) {
              delete items[pos];
            } else {
              Object.keys(items).forEach(k => { if (items[k] === activeTool) delete items[k]; });
              items[pos] = activeTool;
            }
          }
          draw();
        };
      });
      const clearBtn = container.querySelector('#btnClearFs');
      if (clearBtn) {
        clearBtn.onclick = () => {
          Object.keys(items).forEach(k => delete items[k]);
          draw();
        };
      }
    }

    draw();
  }

  window.XuanXue.Sandboxes.wuxing = renderWuxing;
  window.XuanXue.Sandboxes.bagua = renderBagua;
  window.XuanXue.Sandboxes.ziwei = renderZiwei;
  window.XuanXue.Sandboxes.fengshui = renderFengshui;
})();
