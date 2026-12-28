/* ==========================================================================
   星易秘境 · 完整 78 张经典 1909 韦特塔罗工坊 & 全图鉴 (workshop/tarotStudio.js)
   升级：22大牌 + 56小牌全副 78 张真实韦特原画 + 5大经典牌阵 + 事业/感情精细详解
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.Workshops = window.XuanXue.Workshops || {};

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderTarotStudio(container) {
    const DECK = window.XuanXue.DATA.FULL_TAROT_DECK || window.XuanXue.DATA.MAJOR_ARCANA;
    const Store = window.XuanXue.Store;

    const DECK_POOLS = {
      full: { name: '完整 78 张全副韦特（推荐·专业标准）', filter: () => true },
      major: { name: '仅 22 张大阿卡纳（人生主线入门）', filter: c => c.arcana === 'major' },
      minor: { name: '仅 56 张小阿卡纳（日常细节专练）', filter: c => c.arcana === 'minor' },
      court: { name: '仅 16 张宫廷牌（人物关系专练）', filter: c => c.isCourt }
    };

    const SPREADS = {
      daily: {
        name: '每日一牌（入门）',
        desc: '聚焦今天最值得留意的内在状态与一条行动提醒。',
        slots: [{ title: '今日指引', hint: '今天最需要我看见的提醒与能量是什么？' }]
      },
      triangle: {
        name: '圣三角三牌阵（经典）',
        desc: '把过去成因、当下核心与未来趋势串成完整画面。',
        slots: [
          { title: '过去成因', hint: '是什么前期积累或习惯导致了现在的局面？' },
          { title: '当下核心', hint: '此时此刻最关键的课题或心态是什么？' },
          { title: '未来趋势/建议', hint: '顺势调整后将走向哪里，最该做什么动作？' }
        ]
      },
      choice: {
        name: '二选一决策阵（3张）',
        desc: '看清自己此刻真实心意，并横向对比选项 A 与选项 B。',
        slots: [
          { title: '此刻真实心态', hint: '抛开噪音，我内心真正渴望或顾虑的是什么？' },
          { title: '选择方案 A', hint: '如果走方案 A，大概率会收获与面对什么？' },
          { title: '选择方案 B', hint: '如果走方案 B，大概率会收获与面对什么？' }
        ]
      },
      relationship: {
        name: '关系镜像五牌阵（进阶）',
        desc: '深度拆解伴侣、挚友或合伙人之间的双边视角与隐藏卡点。',
        slots: [
          { title: '我的视角态度', hint: '我在这段关系里呈现出的姿态与期待' },
          { title: '对方视角状态', hint: '对方此刻的真实处境与看待我的方式' },
          { title: '表面互动现状', hint: '外在呈现的沟通温度与相处节奏' },
          { title: '潜藏卡点/核心联结', hint: '双方还没说出口的关键障碍或深层羁绊' },
          { title: '破冰与未来建议', hint: '未来 3 个月最有效的沟通与相处动作' }
        ]
      },
      pentagram: {
        name: '事业/人生五芒星阵（高阶）',
        desc: '全方位扫描现状根基、竞争优势、盲区障碍、隐藏资源与90天趋势。',
        slots: [
          { title: '① 当前根基', hint: '眼下真实底盘与核心处境' },
          { title: '② 核心优势', hint: '手里最该放大的杀手锏' },
          { title: '③ 暗礁盲区', hint: '最需要提前排雷的潜在风险' },
          { title: '④ 隐藏资源', hint: '容易被忽略的贵人或借力杠杆' },
          { title: '⑤ 90天胜负手', hint: '接下来一季度最关键的落地动作' }
        ]
      }
    };

    const QUESTION_PRESETS = [
      '今天我最值得聚焦的一个行动提醒是什么？',
      '未来三个月，我在主业成长上最该突破什么盲区？',
      '面对眼前的两个选择（A 稳妥推进 vs B 跨界尝试），各自核心机会与风险是什么？',
      '我与某位重要伙伴目前沟通卡壳的核心盲区是什么，我可以怎么调整？'
    ];

    let mode = 'draw'; // 'draw' | 'gallery'
    let poolKey = 'full';
    let spreadKey = 'triangle';
    let allowReversed = true;
    let question = QUESTION_PRESETS[1];
    let drawn = [];
    let inspectCardId = null;
    let inspectSpotIdx = 0;
    let inspectReversed = false;
    let galleryFilter = 'all'; // 'all' | 'major' | 'wands' | 'cups' | 'swords' | 'pentacles' | 'court'
    let gallerySearch = '';
    let userInterpretation = '';
    let showMentorGuide = false;
    let savedNotice = '';

    function closeInspector() {
      inspectCardId = null;
      const existing = document.getElementById('rwsModalPortal');
      if (existing) existing.remove();
      document.removeEventListener('keydown', onEscClose);
    }

    function onEscClose(e) {
      if (e.key === 'Escape') closeInspector();
    }

    function syncInspectorPortal() {
      const existing = document.getElementById('rwsModalPortal');
      if (existing) existing.remove();
      document.removeEventListener('keydown', onEscClose);

      if (inspectCardId === null) return;
      const card = DECK.find(c => c.id === inspectCardId);
      if (!card) return;
      const spots = card.hotspots || [];
      const spot = spots[inspectSpotIdx] || spots[0];

      const portal = document.createElement('div');
      portal.id = 'rwsModalPortal';
      portal.className = 'rws-modal-backdrop';
      portal.innerHTML = `
        <div class="rws-modal" role="dialog" aria-modal="true" aria-label="韦特牌画面符号探照灯">
          <div class="rws-modal-head">
            <div>
              <span class="tag tag-gold">1909 经典韦特原画 · ${card.arcana === 'major' ? '大阿卡纳' : `小阿卡纳 · ${card.suitName}`} · ${card.astro || `${card.element}元素`}</span>
              <h3 style="margin:4px 0 0;">${card.roman} ${card.name} · ${card.en}</h3>
            </div>
            <button type="button" class="btn btn-sm btn-ghost" id="btnCloseInspect">✕ 关闭 (Esc)</button>
          </div>
          <div class="rws-modal-body">
            <div class="rws-inspect-left">
              <div class="lv-rws-hotspot-frame large ${inspectReversed ? 'is-rev-frame' : ''}">
                <img src="${card.img}" alt="${card.name}" class="${inspectReversed ? 'is-rot-180' : ''}"/>
                ${!inspectReversed ? spots.map((hs, i) => `
                  <button type="button" class="rws-pin ${i === inspectSpotIdx ? 'active' : ''}" style="left:${hs.x}%;top:${hs.y}%;" data-mspot="${i}" title="${hs.title}">
                    <span>${i + 1}</span>
                  </button>
                `).join('') : ''}
              </div>
              <div style="text-align:center;margin-top:10px;">
                <button type="button" class="btn btn-sm btn-ghost" id="btnModalFlip">🔄 切换为${inspectReversed ? '正位（看符号光点）' : '逆位视图'}</button>
              </div>
            </div>
            <div class="rws-inspect-right">
              ${spot ? `
                <div class="lv-spot-card">
                  <div class="lv-badge">🔍 画面视觉符号 ${inspectSpotIdx + 1}/${spots.length}：${spot.title}</div>
                  <p style="margin-top:6px;">${spot.meaning}</p>
                </div>
                <div class="lv-spot-tabs" style="margin:8px 0 12px;">
                  ${spots.map((hs, i) => `
                    <button type="button" class="lv-pill ${i === inspectSpotIdx ? 'active' : ''}" data-mspot="${i}">${i + 1}. ${hs.title}</button>
                  `).join('')}
                </div>
              ` : ''}
              <div class="callout callout-gold" style="margin-top:8px;">
                <div class="callout-title">✦ 正位关键词（元素：${card.element}）</div>
                <p>${card.upright.join(' · ')}</p>
              </div>
              <div class="callout callout-warn" style="margin-top:8px;">
                <div class="callout-title">↺ 逆位转化提醒</div>
                <p>${card.reversed.join(' · ')}</p>
              </div>
              ${card.career ? `
                <div class="callout callout-jade" style="margin-top:8px;">
                  <div class="callout-title">💼 事业/财务专项 & 💞 感情/关系专项</div>
                  <p><strong>事业：</strong>${card.career}</p>
                  <p style="margin-top:4px;"><strong>感情：</strong>${card.love}</p>
                  <p style="margin-top:4px;"><strong>行动建议：</strong>${card.advice}</p>
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(portal);
      document.addEventListener('keydown', onEscClose);

      portal.onclick = (e) => { if (e.target === portal) closeInspector(); };
      portal.querySelector('#btnCloseInspect').onclick = closeInspector;
      portal.querySelectorAll('[data-mspot]').forEach(b => {
        b.onclick = () => { inspectSpotIdx = Number(b.getAttribute('data-mspot')); syncInspectorPortal(); };
      });
      portal.querySelector('#btnModalFlip').onclick = () => {
        inspectReversed = !inspectReversed;
        syncInspectorPortal();
      };
    }

    function doDraw() {
      const spread = SPREADS[spreadKey];
      const poolFn = DECK_POOLS[poolKey].filter;
      const pool = DECK.filter(poolFn);
      drawn = spread.slots.map(slot => {
        const idx = Math.floor(Math.random() * pool.length);
        const card = pool.splice(idx, 1)[0];
        const reversed = allowReversed ? Math.random() < 0.35 : false;
        return { card, reversed, flipped: false, slot };
      });
      userInterpretation = '';
      showMentorGuide = false;
      savedNotice = '';
      closeInspector();
      draw();
    }

    function synthesizeMentorReading() {
      const counts = { '火': 0, '水': 0, '风': 0, '土': 0 };
      let majorCnt = 0, courtCnt = 0;
      drawn.forEach(d => {
        counts[d.card.element] = (counts[d.card.element] || 0) + 1;
        if (d.card.arcana === 'major') majorCnt++;
        if (d.card.isCourt) courtCnt++;
      });
      const revCount = drawn.filter(d => d.reversed).length;
      const missingEls = Object.entries(counts).filter(([, c]) => c === 0).map(([k]) => k);
      const maxEl = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

      const storyParts = drawn.map(d => {
        const posText = d.reversed
          ? `【${d.card.name}·逆位】提醒留意「${d.card.reversed[0]}」或能量卡壳`
          : `【${d.card.name}·正位】呈现出「${d.card.upright.slice(0, 2).join('、')}」的顺流状态`;
        return `• 「${d.slot.title}」出现 ${posText}——${d.card.advice}`;
      });

      let balanceTip = `牌阵中「${maxEl[0]}元素」占比最高（${maxEl[1]} 张）`;
      if (majorCnt >= 2) balanceTip += `；出现 ${majorCnt} 张大阿卡纳，说明此议题触及核心价值观与重要人生节点`;
      if (courtCnt >= 2) balanceTip += `；出现 ${courtCnt} 张宫廷牌，核心变量高度聚焦在「关键人物态度与人际角色博弈」`;
      if (drawn.length > 1 && missingEls.length) {
        balanceTip += `；相对缺少「${missingEls.join('、')}」元素——`;
        if (missingEls.includes('土')) balanceTip += '提醒落地具体时间表与预算；';
        if (missingEls.includes('水')) balanceTip += '提醒照顾彼此情绪感受；';
        if (missingEls.includes('风')) balanceTip += '提醒用客观清单剥离情绪过滤；';
        if (missingEls.includes('火')) balanceTip += '提醒别观望太久，立刻迈出第一步！';
      }
      if (revCount > 0) balanceTip += ` 共 ${revCount} 张逆位牌，表示对应能量正在「向内校准或待松绑」。`;

      return { storyParts, balanceTip };
    }

    function draw() {
      const spread = SPREADS[spreadKey];
      const allFlipped = drawn.length > 0 && drawn.every(d => d.flipped);
      const mentor = allFlipped ? synthesizeMentorReading() : null;

      let contentHtml = '';

      if (mode === 'gallery') {
        let filtered = DECK.filter(c => {
          if (galleryFilter === 'major') return c.arcana === 'major';
          if (galleryFilter === 'court') return c.isCourt;
          if (['wands', 'cups', 'swords', 'pentacles'].includes(galleryFilter)) return c.suit === galleryFilter;
          return true;
        });
        if (gallerySearch.trim()) {
          const q = gallerySearch.trim().toLowerCase();
          filtered = filtered.filter(c =>
            c.name.includes(q) || c.en.toLowerCase().includes(q) ||
            c.upright.some(k => k.includes(q)) || (c.career && c.career.includes(q)) || (c.love && c.love.includes(q))
          );
        }

        const filters = [
          { k: 'all', label: `全部 ${DECK.length} 张` },
          { k: 'major', label: '✦ 大阿卡纳 (22)' },
          { k: 'wands', label: '🔥 权杖 (14)' },
          { k: 'cups', label: '💧 圣杯 (14)' },
          { k: 'swords', label: '⚔️ 宝剑 (14)' },
          { k: 'pentacles', label: '🪙 星币 (14)' },
          { k: 'court', label: '👑 16 张宫廷牌' }
        ];

        contentHtml = `
          <div class="panel fade-in">
            <div class="panel-head">
              <div>
                <h3>🖼️ 1909 经典韦特 · 完整 78 张全副原画视觉图鉴</h3>
                <p class="muted">22 大牌 + 56 小牌全量收录！点击任意一张原画打开「🔍 符号探照灯 + 事业/感情/正逆位全维精解」。</p>
              </div>
              <input type="search" id="rwsSearch" class="search-input" placeholder="搜牌名/关键词（如 权杖、事业、疗愈）..." value="${escapeHtml(gallerySearch)}"/>
            </div>

            <div class="preset-tabs" style="margin-bottom:14px;">
              ${filters.map(f => `
                <button type="button" class="btn btn-sm ${galleryFilter === f.k ? 'btn-gold' : 'btn-ghost'}" data-gf="${f.k}">${f.label}</button>
              `).join('')}
            </div>

            <div class="rws-gallery-grid">
              ${filtered.map(c => `
                <button type="button" class="rws-gallery-card" data-inspect-card="${c.id}">
                  <div class="rws-thumb-wrap">
                    <img src="${c.img}" alt="${c.name}" loading="lazy"/>
                    <span class="rws-hover-hint">🔍 符号与详析</span>
                  </div>
                  <div class="rws-gal-meta">
                    <strong>${c.name}</strong>
                    <small class="muted">${c.element} · ${c.upright[0]}</small>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      } else {
        contentHtml = `
          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>🃏 完整 78 张经典韦特 · 引导式解牌工坊</h3>
                <p class="muted">支持全副 78 张专业抽牌或专练小牌/宫廷牌，配 5 大经典牌阵与「放大看韦特画面符号」教学引导！</p>
              </div>
              <label class="toggle-inline">
                <input type="checkbox" id="chkRev" ${allowReversed ? 'checked' : ''}/>
                <span>启用正逆位（进阶）</span>
              </label>
            </div>

            <div class="form-inline" style="margin-bottom:12px;">
              <label>抽牌卡池：
                <select id="selDeckPool">
                  ${Object.entries(DECK_POOLS).map(([k, v]) => `<option value="${k}" ${k === poolKey ? 'selected' : ''}>${v.name}</option>`).join('')}
                </select>
              </label>
            </div>

            <div class="spread-tabs spread-5">
              ${Object.entries(SPREADS).map(([k, sp]) => `
                <button type="button" class="spread-tab ${k === spreadKey ? 'active' : ''}" data-spread="${k}">
                  <strong>${sp.name}</strong>
                  <span>${sp.desc}</span>
                </button>
              `).join('')}
            </div>

            <div class="question-bar">
              <label>你的赋能式提问（建议带上时间范围与可控行动）：</label>
              <input type="text" id="tarotQ" class="text-input" value="${escapeHtml(question)}" placeholder="例如：未来一个月我在某件事上最该聚焦什么？"/>
              <div class="preset-chips">
                ${QUESTION_PRESETS.map((qp, i) => `<button type="button" class="mini-chip clickable" data-qpreset="${i}">示例 ${i + 1}</button>`).join('')}
              </div>
            </div>

            <div class="action-center">
              <button type="button" class="btn btn-gold btn-lg" id="btnShuffleDraw">
                ✦ 静心洗牌并抽取「${spread.name.split('（')[0]}」
              </button>
              ${drawn.length && !allFlipped ? `<button type="button" class="btn btn-ghost" id="btnFlipAll">一键全部翻开</button>` : ''}
            </div>
          </div>

          ${drawn.length ? `
            <div class="tarot-table fade-in">
              <div class="tarot-cards-row">
                ${drawn.map((item, idx) => `
                  <div class="tarot-slot ${drawn.length >= 5 ? 'compact-slot' : ''}">
                    <div class="slot-badge">${item.slot.title}</div>
                    <div class="tarot-card-3d rws-sleeve ${drawn.length >= 5 ? 'compact-sleeve' : ''} ${item.flipped ? 'flipped' : ''}" data-flip-card="${idx}" role="button" tabindex="0" aria-label="翻开第${idx + 1}张经典韦特牌">
                      <div class="tarot-face tarot-back">
                        <div class="card-back-ornament">
                          <div class="back-sunburst">❂</div>
                          <span>✦ 经典韦特 ✦</span>
                          <small>点击翻牌</small>
                        </div>
                      </div>
                      <div class="tarot-face tarot-front rws-front ${item.reversed ? 'is-reversed' : ''}">
                        <img src="${item.card.img}" alt="${item.card.name}" class="rws-card-img"/>
                      </div>
                    </div>
                    ${item.flipped ? `
                      <div class="card-mini-info fade-in">
                        <div class="card-pos-tag ${item.reversed ? 'rev' : 'up'}">
                          ${item.card.name} · ${item.reversed ? '逆位' : '正位'}
                        </div>
                        <div class="muted" style="font-size:12px;margin-top:4px;">
                          ${(item.reversed ? item.card.reversed : item.card.upright).slice(0, 3).join(' / ')}
                        </div>
                        <button type="button" class="btn btn-sm btn-ghost" style="margin-top:8px;width:100%;" data-inspect-card="${item.card.id}">
                          🔍 放大看符号与事业/感情详析
                        </button>
                      </div>
                    ` : `<div class="muted" style="font-size:12px;text-align:center;margin-top:8px;">${item.slot.hint}</div>`}
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${allFlipped ? `
            <div class="panel fade-in" style="margin-top:20px;">
              <div class="panel-head">
                <div>
                  <h3>🎓 四步教学引导：现在轮到你当解牌师！</h3>
                  <p class="muted">点开上方任意一张韦特牌查看画面符号和事业/感情详析，再试着自己串牌解读并对照导师拆解！</p>
                </div>
              </div>

              <div class="guide-steps">
                <div class="guide-step">
                  <strong>Step 1 · 扫牌阵大结构（元素 / 大牌 / 宫廷牌比例）</strong>
                  <p class="muted">${mentor.balanceTip}</p>
                </div>
                <div class="guide-step">
                  <strong>Step 2 · 写下你自己的串牌解读与明天的一个小动作</strong>
                  <textarea id="tarotUserNote" class="textarea-input" rows="3" placeholder="试着用「因为……所以目前……因此我接下来打算……」把这几张韦特牌串起来写两句！">${escapeHtml(userInterpretation)}</textarea>
                </div>
              </div>

              <div class="action-row" style="margin-top:14px;">
                <button type="button" class="btn btn-primary" id="btnToggleMentor">
                  ${showMentorGuide ? '收起导师参考拆解' : '💡 展开「导师参考拆解」对比学习'}
                </button>
                <button type="button" class="btn btn-gold" id="btnSaveTarotJournal">📜 保存到我的实操手账 (+30 XP)</button>
              </div>
              ${savedNotice ? `<div class="save-toast">${savedNotice}</div>` : ''}

              ${showMentorGuide ? `
                <div class="callout callout-gold fade-in" style="margin-top:16px;">
                  <div class="callout-title">✦ 导师综合拆解参考</div>
                  ${mentor.storyParts.map(p => `<p style="margin:6px 0;">${p}</p>`).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}
        `;
      }

      container.innerHTML = `
        <div class="tarot-mode-bar">
          <button type="button" class="btn btn-sm ${mode === 'draw' ? 'btn-gold' : 'btn-ghost'}" data-tmode="draw">🃏 78 张全副韦特牌阵抽牌与教学解牌</button>
          <button type="button" class="btn btn-sm ${mode === 'gallery' ? 'btn-gold' : 'btn-ghost'}" data-tmode="gallery">🖼️ 完整 78 张韦特全图鉴（22大牌 + 56小牌）</button>
        </div>
        ${contentHtml}
      `;

      container.querySelectorAll('[data-tmode]').forEach(b => {
        b.onclick = () => { mode = b.getAttribute('data-tmode'); closeInspector(); draw(); };
      });
      container.querySelectorAll('[data-gf]').forEach(b => {
        b.onclick = () => { galleryFilter = b.getAttribute('data-gf'); draw(); };
      });
      container.querySelectorAll('[data-inspect-card]').forEach(b => {
        b.onclick = () => {
          inspectCardId = Number(b.getAttribute('data-inspect-card'));
          inspectSpotIdx = 0;
          inspectReversed = false;
          syncInspectorPortal();
        };
      });

      const searchEl = container.querySelector('#rwsSearch');
      if (searchEl) {
        searchEl.oninput = (e) => {
          gallerySearch = e.target.value;
          draw();
          const nf = container.querySelector('#rwsSearch');
          if (nf) { nf.focus(); nf.setSelectionRange(gallerySearch.length, gallerySearch.length); }
        };
      }

      syncInspectorPortal();

      if (mode === 'draw') {
        const poolSel = container.querySelector('#selDeckPool');
        if (poolSel) poolSel.onchange = (e) => { poolKey = e.target.value; drawn = []; draw(); };
        const chk = container.querySelector('#chkRev');
        if (chk) chk.onchange = (e) => { allowReversed = e.target.checked; };
        const qEl = container.querySelector('#tarotQ');
        if (qEl) qEl.oninput = (e) => { question = e.target.value; };
        container.querySelectorAll('[data-spread]').forEach(btn => {
          btn.onclick = () => { spreadKey = btn.getAttribute('data-spread'); drawn = []; draw(); };
        });
        container.querySelectorAll('[data-qpreset]').forEach(btn => {
          btn.onclick = () => {
            question = QUESTION_PRESETS[Number(btn.getAttribute('data-qpreset'))];
            draw();
          };
        });
        const drawBtn = container.querySelector('#btnShuffleDraw');
        if (drawBtn) drawBtn.onclick = doDraw;

        const flipAllBtn = container.querySelector('#btnFlipAll');
        if (flipAllBtn) {
          flipAllBtn.onclick = () => { drawn.forEach(d => { d.flipped = true; }); draw(); };
        }

        container.querySelectorAll('[data-flip-card]').forEach(el => {
          el.onclick = () => {
            const i = Number(el.getAttribute('data-flip-card'));
            if (!drawn[i].flipped) {
              drawn[i].flipped = true;
              draw();
            } else {
              inspectCardId = drawn[i].card.id;
              inspectSpotIdx = 0;
              inspectReversed = drawn[i].reversed;
              syncInspectorPortal();
            }
          };
        });

        const noteEl = container.querySelector('#tarotUserNote');
        if (noteEl) noteEl.oninput = (e) => { userInterpretation = e.target.value; };

        const mentorBtn = container.querySelector('#btnToggleMentor');
        if (mentorBtn) mentorBtn.onclick = () => { showMentorGuide = !showMentorGuide; draw(); };

        const saveBtn = container.querySelector('#btnSaveTarotJournal');
        if (saveBtn) {
          saveBtn.onclick = () => {
            const summary = drawn.map(d => `${d.slot.title}：${d.card.name}(${d.reversed ? '逆位' : '正位'})`).join(' ｜ ');
            Store.addJournalEntry({
              type: 'tarot',
              title: `韦特塔罗 · ${question.slice(0, 28) || '抽牌复盘'}`,
              summary,
              userNote: userInterpretation.trim() || '已完成经典 78 张韦特牌阵观察与导师拆解对照。'
            });
            savedNotice = '✓ 已存入你的「实操手账」并获得 +30 XP！随时可以在「我的档案」回看复盘。';
            draw();
          };
        }
      }
    }

    draw();
  }

  window.XuanXue.Workshops.tarot = renderTarotStudio;
})();
