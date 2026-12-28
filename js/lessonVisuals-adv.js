/* ==========================================================================
   星易秘境 · 进阶 24 节微课专属可视化互动组件扩展库 (js/lessonVisuals-adv.js)
   覆盖全部第 4、5、6 课（8大体系 × 3节），零枯燥纯文本，每一课都能动手玩懂！
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};

  // 1. 经典韦特 16 张宫廷牌 4×4 全景原画互动矩阵 (tarot-4)
  function renderCourt16Matrix(el) {
    const MINOR = window.XuanXue.DATA.MINOR_ARCANA || [];
    const courts = MINOR.filter(c => c.isCourt);
    if (!courts.length) return;
    const suits = ['wands', 'cups', 'swords', 'pentacles'];
    const suitHeads = ['🔥 权杖(火)', '💧 圣杯(水)', '⚔️ 宝剑(风)', '🪙 星币(土)'];
    const ranks = [
      { r: 11, label: '侍从 Page', sub: '起步/消息' },
      { r: 12, label: '骑士 Knight', sub: '加速/冲锋' },
      { r: 13, label: '王后 Queen', sub: '内在掌控' },
      { r: 14, label: '国王 King', sub: '外在掌舵' }
    ];
    let picked = courts.find(c => c.suit === 'wands' && c.rank === 13) || courts[0];

    function draw() {
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">👑 经典 1909 韦特 16 张宫廷牌 4×4 原画矩阵——点击任意一张秒懂人物原型与职场/感情解读：</div>
          <div class="lv-court-grid">
            <div class="lv-ch"></div>
            ${ranks.map(rk => `<div class="lv-ch">${rk.label}<small>${rk.sub}</small></div>`).join('')}
            ${suits.map((sk, si) => `
              <div class="lv-ch row-h">${suitHeads[si]}</div>
              ${ranks.map(rk => {
                const c = courts.find(x => x.suit === sk && x.rank === rk.r);
                if (!c) return '<div></div>';
                return `
                  <button type="button" class="lv-court-tile ${picked.id === c.id ? 'active' : ''}" data-ct="${c.id}">
                    <img src="${c.img}" alt="${c.name}" loading="lazy"/>
                    <span>${c.name.replace(/权杖|圣杯|宝剑|星币/, '')}</span>
                  </button>
                `;
              }).join('')}
            `).join('')}
          </div>
          <div class="lv-caption-box gold-glow" style="margin-top:14px;">
            <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;">
              <img src="${picked.img}" alt="${picked.name}" style="width:74px;border-radius:8px;border:1.5px solid #e3be74;"/>
              <div style="flex:1;min-width:200px;">
                <strong>${picked.suitIcon} ${picked.name}（${picked.en} · ${picked.astro}）</strong>
                <p style="margin:4px 0;"><strong>关键词：</strong>${picked.upright.join(' · ')}</p>
                <p class="muted" style="font-size:0.84rem;margin:2px 0;">💼 事业：${picked.career}</p>
                <p class="muted" style="font-size:0.84rem;margin:2px 0;">💞 感情：${picked.love}</p>
              </div>
            </div>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-ct]').forEach(b => {
        b.onclick = () => { picked = courts.find(x => x.id === Number(b.getAttribute('data-ct'))) || courts[0]; draw(); };
      });
    }
    draw();
  }

  // 2. 经典韦特低谷四小牌希望彩蛋展台 (tarot-5)
  function renderTarotHiddenHope(el) {
    const DECK = window.XuanXue.DATA.FULL_TAROT_DECK || [];
    const ids = [40, 57, 59, 68]; // 圣杯5(40), 宝剑8(57), 宝剑10(59), 星币5(68)
    let sel = 0;
    function draw() {
      const card = DECK[ids[sel]];
      if (!card) return;
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">✨ 经典韦特最神细节：4 张看着最「苦」的小牌，每张画里都藏着破局彩蛋！</div>
          <div class="lv-rws-strip" style="grid-template-columns:repeat(4,minmax(0,1fr));max-width:560px;margin:0 auto 12px;">
            ${ids.map((id, i) => {
              const c = DECK[id];
              return `
                <button type="button" class="lv-rws-mini ${i === sel ? 'is-sel-mini' : ''}" style="background:none;border:none;cursor:pointer;" data-hh="${i}">
                  <img src="${c.img}" alt="${c.name}"/>
                  <div class="lv-rws-cap">${c.name}</div>
                </button>
              `;
            }).join('')}
          </div>
          <div class="lv-caption-box gold-glow">
            <strong>🔍 ${card.name} 里的隐藏希望彩蛋：${card.hotspots[0] ? card.hotspots[0].title : ''} / ${card.hotspots[1] ? card.hotspots[1].title : ''}</strong>
            <p>${card.visual}</p>
            <p class="muted" style="margin-top:4px;">💡 破局行动：${card.advice}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-hh]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-hh')); draw(); }; });
    }
    draw();
  }

  // 3. 塔罗四元素生克互动配对器 (tarot-5)
  function renderTarotElementDignity(el) {
    const combos = [
      { key: 'fw', pair: '🔥 火（权杖）+ 💨 风（宝剑）', tag: '超级助燃 · 相生加速', col: '#fb7185', desc: '点子点燃行动！创意策略瞬间化为高速执行，提案谈判、创业破冰势如破竹！' },
      { key: 'we', pair: '💧 水（圣杯）+ 🪙 土（星币）', tag: '滋养显化 · 相生稳固', col: '#4fd1c5', desc: '热爱落地成真！情感共鸣化作稳固家庭，审美灵感变成实打实的资产与口碑！' },
      { key: 'fwa', pair: '🔥 火（权杖）+ 💧 水（圣杯）', tag: '水火蒸腾 · 情绪拉扯', col: '#fbbf24', desc: '一边热血想冲、一边感情犹豫，能量容易互相消耗——需要靠规划（土）或理性（风）定调！' },
      { key: 'ae', pair: '💨 风（宝剑）+ 🪙 土（星币）', tag: '理想碰现实 · 磨合成器', col: '#a78bfa', desc: '大脑构想极前卫，但现实成本与进度较慢；耐心把逻辑和预算对齐后，成果极其硬核！' }
    ];
    let sel = 0;
    function draw() {
      const c = combos[sel];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">⚗️ 点击两两元素组合，秒懂牌阵里的「元素尊贵（相生相克）」！</div>
          <div class="lv-toggle-bar">
            ${combos.map((it, i) => `<button type="button" class="lv-seg ${i === sel ? 'active gold' : ''}" data-ed="${i}">${it.pair}</button>`).join('')}
          </div>
          <div class="lv-caption-box" style="border-left:3px solid ${c.col}">
            <strong style="color:${c.col}">${c.pair} → ${c.tag}</strong>
            <p>${c.desc}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-ed]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-ed')); draw(); }; });
    }
    draw();
  }

  // 4. 22 大牌「数字三连星」经典韦特原画并排对照 (tarot-6)
  function renderTarotTriads(el) {
    const MAJOR = window.XuanXue.DATA.MAJOR_ARCANA || [];
    const groups = [
      { label: '1 · 10 · 19（掌控→顺势→发光）', ids: [1, 10, 19], note: '从魔术师掌控个人工具 → 命运之轮顺应时代浪潮 → 太阳坦荡照亮世界！' },
      { label: '2 · 11 · 20（直觉→因果→觉醒）', ids: [2, 11, 20], note: '从女祭司静听直觉 → 正义客观权衡因果 → 审判回应更高维人生召唤！' },
      { label: '6 · 15（自由选择 vs 执念锁链）', ids: [6, 15], note: '构图完全镜像！一边是阳光下自由相爱，一边是暗夜里宽松却不愿摘下的执念锁链！' },
      { label: '4 · 13（立旧秩序 vs 破旧新生）', ids: [4, 13], note: '皇帝建立稳固城墙，死神在旧秩序僵化时优雅清场，让远处朝阳升起！' }
    ];
    let sel = 0;
    function draw() {
      const g = groups[sel];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-toggle-bar">
            ${groups.map((it, i) => `<button type="button" class="lv-seg ${i === sel ? 'active gold' : ''}" data-tg="${i}">${it.label}</button>`).join('')}
          </div>
          <div class="lv-story-spread">
            ${g.ids.map((id, i) => {
              const c = MAJOR[id];
              return `
                <div class="lv-story-card">
                  <span class="tag tag-gold">编号 ${c.id} · ${c.roman}</span>
                  <img src="${c.img}" alt="${c.name}"/>
                  <strong>${c.name}</strong>
                </div>
                ${i < g.ids.length - 1 ? '<div class="lv-story-arrow">⇄</div>' : ''}
              `;
            }).join('')}
          </div>
          <p class="muted" style="text-align:center;margin-top:10px;">✨ ${g.note}</p>
        </div>
      `;
      el.querySelectorAll('[data-tg]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-tg')); draw(); }; });
    }
    draw();
  }

  // 5. 八字身强身弱「得令/得地/得势」实时打分器 (bazi-5)
  function renderBaziStrengthScorer(el) {
    let ling = true, di = false, shi = true;
    function draw() {
      const score = (ling ? 40 : 0) + (di ? 35 : 0) + (shi ? 25 : 0);
      const isStrong = score >= 50;
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">🧮 点选勾选「得令 / 得地 / 得势」，亲眼算出身强身弱与取用神方向！</div>
          <div class="lv-toggle-bar">
            <button type="button" class="lv-seg ${ling ? 'active gold' : ''}" data-sc="ling">${ling ? '✓' : '○'} 得令（月支生帮 · 40分）</button>
            <button type="button" class="lv-seg ${di ? 'active gold' : ''}" data-sc="di">${di ? '✓' : '○'} 得地（地支扎强根 · 35分）</button>
            <button type="button" class="lv-seg ${shi ? 'active gold' : ''}" data-sc="shi">${shi ? '✓' : '○'} 得势（天干有队友 · 25分）</button>
          </div>
          <div class="lv-caption-box ${isStrong ? 'gold-glow' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <strong>综合能量得分：${score} / 100 分</strong>
              <span class="tag ${isStrong ? 'tag-gold' : 'tag-east'}">${isStrong ? '偏身强（能量充沛）' : '偏身弱（需先蓄能借势）'}</span>
            </div>
            <p style="margin-top:6px;">
              ${isStrong
                ? '🎯 扶抑用神方向：喜「食伤（输出才华）、财星（变现掌控）、官杀（规则挑战）」来疏导释放能量，忌再一味补印比！'
                : '🎯 扶抑用神方向：喜「印星（学习贵人护盾）、比劫（搭档平台帮扶）」先补足底气，忌单人硬扛超负荷压力！'}
            </p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-sc]').forEach(b => {
        b.onclick = () => {
          const k = b.getAttribute('data-sc');
          if (k === 'ling') ling = !ling;
          if (k === 'di') di = !di;
          if (k === 'shi') shi = !shi;
          draw();
        };
      });
    }
    draw();
  }

  // 6. 梅花易数现场报数起卦 & 体用生克演示器 (iching-5)
  function renderMeihuaMiniCalc(el) {
    const XIANTIAN = [
      null,
      { num: 1, key: '111', name: '乾', nature: '天', el: '金', sym: '☰' },
      { num: 2, key: '110', name: '兑', nature: '泽', el: '金', sym: '☱' },
      { num: 3, key: '101', name: '离', nature: '火', el: '火', sym: '☲' },
      { num: 4, key: '100', name: '震', nature: '雷', el: '木', sym: '☳' },
      { num: 5, key: '011', name: '巽', nature: '风', el: '木', sym: '☴' },
      { num: 6, key: '010', name: '坎', nature: '水', el: '水', sym: '☵' },
      { num: 7, key: '001', name: '艮', nature: '山', el: '土', sym: '☶' },
      { num: 8, key: '000', name: '坤', nature: '地', el: '土', sym: '☷' }
    ];
    const GEN = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
    const CTRL = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };

    function judgeRel(tiEl, yongEl) {
      if (tiEl === yongEl) return { tag: '体用比和 · 吉利顺遂', col: '#4fd1c5', text: '双方五行同频默契，合作与推进非常顺畅！' };
      if (GEN[yongEl] === tiEl) return { tag: '用生体 · 大吉轻松得利！', col: '#f5d896', text: '外部资源/对方主动滋养成就我，易得贵人助力！' };
      if (CTRL[tiEl] === yongEl) return { tag: '体克用 · 主动发力可成', col: '#34d399', text: '局势在我掌控中，付出主动努力就能顺利拿下！' };
      if (GEN[tiEl] === yongEl) return { tag: '体生用 · 付出消耗偏多', col: '#fbbf24', text: '我在持续输出精力或成本，留意投入产出比。' };
      return { tag: '用克体 · 外部阻力大宜守', col: '#fb7185', text: '对方或环境压力压制我方，暂缓硬冲、换策借力更明智！' };
    }

    let n1 = 2, n2 = 7;
    function draw() {
      const upIdx = ((n1 - 1) % 8) + 1;
      const loIdx = ((n2 - 1) % 8) + 1;
      const moveYao = ((n1 + n2 - 1) % 6) + 1; // 1..6
      const upT = XIANTIAN[upIdx], loT = XIANTIAN[loIdx];
      const origHex = window.XuanXue.DATA.HEXAGRAM_BY_CODE[loT.key + upT.key];
      const ti = moveYao <= 3 ? upT : loT;
      const yong = moveYao <= 3 ? loT : upT;
      const rel = judgeRel(ti.el, yong.el);

      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">🌸 现场输入任意两个正整数，10 秒体验梅花易数「体用五行断吉凶」！</div>
          <div class="form-inline" style="justify-content:center;">
            <label>数 1（上卦）<input type="number" id="mhN1" min="1" max="999" value="${n1}" style="width:74px;"/></label>
            <label>数 2（下卦）<input type="number" id="mhN2" min="1" max="999" value="${n2}" style="width:74px;"/></label>
            <button type="button" class="btn btn-sm btn-gold" id="btnMhRand">🎲 随心报数</button>
          </div>
          <div class="lv-caption-box" style="border-left:3px solid ${rel.col}">
            <div><strong>本卦：${origHex ? `${origHex.symbol} ${origHex.fullName}` : ''}</strong> ｜ 动爻：第 ${moveYao} 爻（${moveYao <= 3 ? '下卦动' : '上卦动'}）</div>
            <div style="margin:6px 0;">
              <span class="tag tag-gold">体卦(我)：${ti.sym} ${ti.name}(${ti.el})</span>
              <span class="tag tag-east" style="margin-left:6px;">用卦(事)：${yong.sym} ${yong.name}(${yong.el})</span>
              <strong style="color:${rel.col};margin-left:8px;">→ ${rel.tag}</strong>
            </div>
            <p class="muted">${rel.text}</p>
          </div>
        </div>
      `;
      el.querySelector('#mhN1').onchange = (e) => { n1 = Math.max(1, Number(e.target.value) || 1); draw(); };
      el.querySelector('#mhN2').onchange = (e) => { n2 = Math.max(1, Number(e.target.value) || 1); draw(); };
      el.querySelector('#btnMhRand').onclick = () => {
        n1 = Math.floor(Math.random() * 48) + 1;
        n2 = Math.floor(Math.random() * 48) + 1;
        draw();
      };
    }
    draw();
  }

  // 7. 占星四大相位格局 SVG 交互几何盘 (astro-5)
  function renderAstroPatternsSvg(el) {
    const patterns = [
      { id: 'gt', name: '△ 大三角（天赋顺流）', pts: [0, 120, 240], edges: [[0,1,'#38bdf8'],[1,2,'#38bdf8'],[2,0,'#38bdf8']], desc: '三条 120° 蓝线首尾闭环，同元素能量如丝滑高速路，才华信手拈来，防安逸停步！' },
      { id: 'tsq', name: '▽ T 三角（成就引擎）', pts: [0, 180, 90], edges: [[0,1,'#fb7185'],[0,2,'#fb7185'],[1,2,'#fb7185']], desc: '两星 180° 对冲 + 顶点 90° 双刑！强大张力逼出惊人行动力，顶点行星就是封神出口！' },
      { id: 'gc', name: '❖ 大十字（抗压之王）', pts: [0, 90, 180, 270], edges: [[0,1,'#fb7185'],[1,2,'#fb7185'],[2,3,'#fb7185'],[3,0,'#fb7185'],[0,2,'#fb923c'],[1,3,'#fb923c']], desc: '四方拉扯虽辛苦，但学会统筹优先级后具备极高格局与危机掌舵力！' },
      { id: 'yod', name: '☝ 上帝手指（使命专精）', pts: [270, 60, 120], edges: [[0,1,'#34d399'],[0,2,'#34d399'],[1,2,'#38bdf8']], desc: '两道 150° 绿线精准指向顶点，常赋予独特的专精才华与命运召唤感！' }
    ];
    let sel = 1;
    function draw() {
      const p = patterns[sel];
      const cx = 115, cy = 115, r = 82;
      const xy = p.pts.map(deg => {
        const rad = (-deg * Math.PI) / 180;
        return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
      });
      el.innerHTML = `
        <div class="lv-stage lv-split">
          <svg viewBox="0 0 230 230" class="lv-svg-sm">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(227,190,116,0.28)" stroke-width="1.5"/>
            ${p.edges.map(([a, b, col]) => `<line x1="${xy[a].x}" y1="${xy[a].y}" x2="${xy[b].x}" y2="${xy[b].y}" stroke="${col}" stroke-width="2.5"/>`).join('')}
            ${xy.map((pt, i) => `<circle cx="${pt.x}" cy="${pt.y}" r="${i === p.pts.length - 1 && p.id === 'tsq' ? 10 : 7}" fill="${i === 2 && p.id === 'tsq' ? '#f5d896' : '#a78bfa'}" stroke="#fff" stroke-width="1.5"/>`).join('')}
          </svg>
          <div class="lv-detail-card">
            <div class="lv-pill-row" style="margin-bottom:10px;">
              ${patterns.map((it, i) => `<button type="button" class="lv-pill ${i === sel ? 'active' : ''}" data-ap="${i}">${it.name.split('（')[0]}</button>`).join('')}
            </div>
            <h4>${p.name}</h4>
            <p>${p.desc}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-ap]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-ap')); draw(); }; });
    }
    draw();
  }

  // 8. 风水八宅东西四命速算器 (fengshui-5)
  function renderBazhaiCalc(el) {
    let year = 1996, gender = 'f';
    const GUA_MAP = {
      1: { name: '坎卦', group: '东四命', dirs: '正北、正南、正东、东南', sq: '东南', ty: '正东', yn: '正南', fw: '正北' },
      2: { name: '坤卦', group: '西四命', dirs: '西北、西南、东北、正西', sq: '东北', ty: '正西', yn: '西北', fw: '西南' },
      3: { name: '震卦', group: '东四命', dirs: '正北、正南、正东、东南', sq: '正南', ty: '正北', yn: '东南', fw: '正东' },
      4: { name: '巽卦', group: '东四命', dirs: '正北、正南、正东、东南', sq: '正北', ty: '正南', yn: '正东', fw: '东南' },
      6: { name: '乾卦', group: '西四命', dirs: '西北、西南、东北、正西', sq: '正西', ty: '东北', yn: '西南', fw: '西北' },
      7: { name: '兑卦', group: '西四命', dirs: '西北、西南、东北、正西', sq: '西北', ty: '西南', yn: '东北', fw: '正西' },
      8: { name: '艮卦', group: '西四命', dirs: '西北、西南、东北、正西', sq: '西南', ty: '西北', yn: '正西', fw: '东北' },
      9: { name: '离卦', group: '东四命', dirs: '正北、正南、正东、东南', sq: '正东', ty: '东南', yn: '正北', fw: '正南' }
    };
    function calcGua(y, g) {
      let s = String(y).slice(-2).split('').map(Number).reduce((a, b) => a + b, 0);
      while (s > 9) s = String(s).split('').map(Number).reduce((a, b) => a + b, 0);
      let n;
      if (y < 2000) {
        n = g === 'm' ? (11 - s) : (s + 4);
      } else {
        n = g === 'm' ? (9 - s) : (s + 6);
      }
      while (n > 9) n -= 9;
      if (n <= 0) n += 9;
      if (n === 5) n = g === 'm' ? 2 : 8;
      return GUA_MAP[n] || GUA_MAP[1];
    }
    function draw() {
      const res = calcGua(year, gender);
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">🧭 10 秒算你的八宅本命卦与四大吉位（按立春年份）：</div>
          <div class="form-inline" style="justify-content:center;">
            <label>出生年份 <input type="number" id="bzYear" min="1940" max="2025" value="${year}" style="width:92px;"/></label>
            <button type="button" class="lv-seg ${gender === 'm' ? 'active gold' : ''}" data-bg="m">♂ 男生</button>
            <button type="button" class="lv-seg ${gender === 'f' ? 'active gold' : ''}" data-bg="f">♀ 女生</button>
          </div>
          <div class="lv-caption-box gold-glow">
            <div><strong>本命卦：${res.name}（${res.group}）</strong> ｜ 四大吉方：${res.dirs}</div>
            <div class="lv-pill-row" style="margin-top:8px;">
              <span class="mini-chip">🔥 生气(书房/事业)：${res.sq}</span>
              <span class="mini-chip">🌿 天医(卧室/健康)：${res.ty}</span>
              <span class="mini-chip">💞 延年(感情/人际)：${res.yn}</span>
              <span class="mini-chip">📚 伏位(静心/读书)：${res.fw}</span>
            </div>
          </div>
        </div>
      `;
      el.querySelector('#bzYear').onchange = (e) => { year = Math.min(2025, Math.max(1940, Number(e.target.value) || 1996)); draw(); };
      el.querySelectorAll('[data-bg]').forEach(b => { b.onclick = () => { gender = b.getAttribute('data-bg'); draw(); }; });
    }
    draw();
  }

  // 9. 生命灵数四大高峰年龄轴速算器 (num-5)
  function renderPinnacleTimeline(el) {
    let lp = 7;
    function draw() {
      const p1End = 36 - lp;
      const p2End = p1End + 9;
      const p3End = p2End + 9;
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">⏳ 选择你的主命数（1–9），秒出「人生四大高峰期」转折年龄轴（36 - 主命数）：</div>
          <div class="lv-pill-row" style="justify-content:center;margin-bottom:12px;">
            ${[1,2,3,4,5,6,7,8,9].map(n => `<button type="button" class="lv-pill ${n === lp ? 'active' : ''}" data-lp="${n}">${n} 号</button>`).join('')}
          </div>
          <div class="lv-visual-pills">
            <div class="lv-vpill"><span class="lv-vic">🌱</span><div><strong>第一高峰：0–${p1End} 岁</strong><small>筑基探索 · 打好底牌</small></div></div>
            <div class="lv-vpill"><span class="lv-vic">🚀</span><div><strong>第二高峰：${p1End + 1}–${p2End} 岁</strong><small>事业冲刺 · 独立破局</small></div></div>
            <div class="lv-vpill"><span class="lv-vic">👑</span><div><strong>第三高峰：${p2End + 1}–${p3End} 岁</strong><small>成熟收获 · 格局高光</small></div></div>
            <div class="lv-vpill"><span class="lv-vic">✧</span><div><strong>第四高峰：${p3End + 1} 岁以后</strong><small>智慧大成 · 圆满传承</small></div></div>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-lp]').forEach(b => { b.onclick = () => { lp = Number(b.getAttribute('data-lp')); draw(); }; });
    }
    draw();
  }

  // 10. 卢恩五符奥丁十字阵交互演示 (runes-6)
  function renderOdinCrossDemo(el) {
    const slots = [
      { id: 'top', pos: '上 · 可控助力', g: 'ᛖ', name: 'Ehwaz 双马', desc: '你手握的最大外援与默契搭档优势！' },
      { id: 'left', pos: '左 · 过去根源', g: 'ᚲ', name: 'Kenaz 火炬', desc: '前期积累的扎实专业技艺与灵感火种。' },
      { id: 'mid', pos: '中 · 核心现状', g: 'ᚾ', name: 'Nauthiz 刚需', desc: '眼下资源受限，倒逼砍掉多余分支极度聚焦！' },
      { id: 'right', pos: '右 · 清晰结局', g: 'ᛃ', name: 'Jera 丰收', desc: '按季耕耘后水到渠成的丰厚自然回报！' },
      { id: 'bot', pos: '下 · 客观底盘', g: 'ᛇ', name: 'Eihwaz 紫杉', desc: '短期难变的大环境现实，需靠柔韧耐力穿越。' }
    ];
    let sel = 'mid';
    function draw() {
      const cur = slots.find(s => s.id === sel);
      el.innerHTML = `
        <div class="lv-stage lv-split">
          <div class="lv-odin-cross">
            <div></div>
            <button type="button" class="lv-oc-cell ${sel === 'top' ? 'active' : ''}" data-oc="top"><span>ᛖ</span><small>上·助力</small></button>
            <div></div>
            <button type="button" class="lv-oc-cell ${sel === 'left' ? 'active' : ''}" data-oc="left"><span>ᚲ</span><small>左·根源</small></button>
            <button type="button" class="lv-oc-cell ${sel === 'mid' ? 'active' : ''}" data-oc="mid"><span>ᚾ</span><small>中·现状</small></button>
            <button type="button" class="lv-oc-cell ${sel === 'right' ? 'active' : ''}" data-oc="right"><span>ᛃ</span><small>右·结局</small></button>
            <div></div>
            <button type="button" class="lv-oc-cell ${sel === 'bot' ? 'active' : ''}" data-oc="bot"><span>ᛇ</span><small>下·底盘</small></button>
            <div></div>
          </div>
          <div class="lv-detail-card">
            <div class="lv-badge">点击五符十字任意位置读解阵法结构</div>
            <h4>${cur.pos} · ${cur.g} ${cur.name}</h4>
            <p>${cur.desc}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-oc]').forEach(b => { b.onclick = () => { sel = b.getAttribute('data-oc'); draw(); }; });
    }
    draw();
  }

  // 11. 经典韦特 14 张全花色互动逐阶画廊（tarot-7 权杖 / tarot-8 圣杯 / tarot-9 宝剑 / tarot-10 星币）
  function makeSuit14Gallery(suitKey, title) {
    return function (el) {
      const MINOR = (window.XuanXue.DATA.MINOR_ARCANA || []).filter(c => c.suit === suitKey);
      if (!MINOR.length) return;
      let picked = MINOR[0];
      function draw() {
        el.innerHTML = `
          <div class="lv-stage">
            <div class="lv-hint">${title} — 点击任意一张经典 1909 韦特原画，对照 1–10 演进与宫廷四将细节：</div>
            <div class="lv-suit14-grid">
              ${MINOR.map(c => `
                <button type="button" class="lv-suit14-tile ${picked.id === c.id ? 'active' : ''}" data-s14="${c.id}">
                  <img src="${c.img}" alt="${c.name}" loading="lazy"/>
                  <span>${c.name.replace(/权杖|圣杯|宝剑|星币/, '')}</span>
                </button>
              `).join('')}
            </div>
            <div class="lv-caption-box gold-glow" style="margin-top:14px;">
              <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;">
                <img src="${picked.img}" alt="${picked.name}" style="width:76px;border-radius:8px;border:1.5px solid #e3be74;"/>
                <div style="flex:1;min-width:210px;">
                  <strong>${picked.suitIcon} ${picked.name}（${picked.en} · ${picked.astro}）</strong>
                  <p style="margin:4px 0;"><strong>正位：</strong>${picked.upright.join(' · ')} ｜ <strong style="color:#fb7185;">逆位：</strong>${picked.reversed.join(' · ')}</p>
                  <p class="muted" style="font-size:0.84rem;margin:2px 0;">👁 画面精解：${picked.visual}</p>
                  <p class="muted" style="font-size:0.84rem;margin:2px 0;">💡 行动建议：${picked.advice}</p>
                </div>
              </div>
            </div>
          </div>
        `;
        el.querySelectorAll('[data-s14]').forEach(b => {
          b.onclick = () => { picked = MINOR.find(x => x.id === Number(b.getAttribute('data-s14'))) || MINOR[0]; draw(); };
        });
      }
      draw();
    };
  }

  // 12. 塔罗逆位三态动态诊断台 (tarot-11)
  function renderTarotReversedLab(el) {
    const DECK = window.XuanXue.DATA.FULL_TAROT_DECK || [];
    const samples = [
      { id: 31, name: '权杖十（逆位）', mode: '能量过载/被迫松手', up: '独自咬牙扛下十根重担', rev: '终于撑不住选择卸货放权，或拒绝再当冤大头！', tip: '把逆位看成「减负契机」而非单纯倒霉！' },
      { id: 16, name: '高塔（逆位）', mode: '能量延迟/内压抗拒', up: '外界突发剧变拆掉旧壳', rev: '明知旧结构已松动却死死硬扛延迟爆发，宜主动拆改！', tip: '主动变革远比被动崩盘体面十倍！' },
      { id: 67, name: '星币四（逆位）', mode: '过度收缩 ↔ 失控松手', up: '死攥金币极度抠门怕流失', rev: '要么开始舍得投入流通，要么走向月光挥霍失控！', tip: '一定要结合问卜者当下现状判断是哪一端！' },
      { id: 19, name: '太阳（逆位）', mode: '能量受阻/内在收敛', up: '坦荡耀眼、万众瞩目成功', rev: '并非彻底失败，而是暂时云层遮日、自信略低或喜讯稍延迟！', tip: '大吉牌逆位大多只是打折或延后，绝别恐吓自己！' }
    ];
    let sel = 0;
    function draw() {
      const s = samples[sel];
      const card = DECK[s.id];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">🙃 告别机械把逆位翻译成「反义词大凶」！点击切换 4 张经典韦特牌体验「逆位三态诊断」：</div>
          <div class="lv-toggle-bar">
            ${samples.map((it, i) => `<button type="button" class="lv-seg ${i === sel ? 'active gold' : ''}" data-rv="${i}">${it.name}</button>`).join('')}
          </div>
          <div class="lv-caption-box gold-glow">
            <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;">
              ${card ? `<img src="${card.img}" alt="${card.name}" class="is-rot-180" style="width:74px;border-radius:8px;border:1.5px solid #fb7185;"/>` : ''}
              <div style="flex:1;min-width:210px;">
                <span class="tag tag-west">逆位类型：${s.mode}</span>
                <p style="margin:6px 0 3px;"><strong>正位常态：</strong>${s.up}</p>
                <p style="margin:3px 0;"><strong>逆位真解：</strong>${s.rev}</p>
                <p class="muted" style="font-size:0.84rem;margin-top:4px;">✦ 实战金律：${s.tip}</p>
              </div>
            </div>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-rv]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-rv')); draw(); }; });
    }
    draw();
  }

  // 13. 紫微四化（禄权科忌）动态联动演示台 (ziwei-7..13)
  function renderZiweiSihuaSim(el) {
    const items = [
      { k: 'lu', badge: '🟢 化禄 · 机遇与顺流', col: '#34d399', palace: '落财帛/官禄/迁移', desc: '代表源头活水、好人缘、自然变现与轻松机会——顺着化禄宫位主动发力，事半功倍！', twist: '反面提醒：双禄太旺易安逸贪多，忌把顺风红利误当永恒能力！' },
      { k: 'quan', badge: '🔥 化权 · 掌权与魄力', col: '#f59e0b', palace: '落命宫/官禄/田宅', desc: '代表专业话语权、独当一面、雷厉风行拿结果——最利竞聘晋升、谈判主导与硬核创业！', twist: '反面提醒：化权落夫妻或交友易显强势控制，学会刚柔并济！' },
      { k: 'ke', badge: '💎 化科 · 贵人与口碑', col: '#38bdf8', palace: '落命宫/迁移/福德', desc: '第一解厄救星！代表好名声、考试考证、专业背书与危机时恰巧伸手拉一把的贵人！', twist: '反面提醒：化科重体面爱惜羽毛，关键决策别因太要面子犹豫错失良机！' },
      { k: 'ji', badge: '⚡ 化忌 · 执念与风控口', col: '#fb7185', palace: '落交友/疾厄/财帛', desc: '绝非宿命诅咒，而是「最在意、最容易漏水或纠结的短板提示器」——看清化忌在哪个宫，就用铁律锁死那个坑！', twist: '反面进阶：化忌落官禄/田宅反而能让人极度专精死磕，越沉淀越成专家！' }
    ];
    let sel = 0;
    function draw() {
      const it = items[sel];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">✦ 点击切换紫微「禄・权・科・忌」四化引擎，看懂本命/大限/流年能量流向：</div>
          <div class="lv-toggle-bar">
            ${items.map((x, i) => `<button type="button" class="lv-seg ${i === sel ? 'active gold' : ''}" data-sh="${i}">${x.badge.split(' · ')[0]}</button>`).join('')}
          </div>
          <div class="lv-caption-box" style="border-left:3px solid ${it.col}">
            <strong style="color:${it.col}">${it.badge}（常见高频：${it.palace}）</strong>
            <p style="margin:6px 0;">${it.desc}</p>
            <p class="muted" style="font-size:0.84rem;">🔄 举一反三：${it.twist}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-sh]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-sh')); draw(); }; });
    }
    draw();
  }

  // 14. 地支四墓库 & 十二长生速查交互台 (bazi-7..13)
  function renderBaziTreasuryLab(el) {
    const tombs = [
      { zhi: '辰（水库）', el: '藏戊土·乙木·癸水', clash: '戌土冲开', meaning: '财/官/印为水者：藏智慧现金流与大格局资源，逢戌冲主大流动！' },
      { zhi: '戌（火库）', el: '藏戊土·辛金·丁火', clash: '辰土冲开', meaning: '财/官/印为火者：藏曝光名声、能源科技与爆发热钱，身强逢辰冲大发！' },
      { zhi: '丑（金库）', el: '藏己土·癸水·辛金', clash: '未土冲开', meaning: '财/官/印为金者：藏金融制度、硬核资产与精密技艺，逢未冲现真金！' },
      { zhi: '未（木库）', el: '藏己土·丁火·乙木', clash: '丑土冲开', meaning: '财/官/印为木者：藏文创教育、人脉生态与成长股，逢丑冲破土变现！' }
    ];
    let sel = 0;
    function draw() {
      const t = tombs[sel];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">🏛 点击四墓库（辰戌丑未），秒懂地支「藏干底牌」与「身强/身弱逢冲」举一反三规律：</div>
          <div class="lv-toggle-bar">
            ${tombs.map((x, i) => `<button type="button" class="lv-seg ${i === sel ? 'active gold' : ''}" data-tb="${i}">${x.zhi}</button>`).join('')}
          </div>
          <div class="lv-caption-box gold-glow">
            <strong>${t.zhi} · ${t.el}</strong> <span class="tag tag-east" style="margin-left:6px;">逢 ${t.clash}</span>
            <p style="margin:6px 0;">${t.meaning}</p>
            <p class="muted" style="font-size:0.84rem;">🔄 强弱反转铁律：日主身强逢冲库＝开财门/资源跃迁；日主极弱逢冲库＝严防资金链透支与盲目扩张！</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-tb]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-tb')); draw(); }; });
    }
    draw();
  }

  // 15. 玄空飞星九宫五行调和速查台 (fengshui-7..13)
  function renderFlyingStarsLab(el) {
    const stars = [
      { num: '一白贪狼（水）', kind: '吉 · 桃花贵人', action: '宜亮宜动！适合设客厅会客区、水培绿植或蓝色饰品激活人缘。', col: '#38bdf8' },
      { num: '四绿文曲（木）', kind: '吉 · 学业创意', action: '宜作书房/创作角！配 4 枝清爽水培富贵竹（水生木）助心流专注。', col: '#34d399' },
      { num: '八白/九紫（土/火）', kind: '大吉 · 当旺财喜', action: '九运当令旺星！保持极其整洁明亮、高频活动与暖光，旺事业与喜庆。', col: '#f5d896' },
      { num: '五黄廉贞（土）', kind: '凶 · 宜静忌动', action: '严禁敲墙钻孔动土、忌堆大红燥火！用白色/浅灰/圆润金属（金泄土）静音化解。', col: '#fb7185' },
      { num: '三碧禄存（木）', kind: '平凶 · 防口舌', action: '易生焦躁拌嘴！放暖黄落地灯、暖色抱枕（木生火泄木）瞬间降温缓和。', col: '#fbbf24' }
    ];
    let sel = 0;
    function draw() {
      const s = stars[sel];
      el.innerHTML = `
        <div class="lv-stage">
          <div class="lv-hint">🧭 点击九宫流年核心飞星，掌握「吉方宜动、凶方宜静泄」的五行软装调和法：</div>
          <div class="lv-toggle-bar">
            ${stars.map((x, i) => `<button type="button" class="lv-seg ${i === sel ? 'active gold' : ''}" data-fs="${i}">${x.num.split('（')[0]}</button>`).join('')}
          </div>
          <div class="lv-caption-box" style="border-left:3px solid ${s.col}">
            <strong style="color:${s.col}">${s.num} · ${s.kind}</strong>
            <p style="margin:6px 0 0;">${s.action}</p>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-fs]').forEach(b => { b.onclick = () => { sel = Number(b.getAttribute('data-fs')); draw(); }; });
    }
    draw();
  }

  // 挂接到 LessonVisuals（包裹原 mountVisual 以无缝覆盖全部 104 课！）
  const renderWands14 = makeSuit14Gallery('wands', '🔥 火元素权杖 14 张经典韦特全景');
  const renderCups14 = makeSuit14Gallery('cups', '💧 水元素圣杯 14 张经典韦特全景');
  const renderSwords14 = makeSuit14Gallery('swords', '⚔️ 风元素宝剑 14 张经典韦特全景');
  const renderPentacles14 = makeSuit14Gallery('pentacles', '🪙 土元素星币 14 张经典韦特全景');

  const ADV_MAP = {
    'tarot-4:0': renderCourt16Matrix, 'tarot-4:1': renderCourt16Matrix, 'tarot-4:2': renderCourt16Matrix, 'tarot-4:3': renderCourt16Matrix,
    'tarot-5:0': renderTarotHiddenHope, 'tarot-5:1': renderTarotHiddenHope, 'tarot-5:2': renderTarotElementDignity, 'tarot-5:3': renderTarotElementDignity,
    'tarot-6:0': renderTarotTriads, 'tarot-6:1': renderTarotTriads, 'tarot-6:2': renderTarotTriads, 'tarot-6:3': renderTarotTriads,
    'bazi-5:0': renderBaziStrengthScorer, 'bazi-5:1': renderBaziStrengthScorer,
    'iching-5:0': renderMeihuaMiniCalc, 'iching-5:1': renderMeihuaMiniCalc, 'iching-5:2': renderMeihuaMiniCalc,
    'astro-5:0': renderAstroPatternsSvg, 'astro-5:1': renderAstroPatternsSvg,
    'fengshui-5:0': renderBazhaiCalc, 'fengshui-5:1': renderBazhaiCalc, 'fengshui-5:2': renderBazhaiCalc,
    'num-5:0': renderPinnacleTimeline, 'num-5:1': renderPinnacleTimeline,
    'runes-6:0': renderOdinCrossDemo, 'runes-6:1': renderOdinCrossDemo
  };

  // 第 7–13 课整课级专属视觉教具路由（所有页均配可互动教具！）
  const LESSON_LEVEL_MAP = {
    'tarot-7': renderWands14,
    'tarot-8': renderCups14,
    'tarot-9': renderSwords14,
    'tarot-10': renderPentacles14,
    'tarot-11': renderTarotReversedLab,
    'tarot-12': renderTarotElementDignity,
    'tarot-13': renderTarotTriads,
    'bazi-7': renderBaziTreasuryLab,
    'bazi-8': renderBaziStrengthScorer,
    'bazi-9': renderBaziStrengthScorer,
    'bazi-10': renderBaziTreasuryLab,
    'bazi-11': renderBaziStrengthScorer,
    'bazi-12': renderBaziTreasuryLab,
    'bazi-13': renderBaziStrengthScorer,
    'iching-7': renderMeihuaMiniCalc,
    'iching-8': renderMeihuaMiniCalc,
    'iching-9': renderMeihuaMiniCalc,
    'iching-10': renderMeihuaMiniCalc,
    'iching-11': renderMeihuaMiniCalc,
    'iching-12': renderMeihuaMiniCalc,
    'iching-13': renderMeihuaMiniCalc,
    'ziwei-7': renderZiweiSihuaSim,
    'ziwei-8': renderZiweiSihuaSim,
    'ziwei-9': renderZiweiSihuaSim,
    'ziwei-10': renderZiweiSihuaSim,
    'ziwei-11': renderZiweiSihuaSim,
    'ziwei-12': renderZiweiSihuaSim,
    'ziwei-13': renderZiweiSihuaSim,
    'fengshui-7': renderFlyingStarsLab,
    'fengshui-8': renderFlyingStarsLab,
    'fengshui-9': renderBazhaiCalc,
    'fengshui-10': renderFlyingStarsLab,
    'fengshui-11': renderBazhaiCalc,
    'fengshui-12': renderFlyingStarsLab,
    'fengshui-13': renderFlyingStarsLab,
    'astro-7': renderAstroPatternsSvg,
    'astro-8': renderAstroPatternsSvg,
    'astro-9': renderAstroPatternsSvg,
    'astro-10': renderAstroPatternsSvg,
    'astro-11': renderAstroPatternsSvg,
    'astro-12': renderAstroPatternsSvg,
    'astro-13': renderAstroPatternsSvg,
    'num-7': renderPinnacleTimeline,
    'num-8': renderPinnacleTimeline,
    'num-9': renderPinnacleTimeline,
    'num-10': renderPinnacleTimeline,
    'num-11': renderPinnacleTimeline,
    'num-12': renderPinnacleTimeline,
    'num-13': renderPinnacleTimeline,
    'runes-7': renderOdinCrossDemo,
    'runes-8': renderOdinCrossDemo,
    'runes-9': renderOdinCrossDemo,
    'runes-10': renderOdinCrossDemo,
    'runes-11': renderOdinCrossDemo,
    'runes-12': renderOdinCrossDemo,
    'runes-13': renderOdinCrossDemo
  };

  // 动态兜底路由：每周自动扩展的新微课（如 bazi-14, tarot-14, astro-15...）自动挂载专属互动教具！
  const DISCIPLINE_DYNAMIC_POOL = {
    tarot: [renderWands14, renderCups14, renderSwords14, renderPentacles14, renderTarotReversedLab, renderTarotElementDignity, renderTarotTriads, renderCourt16Matrix],
    bazi: [renderBaziTreasuryLab, renderBaziStrengthScorer],
    iching: [renderMeihuaMiniCalc],
    ziwei: [renderZiweiSihuaSim],
    fengshui: [renderFlyingStarsLab, renderBazhaiCalc],
    astro: [renderAstroPatternsSvg],
    num: [renderPinnacleTimeline],
    runes: [renderOdinCrossDemo]
  };

  if (window.XuanXue.LessonVisuals) {
    const origMount = window.XuanXue.LessonVisuals.mountVisual;
    window.XuanXue.LessonVisuals.mountVisual = function (slot, lessonId, slideIdx) {
      const key = `${lessonId}:${slideIdx}`;
      if (ADV_MAP[key]) {
        slot.innerHTML = '';
        ADV_MAP[key](slot);
        return;
      }
      if (LESSON_LEVEL_MAP[lessonId]) {
        slot.innerHTML = '';
        LESSON_LEVEL_MAP[lessonId](slot);
        return;
      }
      const m = /^([a-z]+)-(\d+)$/.exec(String(lessonId || ''));
      if (m && Number(m[2]) >= 7 && DISCIPLINE_DYNAMIC_POOL[m[1]]) {
        const pool = DISCIPLINE_DYNAMIC_POOL[m[1]];
        const fn = pool[(Number(m[2]) + slideIdx) % pool.length];
        slot.innerHTML = '';
        fn(slot);
        return;
      }
      origMount(slot, lessonId, slideIdx);
    };
  }
})();
