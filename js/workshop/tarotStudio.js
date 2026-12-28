/* ==========================================================================
   星易秘境 · 引导式塔罗解牌工坊 (workshop/tarotStudio.js)
   特色：3D 翻牌 + 定制星辰金线 SVG 牌面 + 4步教学引导自己解牌 + 手账存档
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.Workshops = window.XuanXue.Workshops || {};

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderTarotSvg(card) {
    const elColors = { '火': '#fb7185', '水': '#38bdf8', '风': '#a78bfa', '土': '#fbbf24' };
    const col = elColors[card.element] || '#e3be74';
    // 根据不同原型渲染精致星图符号
    let centerGraphic = '';
    const id = card.id;
    if (id === 0 || id === 19) {
      centerGraphic = `<circle cx="70" cy="86" r="22" fill="none" stroke="${col}" stroke-width="1.8"/>` +
        Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30) * Math.PI / 180;
          return `<line x1="${70 + 26 * Math.cos(a)}" y1="${86 + 26 * Math.sin(a)}" x2="${70 + 36 * Math.cos(a)}" y2="${86 + 36 * Math.sin(a)}" stroke="#e3be74" stroke-width="1.4"/>`;
        }).join('') + `<circle cx="70" cy="86" r="8" fill="${col}" opacity="0.8"/>`;
    } else if (id === 2 || id === 18) {
      centerGraphic = `<path d="M 82 62 A 26 26 0 1 0 82 110 A 19 19 0 1 1 82 62 Z" fill="${col}" opacity="0.85"/>
        <circle cx="88" cy="74" r="2.5" fill="#f5d896"/><circle cx="96" cy="90" r="2" fill="#f5d896"/>
        <path d="M 32 126 Q 70 112 108 126" fill="none" stroke="#e3be74" stroke-width="1.2" opacity="0.7"/>`;
    } else if (id === 10 || id === 21) {
      centerGraphic = `<circle cx="70" cy="86" r="32" fill="none" stroke="#e3be74" stroke-width="1.8"/>
        <circle cx="70" cy="86" r="18" fill="none" stroke="${col}" stroke-width="1.2" stroke-dasharray="4 3"/>
        <line x1="38" y1="86" x2="102" y2="86" stroke="#e3be74" stroke-width="1.1"/>
        <line x1="70" y1="54" x2="70" y2="118" stroke="#e3be74" stroke-width="1.1"/>
        <circle cx="70" cy="86" r="5" fill="${col}"/>`;
    } else if (id === 17 || id === 9) {
      centerGraphic = `<polygon points="70,50 77,77 104,86 77,95 70,122 63,95 36,86 63,77" fill="none" stroke="#f5d896" stroke-width="1.8"/>
        <polygon points="70,62 74,80 92,86 74,92 70,110 66,92 48,86 66,80" fill="${col}" opacity="0.35"/>`;
    } else if (id === 11 || id === 14) {
      centerGraphic = `<line x1="70" y1="54" x2="70" y2="118" stroke="#e3be74" stroke-width="1.8"/>
        <line x1="40" y1="74" x2="100" y2="74" stroke="#e3be74" stroke-width="1.6"/>
        <path d="M 32 96 Q 42 108 52 96 Z" fill="${col}" opacity="0.75"/>
        <path d="M 88 96 Q 98 108 108 96 Z" fill="${col}" opacity="0.75"/>
        <line x1="42" y1="74" x2="42" y2="96" stroke="#e3be74" stroke-width="1"/>
        <line x1="98" y1="74" x2="98" y2="96" stroke="#e3be74" stroke-width="1"/>`;
    } else if (id === 16 || id === 13) {
      centerGraphic = `<polygon points="70,48 56,88 72,88 60,124 88,78 72,78" fill="${col}" opacity="0.85"/>
        <circle cx="70" cy="86" r="34" fill="none" stroke="#e3be74" stroke-width="1" stroke-dasharray="3 4"/>`;
    } else {
      centerGraphic = `<polygon points="70,52 100,86 70,120 40,86" fill="none" stroke="#e3be74" stroke-width="1.6"/>
        <circle cx="70" cy="86" r="18" fill="${col}" fill-opacity="0.22" stroke="${col}" stroke-width="1.5"/>
        <text x="70" y="92" text-anchor="middle" fill="#f5d896" font-size="16" font-weight="700">${card.roman}</text>`;
    }

    return `
      <svg viewBox="0 0 140 200" class="tarot-art-svg">
        <defs>
          <linearGradient id="tg_${id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#131e36"/>
            <stop offset="100%" stop-color="#090e1c"/>
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="132" height="192" rx="10" fill="url(#tg_${id})" stroke="#e3be74" stroke-width="1.4"/>
        <rect x="10" y="10" width="120" height="180" rx="6" fill="none" stroke="rgba(227,190,116,0.35)" stroke-width="1"/>
        <text x="70" y="30" text-anchor="middle" fill="#e3be74" font-size="12" letter-spacing="2">${card.roman}</text>
        ${centerGraphic}
        <text x="70" y="156" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">${card.name}</text>
        <text x="70" y="172" text-anchor="middle" fill="#94a3b8" font-size="9">${card.en}</text>
        <text x="70" y="185" text-anchor="middle" fill="${col}" font-size="9">元素：${card.element}</text>
      </svg>
    `;
  }

  function renderTarotStudio(container) {
    const ARCANA = window.XuanXue.DATA.MAJOR_ARCANA;
    const Store = window.XuanXue.Store;

    const SPREADS = {
      daily: {
        name: '每日一牌（新手首选）',
        desc: '聚焦今天最值得留意的内在状态与一条行动提醒。',
        slots: [{ title: '今日指引', hint: '今天最需要我看见的提醒与能量是什么？' }]
      },
      triangle: {
        name: '圣三角三牌阵（经典故事线）',
        desc: '把过去成因、当下核心与未来趋势串成完整画面。',
        slots: [
          { title: '过去成因', hint: '是什么前期积累或习惯导致了现在的局面？' },
          { title: '当下核心', hint: '此时此刻最关键的课题或心态是什么？' },
          { title: '未来趋势/建议', hint: '顺势调整后将走向哪里，最该做什么动作？' }
        ]
      },
      choice: {
        name: '二选一决策阵（治选择困难）',
        desc: '看清自己此刻真实心意，并横向对比选项 A 与选项 B 的发展。',
        slots: [
          { title: '我此刻的心态', hint: '抛开噪音，我内心真正渴望或顾虑的是什么？' },
          { title: '选择方案 A', hint: '如果走方案 A，大概率会收获与面对什么？' },
          { title: '选择方案 B', hint: '如果走方案 B，大概率会收获与面对什么？' }
        ]
      }
    };

    const QUESTION_PRESETS = [
      '今天我最值得聚焦的一个行动提醒是什么？',
      '未来三个月，我在主业成长上最该突破什么盲区？',
      '面对眼前的两个选择（A 稳妥推进 vs B 跨界尝试），各自核心机会与风险是什么？',
      '我和某位重要伙伴目前沟通卡壳的原因是什么，我可以怎么调整？'
    ];

    let spreadKey = 'triangle';
    let allowReversed = true;
    let question = QUESTION_PRESETS[1];
    let drawn = []; // [{ card, reversed, flipped, slot }]
    let userInterpretation = '';
    let showMentorGuide = false;
    let savedNotice = '';

    function doDraw() {
      const spread = SPREADS[spreadKey];
      const pool = ARCANA.slice();
      drawn = spread.slots.map(slot => {
        const idx = Math.floor(Math.random() * pool.length);
        const card = pool.splice(idx, 1)[0];
        const reversed = allowReversed ? Math.random() < 0.35 : false;
        return { card, reversed, flipped: false, slot };
      });
      userInterpretation = '';
      showMentorGuide = false;
      savedNotice = '';
      draw();
    }

    function synthesizeMentorReading() {
      const counts = { '火': 0, '水': 0, '风': 0, '土': 0 };
      drawn.forEach(d => { counts[d.card.element]++; });
      const revCount = drawn.filter(d => d.reversed).length;
      const missingEls = Object.entries(counts).filter(([, c]) => c === 0).map(([k]) => k);
      const maxEl = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

      const storyParts = drawn.map(d => {
        const posText = d.reversed
          ? `【${d.card.name}·逆位】提醒留意「${d.card.reversed[0]}」或内在卡壳`
          : `【${d.card.name}·正位】呈现出「${d.card.upright.slice(0, 2).join('、')}」的顺流能量`;
        return `• 在「${d.slot.title}」位置出现 ${posText}——${d.card.advice}`;
      });

      let balanceTip = `牌阵中「${maxEl[0]}元素」最突出（${maxEl[1]} 张）`;
      if (drawn.length > 1 && missingEls.length) {
        balanceTip += `，相对缺少「${missingEls.join('、')}」维度——`;
        if (missingEls.includes('土')) balanceTip += '提醒把想法落成具体时间表与预算；';
        if (missingEls.includes('水')) balanceTip += '提醒多照顾情绪感受与人际共情；';
        if (missingEls.includes('风')) balanceTip += '提醒跳出情绪做客观利弊清单；';
        if (missingEls.includes('火')) balanceTip += '提醒别想太久，先迈出最小行动第一步！';
      }
      if (revCount > 0) {
        balanceTip += ` 共有 ${revCount} 张逆位牌，代表能量正处在「向内校准或待松绑」阶段，绝非坏兆头。`;
      }

      return { storyParts, balanceTip };
    }

    function draw() {
      const spread = SPREADS[spreadKey];
      const allFlipped = drawn.length > 0 && drawn.every(d => d.flipped);
      const mentor = allFlipped ? synthesizeMentorReading() : null;

      container.innerHTML = `
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>🃏 引导式塔罗解牌工坊（不只是抽牌，更教你亲手解牌！）</h3>
              <p class="muted">遵循「赋能式提问 → 静心洗牌抽取 → 翻牌直觉练习 → 对照导师拆解」四步训练法。</p>
            </div>
            <label class="toggle-inline">
              <input type="checkbox" id="chkRev" ${allowReversed ? 'checked' : ''}/>
              <span>启用正逆位（进阶）</span>
            </label>
          </div>

          <div class="spread-tabs">
            ${Object.entries(SPREADS).map(([k, sp]) => `
              <button class="spread-tab ${k === spreadKey ? 'active' : ''}" data-spread="${k}">
                <strong>${sp.name}</strong>
                <span>${sp.desc}</span>
              </button>
            `).join('')}
          </div>

          <div class="question-bar">
            <label>你的赋能式提问（建议带上时间范围与可控行动）：</label>
            <input type="text" id="tarotQ" class="text-input" value="${escapeHtml(question)}" placeholder="例如：未来一个月我在某件事上最该聚焦什么？"/>
            <div class="preset-chips">
              ${QUESTION_PRESETS.map((qp, i) => `<button class="mini-chip clickable" data-qpreset="${i}">示例 ${i + 1}</button>`).join('')}
            </div>
          </div>

          <div class="action-center">
            <button class="btn btn-gold btn-lg" id="btnShuffleDraw">
              ✦ 静心洗牌并抽取「${spread.name.split('（')[0]}」
            </button>
            ${drawn.length && !allFlipped ? `<button class="btn btn-ghost" id="btnFlipAll">一键全部翻开</button>` : ''}
          </div>
        </div>

        ${drawn.length ? `
          <div class="tarot-table fade-in">
            <div class="tarot-cards-row">
              ${drawn.map((item, idx) => `
                <div class="tarot-slot">
                  <div class="slot-badge">${idx + 1}. ${item.slot.title}</div>
                  <div class="tarot-card-3d ${item.flipped ? 'flipped' : ''}" data-flip-card="${idx}" role="button" tabindex="0" aria-label="翻开第${idx + 1}张牌">
                    <div class="tarot-face tarot-back">
                      <div class="card-back-ornament">
                        <span>✦</span>
                        <small>点击翻牌</small>
                      </div>
                    </div>
                    <div class="tarot-face tarot-front ${item.reversed ? 'is-reversed' : ''}">
                      ${renderTarotSvg(item.card)}
                    </div>
                  </div>
                  ${item.flipped ? `
                    <div class="card-mini-info fade-in">
                      <div class="card-pos-tag ${item.reversed ? 'rev' : 'up'}">
                        ${item.card.roman} ${item.card.name} · ${item.reversed ? '逆位' : '正位'}
                      </div>
                      <div class="muted" style="font-size:12px;margin-top:4px;">
                        关键词：${(item.reversed ? item.card.reversed : item.card.upright).join(' / ')}
                      </div>
                      <p class="card-visual-hint">画面直觉：${item.card.visual}</p>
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
                <p class="muted">先试着自己把上面的牌连成 2~3 句话，再点开「导师拆解思路」对比，进步神速！</p>
              </div>
            </div>

            <div class="guide-steps">
              <div class="guide-step">
                <strong>Step 1 · 先扫牌阵能量结构</strong>
                <p class="muted">${mentor.balanceTip}</p>
              </div>
              <div class="guide-step">
                <strong>Step 2 · 写下你自己的串牌解读与明天的一个小动作</strong>
                <textarea id="tarotUserNote" class="textarea-input" rows="3" placeholder="试着用「因为……所以目前……因此我接下来打算……」把这几张牌串起来写两句！">${escapeHtml(userInterpretation)}</textarea>
              </div>
            </div>

            <div class="action-row" style="margin-top:14px;">
              <button class="btn btn-primary" id="btnToggleMentor">
                ${showMentorGuide ? '收起导师参考拆解' : '💡 展开「导师参考拆解」对比学习'}
              </button>
              <button class="btn btn-gold" id="btnSaveTarotJournal">📜 保存到我的实操手账 (+30 XP)</button>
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

      container.querySelector('#chkRev').onchange = (e) => { allowReversed = e.target.checked; };
      container.querySelector('#tarotQ').oninput = (e) => { question = e.target.value; };
      container.querySelectorAll('[data-spread]').forEach(btn => {
        btn.onclick = () => { spreadKey = btn.getAttribute('data-spread'); drawn = []; draw(); };
      });
      container.querySelectorAll('[data-qpreset]').forEach(btn => {
        btn.onclick = () => {
          question = QUESTION_PRESETS[Number(btn.getAttribute('data-qpreset'))];
          draw();
        };
      });
      container.querySelector('#btnShuffleDraw').onclick = doDraw;

      const flipAllBtn = container.querySelector('#btnFlipAll');
      if (flipAllBtn) {
        flipAllBtn.onclick = () => {
          drawn.forEach(d => { d.flipped = true; });
          draw();
        };
      }

      container.querySelectorAll('[data-flip-card]').forEach(el => {
        el.onclick = () => {
          const i = Number(el.getAttribute('data-flip-card'));
          drawn[i].flipped = true;
          draw();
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
            title: `塔罗 · ${question.slice(0, 28) || '每日抽牌复盘'}`,
            summary,
            userNote: userInterpretation.trim() || '已完成牌阵观察与导师拆解对照。'
          });
          savedNotice = '✓ 已存入你的「实操手账」并获得 +30 XP！随时可以在「我的手账」回看复盘。';
          draw();
        };
      }
    }

    draw();
  }

  window.XuanXue.Workshops.tarot = renderTarotStudio;
})();
