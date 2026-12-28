/* ==========================================================================
   星易秘境 · 西方三大可视化原理沙盒 (sandboxes/western.js)
   1. 西洋占星「三要素造句机」与 12 宫互动星盘 (astrology)
   2. 生命灵数九宫格与连线解析器 (numerology)
   3. 北欧卢恩 24 符文石阵 & Bindrune 组合工坊 (runes)
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.Sandboxes = window.XuanXue.Sandboxes || {};

  /* ------------------------------------------------------------------------
     1. 西洋占星三要素造句机与 12 宫星盘 (astrology)
     ------------------------------------------------------------------------ */
  function renderAstrology(container) {
    const DATA = window.XuanXue.DATA;
    const PLANETS = DATA.ASTRO_PLANETS;
    const SIGNS = DATA.ASTRO_SIGNS;
    const HOUSES = DATA.ASTRO_HOUSES;

    let pId = 'venus';
    let sId = 'scorpio';
    let hNum = 7;
    let sunMonth = 8;
    let sunDay = 14;
    let aspP1 = 'sun';
    let aspP2 = 'mars';
    let aspDeg = 90;

    const ASPECT_INFO = {
      0:   { sym: '☌', name: '0° 合相（强强融合）', orb: '±8°', col: '#f5d896', style: '两股行星能量高度捆绑放大，成为你盘中极具辨识度的超级亮点' },
      60:  { sym: '⚹', name: '60° 六分相（机会共振）', orb: '±5°', col: '#4fd1c5', style: '带来轻松的协作机会与小确幸，只要稍微主动就能把潜力变现' },
      90:  { sym: '□', name: '90° 四分相/刑（成长引擎）', orb: '±7°', col: '#fb7185', style: '产生明显的内在摩擦与不甘心，反而逼出超强突破行动与成长爆发力' },
      120: { sym: '△', name: '120° 三分相/拱（顺流天赋）', orb: '±8°', col: '#38bdf8', style: '同元素好友毫不费力地默契配合，天生顺风顺水，唯防安于舒适圈' },
      180: { sym: '☍', name: '180° 对分相/冲（两极拉扯）', orb: '±8°', col: '#fb923c', style: '在自我与外界/他人之间像拔河一样来回摆荡，终极功课是整合两端而非非此即彼' }
    };

    function getSunSign(month, day) {
      const md = month * 100 + day;
      if (md >= 321 && md <= 419) return SIGNS[0];
      if (md >= 420 && md <= 520) return SIGNS[1];
      if (md >= 521 && md <= 621) return SIGNS[2];
      if (md >= 622 && md <= 722) return SIGNS[3];
      if (md >= 723 && md <= 822) return SIGNS[4];
      if (md >= 823 && md <= 922) return SIGNS[5];
      if (md >= 923 && md <= 1023) return SIGNS[6];
      if (md >= 1024 && md <= 1122) return SIGNS[7];
      if (md >= 1123 && md <= 1221) return SIGNS[8];
      if (md >= 1222 || md <= 119) return SIGNS[9];
      if (md >= 120 && md <= 218) return SIGNS[10];
      return SIGNS[11];
    }

    function polarToCartesian(cx, cy, r, angleDeg) {
      const rad = (angleDeg * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }

    function wedgePath(cx, cy, rInner, rOuter, startAngle, endAngle) {
      const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
      const p2 = polarToCartesian(cx, cy, rOuter, endAngle);
      const p3 = polarToCartesian(cx, cy, rInner, endAngle);
      const p4 = polarToCartesian(cx, cy, rInner, startAngle);
      return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y} Z`;
    }

    function draw() {
      const planet = PLANETS.find(p => p.id === pId);
      const sign = SIGNS.find(s => s.id === sId);
      const house = HOUSES.find(h => h.num === hNum);
      const mySun = getSunSign(sunMonth, sunDay);

      // 占星标准逆时针排布：第1宫从左侧地平线 (180°) 逆时针向下延伸至 150°
      const wedges = HOUSES.map(h => {
        const startA = 180 - h.num * 30;
        const endA = startA + 30;
        const midA = startA + 15;
        const labelPt = polarToCartesian(180, 180, 118, midA);
        const active = h.num === hNum;
        return `
          <g class="astro-wedge ${active ? 'active' : ''}" data-house="${h.num}">
            <path d="${wedgePath(180, 180, 62, 158, startA, endA)}"/>
            <text x="${labelPt.x}" y="${labelPt.y + 4}" text-anchor="middle" font-size="13" font-weight="700">${h.num}宫</text>
          </g>
        `;
      }).join('');

      const activeMidA = 180 - hNum * 30 + 15;
      const planetPt = polarToCartesian(180, 180, 86, activeMidA);

      container.innerHTML = `
        <div class="sandbox-grid two-col">
          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>☉ 十二宫互动星盘轮</h3>
                <p class="muted">点击星盘任意一宫，观察行星落位与地平线上下半球规律（1-6 向内修炼，7-12 走向社会）。</p>
              </div>
              <button class="btn btn-sm btn-ghost" id="btnRandAstro">🎲 随机组合</button>
            </div>

            <div class="svg-stage">
              <svg viewBox="0 0 360 360" class="astro-svg" role="img" aria-label="西洋占星十二宫互动星盘">
                <circle cx="180" cy="180" r="165" fill="none" stroke="rgba(227,190,116,0.22)" stroke-dasharray="3 4"/>
                ${wedges}
                <line x1="12" y1="180" x2="348" y2="180" stroke="#e3be74" stroke-width="1.5" stroke-dasharray="5 3" opacity="0.65"/>
                <text x="18" y="174" fill="#e3be74" font-size="10">ASC 上升</text>
                <text x="308" y="174" fill="#e3be74" font-size="10">DESC 下降</text>
                <circle cx="180" cy="180" r="60" fill="#0b1222" stroke="rgba(167,139,250,0.4)" stroke-width="1.5"/>
                <text x="180" y="175" text-anchor="middle" fill="#e3be74" font-size="22">${planet.symbol} ${sign.symbol}</text>
                <text x="180" y="196" text-anchor="middle" fill="#cbd5e1" font-size="11">落入第 ${house.num} 宫</text>
                <circle cx="${planetPt.x}" cy="${planetPt.y}" r="14" fill="#a78bfa" stroke="#fff" stroke-width="1.5"/>
                <text x="${planetPt.x}" y="${planetPt.y + 5}" text-anchor="middle" fill="#090d18" font-size="14" font-weight="700">${planet.symbol}</text>
              </svg>
            </div>

            <div class="callout callout-west">
              <div class="callout-title">${house.name} · 对应 ${house.eastMatch}</div>
              <p>${house.domain}</p>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>🧩 占星万能「三要素造句机」</h3>
                <p class="muted">分别挑一位演员（行星）、一套戏服（星座）与一座舞台（宫位），立刻读懂真实星盘句子！</p>
              </div>
            </div>

            <div class="builder-row">
              <label>① 行星（谁 / What）
                <select id="selPlanet">
                  ${PLANETS.map(p => `<option value="${p.id}" ${p.id === pId ? 'selected' : ''}>${p.symbol} ${p.name} — ${p.role.slice(0, 10)}</option>`).join('')}
                </select>
              </label>
              <label>② 星座（风格 / How）
                <select id="selSign">
                  ${SIGNS.map(s => `<option value="${s.id}" ${s.id === sId ? 'selected' : ''}>${s.symbol} ${s.name}（${s.element}·${s.mode}）</option>`).join('')}
                </select>
              </label>
              <label>③ 宫位（舞台 / Where）
                <select id="selHouse">
                  ${HOUSES.map(h => `<option value="${h.num}" ${h.num === hNum ? 'selected' : ''}>${h.name}</option>`).join('')}
                </select>
              </label>
            </div>

            <div class="astro-sentence-card">
              <div class="sentence-formula">
                <span>${planet.symbol} ${planet.name}</span> × <span>${sign.symbol} ${sign.name}</span> × <span>第 ${house.num} 宫</span>
              </div>
              <p class="sentence-output">
                「你在<strong>${house.domain}</strong>这个人生舞台上，会带着<strong>${sign.style}</strong>的风格，去<strong>${planet.verb}</strong>。」
              </p>
              <div class="sentence-meta">
                <span class="mini-chip">元素燃料：${sign.element}元素</span>
                <span class="mini-chip">推进模式：${sign.mode}星座</span>
                <span class="mini-chip">东方镜像：${house.eastMatch}</span>
              </div>
            </div>

            <div class="sub-box" style="margin-top:18px;">
              <h4>🌟 太阳星座与 4×3 矩阵速查</h4>
              <div class="form-inline">
                <label>月 <input type="number" id="sunM" min="1" max="12" value="${sunMonth}" style="width:72px;"/></label>
                <label>日 <input type="number" id="sunD" min="1" max="31" value="${sunDay}" style="width:72px;"/></label>
                <button class="btn btn-sm btn-gold" id="btnApplySun">填入上方造句机</button>
              </div>
              <div class="sun-result">
                <strong>${mySun.symbol} ${mySun.name}</strong>（${mySun.dates}）· <strong>${mySun.element}象 / ${mySun.mode}模式</strong>
                <p class="muted" style="margin:6px 0 0;">底层风格：${mySun.style}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="panel" style="margin-top:20px;">
          <div class="panel-head">
            <div>
              <h3>⚡ 行星相位对话模拟器（含容许度 Orb 指导）</h3>
              <p class="muted">任选两颗行星与相位角度，瞬间翻译星盘里红蓝连线背后的真实心理剧本！</p>
            </div>
          </div>
          <div class="form-inline">
            <label>行星 A
              <select id="aspP1">
                ${PLANETS.map(p => `<option value="${p.id}" ${p.id === aspP1 ? 'selected' : ''}>${p.symbol} ${p.name}</option>`).join('')}
              </select>
            </label>
            <label>相位角度
              <select id="aspDeg">
                ${Object.entries(ASPECT_INFO).map(([deg, info]) => `<option value="${deg}" ${Number(deg) === aspDeg ? 'selected' : ''}>${info.sym} ${info.name}</option>`).join('')}
              </select>
            </label>
            <label>行星 B
              <select id="aspP2">
                ${PLANETS.map(p => `<option value="${p.id}" ${p.id === aspP2 ? 'selected' : ''}>${p.symbol} ${p.name}</option>`).join('')}
              </select>
            </label>
          </div>
          ${(() => {
            const pa = PLANETS.find(p => p.id === aspP1) || PLANETS[0];
            const pb = PLANETS.find(p => p.id === aspP2) || PLANETS[4];
            const ai = ASPECT_INFO[aspDeg];
            return `
              <div class="callout" style="border-color:${ai.col}66;background:rgba(9,15,29,0.78);">
                <div class="callout-title" style="color:${ai.col}">
                  ${pa.symbol} ${pa.name} ${ai.sym} ${pb.symbol} ${pb.name} · ${ai.name}（推荐容许度：${ai.orb}）
                </div>
                <p>当「<strong>${pa.name}（${pa.role}）</strong>」与「<strong>${pb.name}（${pb.role}）</strong>」形成 ${aspDeg}° 相位时：${ai.style}！</p>
              </div>
            `;
          })()}
        </div>
      `;

      container.querySelectorAll('[data-house]').forEach(g => {
        g.onclick = () => { hNum = Number(g.getAttribute('data-house')); draw(); };
      });
      container.querySelector('#selPlanet').onchange = (e) => { pId = e.target.value; draw(); };
      container.querySelector('#selSign').onchange = (e) => { sId = e.target.value; draw(); };
      container.querySelector('#selHouse').onchange = (e) => { hNum = Number(e.target.value); draw(); };
      container.querySelector('#aspP1').onchange = (e) => { aspP1 = e.target.value; draw(); };
      container.querySelector('#aspP2').onchange = (e) => { aspP2 = e.target.value; draw(); };
      container.querySelector('#aspDeg').onchange = (e) => { aspDeg = Number(e.target.value); draw(); };
      container.querySelector('#sunM').onchange = (e) => { sunMonth = Math.min(12, Math.max(1, Number(e.target.value) || 1)); draw(); };
      container.querySelector('#sunD').onchange = (e) => { sunDay = Math.min(31, Math.max(1, Number(e.target.value) || 1)); draw(); };
      container.querySelector('#btnApplySun').onclick = () => { pId = 'sun'; sId = mySun.id; draw(); };
      container.querySelector('#btnRandAstro').onclick = () => {
        pId = PLANETS[Math.floor(Math.random() * PLANETS.length)].id;
        sId = SIGNS[Math.floor(Math.random() * SIGNS.length)].id;
        hNum = Math.floor(Math.random() * 12) + 1;
        draw();
      };
    }

    draw();
  }

  /* ------------------------------------------------------------------------
     2. 生命灵数九宫格与连线解析器 (numerology)
     ------------------------------------------------------------------------ */
  function renderNumerology(container) {
    const DATA = window.XuanXue.DATA;
    const NUM_DATA = DATA.NUMEROLOGY;
    const NUM_LINES = DATA.NUM_LINES;

    let birthStr = '1996-08-14';

    function calcNumerology(dateStr) {
      const digits = (dateStr || '1996-08-14').replace(/\D/g, '').split('').map(Number);
      const sum1 = digits.reduce((a, b) => a + b, 0);
      const steps = [`${digits.join(' + ')} = ${sum1}`];

      let cur = sum1;
      let masterNum = null;
      const talentDigits = String(sum1).split('').map(Number);

      while (cur > 9) {
        if (cur === 11 || cur === 22 || cur === 33) masterNum = cur;
        const dArr = String(cur).split('').map(Number);
        const next = dArr.reduce((a, b) => a + b, 0);
        steps.push(`${dArr.join(' + ')} = ${next}`);
        cur = next;
      }

      // 统计九宫格 1-9 圈数（阳历数字 + 天赋数 + 主命数）
      const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
      digits.forEach(d => { if (d >= 1 && d <= 9) counts[d]++; });
      talentDigits.forEach(d => { if (d >= 1 && d <= 9) counts[d]++; });
      if (cur >= 1 && cur <= 9) counts[cur]++;

      const activeLines = NUM_LINES.filter(line => line.nums.every(n => counts[n] > 0));
      const missingNums = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => counts[n] === 0);

      // 2026 流年数
      const parts = (dateStr || '1996-08-14').split('-');
      const curYear = new Date().getFullYear();
      const flowDigits = `${curYear}${parts[1] || '08'}${parts[2] || '14'}`.replace(/\D/g, '').split('').map(Number);
      let flow = flowDigits.reduce((a, b) => a + b, 0);
      while (flow > 9) flow = String(flow).split('').map(Number).reduce((a, b) => a + b, 0);

      return { digits, sum1, talentDigits, lifeNum: cur, masterNum, steps, counts, activeLines, missingNums, flow, curYear };
    }

    // 标准九宫格排位（列式 1-2-3 / 4-5-6 / 7-8-9）
    const GRID_ORDER = [1, 4, 7, 2, 5, 8, 3, 6, 9];
    const CELL_XY = {
      1: [50, 50],  4: [150, 50],  7: [250, 50],
      2: [50, 150], 5: [150, 150], 8: [250, 150],
      3: [50, 250], 6: [150, 250], 9: [250, 250]
    };

    const FLOW_THEMES = {
      1: '播种开新局：勇敢尝试全新赛道或个人项目',
      2: '耐心合作年：打磨人际默契、不急功近利',
      3: '创意表达年：大胆展示作品、扩大社交曝光',
      4: '扎实筑基年：建立体系与储蓄、苦练硬基本功',
      5: '破界变动年：拥抱差旅、转型与跨界新机会',
      6: '关系责任年：滋养家庭亲密关系与口碑沉淀',
      7: '进修复盘年：深度学习思考、打通底层智慧',
      8: '丰收显化年：商业成果与影响力迎来兑现',
      9: '圆满断舍离：清理旧包袱，准备迎接下一轮 1 年'
    };

    function draw() {
      const res = calcNumerology(birthStr);
      const profile = NUM_DATA[res.masterNum || res.lifeNum];
      const baseProfile = NUM_DATA[res.lifeNum];

      const svgLines = res.activeLines.map(line => {
        const pStart = CELL_XY[line.nums[0]];
        const pEnd = CELL_XY[line.nums[2]];
        return `<line x1="${pStart[0]}" y1="${pStart[1]}" x2="${pEnd[0]}" y2="${pEnd[1]}" stroke="#e3be74" stroke-width="3" stroke-linecap="round" opacity="0.65"/>`;
      }).join('');

      const svgCells = GRID_ORDER.map(n => {
        const [cx, cy] = CELL_XY[n];
        const cnt = res.counts[n];
        const rings = Array.from({ length: Math.min(cnt, 4) }, (_, i) =>
          `<circle cx="${cx}" cy="${cy}" r="${22 + i * 6}" fill="none" stroke="${n === res.lifeNum ? '#fbbf24' : '#a78bfa'}" stroke-width="${i === 0 ? 2 : 1.3}" opacity="${0.9 - i * 0.16}"/>`
        ).join('');
        return `
          <g>
            ${rings}
            <text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="22" font-weight="700" fill="${cnt > 0 ? '#f8fafc' : '#475569'}">${n}</text>
            ${cnt > 0 ? `<text x="${cx}" y="${cy + 40}" text-anchor="middle" font-size="10" fill="#94a3b8">${cnt} 圈</text>` : ''}
          </g>
        `;
      }).join('');

      container.innerHTML = `
        <div class="sandbox-grid two-col">
          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>⟐ 生命灵数手算演算与九宫格</h3>
                <p class="muted">输入阳历生日，实时展示每一步手算过程与九宫格能量连线！</p>
              </div>
            </div>

            <div class="form-inline">
              <label>阳历生日 <input type="date" id="numDate" value="${birthStr}" min="1920-01-01" max="2035-12-31"/></label>
              <button class="btn btn-sm btn-ghost" data-num-preset="1996-08-14">示例 A (11/2大师数)</button>
              <button class="btn btn-sm btn-ghost" data-num-preset="2000-05-18">示例 B (7号思辨)</button>
              <button class="btn btn-sm btn-ghost" data-num-preset="1992-04-25">示例 C (多连线)</button>
            </div>

            <div class="calc-steps">
              <div class="muted" style="margin-bottom:6px;">手算步骤（学完你就能 10 秒帮朋友口算）：</div>
              ${res.steps.map((s, i) => `<div class="calc-step">Step ${i + 1}: <code>${s}</code></div>`).join('')}
              <div class="calc-badge-row">
                <span class="tag tag-gold">天赋数：${res.talentDigits.join(' & ')}</span>
                <span class="tag tag-west">主命数：${res.masterNum ? `${res.masterNum} / ${res.lifeNum}（大师数）` : `${res.lifeNum} 号`}</span>
                <span class="tag tag-east">${res.curYear} 流年数：${res.flow}</span>
              </div>
            </div>

            <div class="svg-stage">
              <svg viewBox="0 0 300 300" class="num-svg" role="img" aria-label="生命灵数九宫格连线图">
                <line x1="100" y1="12" x2="100" y2="288" stroke="rgba(148,163,184,0.2)"/>
                <line x1="200" y1="12" x2="200" y2="288" stroke="rgba(148,163,184,0.2)"/>
                <line x1="12" y1="100" x2="288" y2="100" stroke="rgba(148,163,184,0.2)"/>
                <line x1="12" y1="200" x2="288" y2="200" stroke="rgba(148,163,184,0.2)"/>
                ${svgLines}
                ${svgCells}
              </svg>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>${profile.title}</h3>
                <div class="chip-row" style="margin-top:6px;">
                  ${profile.keywords.map(k => `<span class="mini-chip">${k}</span>`).join('')}
                </div>
              </div>
            </div>

            <div class="callout callout-gold">
              <div class="callout-title">✦ 核心天赋画像</div>
              <p>${profile.summary}</p>
              ${res.masterNum ? `<p style="margin-top:8px;" class="muted">日常基础数（${res.lifeNum}号）参考：${baseProfile.summary}</p>` : ''}
            </div>

            <div class="callout callout-warn">
              <div class="callout-title">⚑ 成长平衡提醒</div>
              <p>${profile.challenge}</p>
            </div>

            <div class="callout callout-jade">
              <div class="callout-title">🌊 ${res.curYear} 年个人流年（流年 ${res.flow}）</div>
              <p>${FLOW_THEMES[res.flow]}</p>
            </div>

            <div style="margin-top:16px;">
              <h4>✨ 点亮的九宫能量连线（共 ${res.activeLines.length} 条）</h4>
              ${res.activeLines.length
                ? `<div class="line-list">${res.activeLines.map(l => `<div class="line-item"><strong>${l.name}</strong><p class="muted">${l.desc}</p></div>`).join('')}</div>`
                : `<p class="muted">无固定连线——这代表你像「自由游侠」一样不受单一框架束缚，灵活度和跨界适应力极强！</p>`
              }
            </div>

            <div style="margin-top:14px;">
              <h4>🌱 空缺数（后天可刻意练习的潜能）</h4>
              <p class="muted">${res.missingNums.length ? `空缺数字：<strong>${res.missingNums.join('、')}</strong> —— 记住空缺不等于缺失，而是提醒你在对应维度有意识练习后会收获惊喜突破！` : '1-9 全部集齐，九宫能量高度均衡！'}</p>
            </div>
          </div>
        </div>
      `;

      const dateEl = container.querySelector('#numDate');
      if (dateEl) dateEl.onchange = () => { birthStr = dateEl.value || '1996-08-14'; draw(); };
      container.querySelectorAll('[data-num-preset]').forEach(btn => {
        btn.onclick = () => { birthStr = btn.getAttribute('data-num-preset'); draw(); };
      });
    }

    draw();
  }

  /* ------------------------------------------------------------------------
     3. 北欧卢恩 24 符文石阵 & Bindrune 组合工坊 (runes)
     ------------------------------------------------------------------------ */
  function renderRunes(container) {
    const RUNES = window.XuanXue.DATA.RUNES;
    let aettFilter = 0; // 0=全部, 1,2,3
    let selectedId = 'fehu';
    let bindSelection = ['kenaz', 'fehu'];
    let drawnRune = null;

    function draw() {
      const cur = RUNES.find(r => r.id === selectedId) || RUNES[0];
      const list = aettFilter === 0 ? RUNES : RUNES.filter(r => r.aett === aettFilter);
      const bindObjs = bindSelection.map(id => RUNES.find(r => r.id === id)).filter(Boolean);

      container.innerHTML = `
        <div class="sandbox-grid two-col">
          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>ᚠ 北欧古弗萨克 24 符文石阵</h3>
                <p class="muted">点击任意符石查看象形含义与行动建议，或点击「加入组合」合成专属 Bindrune！</p>
              </div>
              <button class="btn btn-gold btn-sm" id="btnDrawRune">🎲 抽今日指引符</button>
            </div>

            <div class="preset-tabs" style="margin-bottom:14px;">
              <button class="btn btn-sm ${aettFilter === 0 ? 'btn-primary' : 'btn-ghost'}" data-aett="0">全部 24 符</button>
              <button class="btn btn-sm ${aettFilter === 1 ? 'btn-primary' : 'btn-ghost'}" data-aett="1">弗雷家族(起步)</button>
              <button class="btn btn-sm ${aettFilter === 2 ? 'btn-primary' : 'btn-ghost'}" data-aett="2">海姆达尔(淬炼)</button>
              <button class="btn btn-sm ${aettFilter === 3 ? 'btn-primary' : 'btn-ghost'}" data-aett="3">提尔家族(格局)</button>
            </div>

            <div class="runes-grid">
              ${list.map(r => {
                const inBind = bindSelection.includes(r.id);
                return `
                  <button class="rune-stone ${r.id === selectedId ? 'active' : ''} ${inBind ? 'in-bind' : ''}" data-rune="${r.id}">
                    <span class="rune-glyph">${r.glyph}</span>
                    <span class="rune-name">${r.name}</span>
                    <span class="rune-cn">${r.cn.split(' · ')[1]}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${drawnRune ? `
              <div class="callout callout-gold fade-in" style="margin-top:16px;">
                <div class="callout-title">✨ 今日抽取的北欧行动符：${drawnRune.glyph} ${drawnRune.cn}</div>
                <p>${drawnRune.action}</p>
              </div>
            ` : ''}
          </div>

          <div class="panel">
            <div class="rune-detail-head">
              <div class="rune-big-stone">${cur.glyph}</div>
              <div>
                <div class="muted">${cur.aettName} · 发音 [${cur.sound}]</div>
                <h2 style="margin:4px 0;">${cur.cn}</h2>
                <div class="muted">字面自然意象：${cur.literal}</div>
              </div>
            </div>

            <div class="callout callout-jade">
              <div class="callout-title">✦ 核心正位寓意</div>
              <p>${cur.upright}</p>
            </div>
            <div class="callout callout-warn">
              <div class="callout-title">⚑ 提醒与平衡点</div>
              <p>${cur.challenge}</p>
            </div>
            <div class="callout callout-gold">
              <div class="callout-title">⚡ 当下可直接落地的行动</div>
              <p>${cur.action}</p>
            </div>

            <div class="bindrune-box">
              <div class="panel-head" style="margin-bottom:10px;">
                <div>
                  <h4>◈ Bindrune 专属组合符文合成台（选 2~3 枚）</h4>
                  <p class="muted">把核心意图浓缩为一枚专属视觉心理锚点</p>
                </div>
                <button class="btn btn-sm btn-primary" id="btnToggleBind">
                  ${bindSelection.includes(cur.id) ? '从组合移除当前符' : '+ 加入当前符到组合'}
                </button>
              </div>

              <div class="bindrune-stage">
                <svg viewBox="0 0 180 180" class="bindrune-svg">
                  <circle cx="90" cy="90" r="78" fill="rgba(15,23,42,0.8)" stroke="#e3be74" stroke-width="1.5" stroke-dasharray="4 4"/>
                  <circle cx="90" cy="90" r="66" fill="none" stroke="rgba(167,139,250,0.4)" stroke-width="1"/>
                  ${bindObjs.map((r, i) => `
                    <text x="90" y="114" text-anchor="middle" font-size="82" fill="${i === 0 ? '#f5d896' : i === 1 ? '#4fd1c5' : '#a78bfa'}" opacity="${i === 0 ? 0.92 : 0.72}" style="mix-blend-mode:screen">${r.glyph}</text>
                  `).join('')}
                </svg>
                <div class="bindrune-meta">
                  <div class="chip-row">
                    ${bindObjs.map(r => `<span class="mini-chip">${r.glyph} ${r.cn.split(' · ')[1]}</span>`).join('')}
                  </div>
                  <p style="margin-top:10px;">
                    <strong>合成行动宣言：</strong>
                    ${bindObjs.length
                      ? bindObjs.map(r => r.action.replace(/。$/, '')).join('；同时，') + '。'
                      : '请至少选择 1 枚符文加入组合台。'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-aett]').forEach(btn => {
        btn.onclick = () => { aettFilter = Number(btn.getAttribute('data-aett')); draw(); };
      });
      container.querySelectorAll('[data-rune]').forEach(btn => {
        btn.onclick = () => { selectedId = btn.getAttribute('data-rune'); draw(); };
      });
      container.querySelector('#btnDrawRune').onclick = () => {
        drawnRune = RUNES[Math.floor(Math.random() * RUNES.length)];
        selectedId = drawnRune.id;
        draw();
      };
      container.querySelector('#btnToggleBind').onclick = () => {
        if (bindSelection.includes(cur.id)) {
          bindSelection = bindSelection.filter(id => id !== cur.id);
        } else {
          if (bindSelection.length >= 3) bindSelection.shift();
          bindSelection.push(cur.id);
        }
        draw();
      };
    }

    draw();
  }

  window.XuanXue.Sandboxes.astrology = renderAstrology;
  window.XuanXue.Sandboxes.numerology = renderNumerology;
  window.XuanXue.Sandboxes.runes = renderRunes;
})();
