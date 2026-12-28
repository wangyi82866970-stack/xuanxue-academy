/* ==========================================================================
   星易秘境 · 经典 1909 韦特塔罗解牌工坊 & 全景符号图鉴 (workshop/tarotStudio.js)
   特色：真实 1909 韦特原画 + 3D 翻牌 + 画面符号探照灯 + 4步教学引导解牌
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.Workshops = window.XuanXue.Workshops || {};

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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

    let mode = 'draw'; // 'draw' | 'gallery'
    let spreadKey = 'triangle';
    let allowReversed = true;
    let question = QUESTION_PRESETS[1];
    let drawn = []; // [{ card, reversed, flipped, slot }]
    let inspectCardId = null;
    let inspectSpotIdx = 0;
    let inspectReversed = false;
    let galleryFilter = 'all'; // 'all' | 'act1' | 'act2' | 'act3'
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
      inspectCardId = null;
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
      const card = ARCANA[inspectCardId];
      const spot = card.hotspots[inspectSpotIdx] || card.hotspots[0];

      const portal = document.createElement('div');
      portal.id = 'rwsModalPortal';
      portal.className = 'rws-modal-backdrop';
      portal.innerHTML = `
        <div class="rws-modal" role="dialog" aria-modal="true" aria-label="韦特牌画面符号探照灯">
          <div class="rws-modal-head">
            <div>
              <span class="tag tag-gold">1909 经典韦特原画 · 符号探照灯</span>
              <h3 style="margin:4px 0 0;">${card.roman} ${card.name} · ${card.en}</h3>
            </div>
            <button type="button" class="btn btn-sm btn-ghost" id="btnCloseInspect">✕ 关闭 (Esc)</button>
          </div>
          <div class="rws-modal-body">
            <div class="rws-inspect-left">
              <div class="lv-rws-hotspot-frame large ${inspectReversed ? 'is-rev-frame' : ''}">
                <img src="${card.img}" alt="${card.name}" class="${inspectReversed ? 'is-rot-180' : ''}"/>
                ${!inspectReversed ? card.hotspots.map((hs, i) => `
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
              <div class="lv-spot-card">
                <div class="lv-badge">🔍 画面视觉符号 ${inspectSpotIdx + 1}/${card.hotspots.length}：${spot.title}</div>
                <p style="margin-top:6px;">${spot.meaning}</p>
              </div>
              <div class="lv-spot-tabs" style="margin:10px 0 14px;">
                ${card.hotspots.map((hs, i) => `
                  <button type="button" class="lv-pill ${i === inspectSpotIdx ? 'active' : ''}" data-mspot="${i}">${i + 1}. ${hs.title}</button>
                `).join('')}
              </div>
              <div class="callout callout-gold">
                <div class="callout-title">✦ 正位关键词（元素：${card.element}）</div>
                <p>${card.upright.join(' · ')}</p>
              </div>
              <div class="callout callout-warn">
                <div class="callout-title">↺ 逆位转化提醒</div>
                <p>${card.reversed.join(' · ')}</p>
              </div>
              <div class="callout callout-jade">
                <div class="callout-title">🧭 核心人生课题与行动建议</div>
                <p>${card.lesson} ${card.advice}</p>
              </div>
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

    function draw() {
      const spread = SPREADS[spreadKey];
      const allFlipped = drawn.length > 0 && drawn.every(d => d.flipped);
      const mentor = allFlipped ? synthesizeMentorReading() : null;

      let contentHtml = '';

      if (mode === 'gallery') {
        const filtered = galleryFilter === 'all'
          ? ARCANA
          : ARCANA.filter(c => c.act === Number(galleryFilter.replace('act', '')));

        contentHtml = `
          <div class="panel fade-in">
            <div class="panel-head">
              <div>
                <h3>🖼️ 1909 经典韦特 · 22 张大阿卡纳视觉图鉴</h3>
                <p class="muted">点击任意一张经典韦特原画，打开「🔍 画面符号探照灯」，用眼睛直接学会读牌！</p>
              </div>
              <div class="preset-tabs">
                <button class="btn btn-sm ${galleryFilter === 'all' ? 'btn-gold' : 'btn-ghost'}" data-gf="all">全部 22 张</button>
                <button class="btn btn-sm ${galleryFilter === 'act1' ? 'btn-primary' : 'btn-ghost'}" data-gf="act1">第一幕·社会(0-VII)</button>
                <button class="btn btn-sm ${galleryFilter === 'act2' ? 'btn-primary' : 'btn-ghost'}" data-gf="act2">第二幕·修炼(VIII-XIV)</button>
                <button class="btn btn-sm ${galleryFilter === 'act3' ? 'btn-primary' : 'btn-ghost'}" data-gf="act3">第三幕·觉悟(XV-XXI)</button>
              </div>
            </div>

            <div class="rws-gallery-grid">
              ${filtered.map(c => `
                <button class="rws-gallery-card" data-inspect-card="${c.id}">
                  <div class="rws-thumb-wrap">
                    <img src="${c.img}" alt="${c.name}" loading="lazy"/>
                    <span class="rws-hover-hint">🔍 点看符号</span>
                  </div>
                  <div class="rws-gal-meta">
                    <strong>${c.roman} ${c.name}</strong>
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
                <h3>🃏 经典韦特 · 引导式塔罗解牌工坊</h3>
                <p class="muted">采用 1909 帕梅拉·科尔曼·史密斯经典韦特画面，翻牌后还能点开「🔍 画面符号探照灯」边看画边学会解牌！</p>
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
                    <div class="tarot-card-3d rws-sleeve ${item.flipped ? 'flipped' : ''}" data-flip-card="${idx}" role="button" tabindex="0" aria-label="翻开第${idx + 1}张经典韦特牌">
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
                          ${item.card.roman} ${item.card.name} · ${item.reversed ? '逆位' : '正位'}
                        </div>
                        <div class="muted" style="font-size:12px;margin-top:4px;">
                          关键词：${(item.reversed ? item.card.reversed : item.card.upright).join(' / ')}
                        </div>
                        <button class="btn btn-sm btn-ghost" style="margin-top:8px;width:100%;" data-inspect-card="${item.card.id}">
                          🔍 放大看韦特画面符号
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
                  <p class="muted">先点击上方牌面的「🔍 放大看韦特画面符号」观察细节，再写下你的串牌解读，最后对照导师拆解！</p>
                </div>
              </div>

              <div class="guide-steps">
                <div class="guide-step">
                  <strong>Step 1 · 先扫牌阵能量结构</strong>
                  <p class="muted">${mentor.balanceTip}</p>
                </div>
                <div class="guide-step">
                  <strong>Step 2 · 写下你自己的串牌解读与明天的一个小动作</strong>
                  <textarea id="tarotUserNote" class="textarea-input" rows="3" placeholder="试着用「因为……所以目前……因此我接下来打算……」把这几张韦特牌串起来写两句！">${escapeHtml(userInterpretation)}</textarea>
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
      }

      container.innerHTML = `
        <div class="tarot-mode-bar">
          <button type="button" class="btn btn-sm ${mode === 'draw' ? 'btn-gold' : 'btn-ghost'}" data-tmode="draw">🃏 韦特牌阵抽牌与教学解牌</button>
          <button type="button" class="btn btn-sm ${mode === 'gallery' ? 'btn-gold' : 'btn-ghost'}" data-tmode="gallery">🖼️ 22 张经典韦特全图鉴 + 符号探照灯</button>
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
      syncInspectorPortal();

      if (mode === 'draw') {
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
          flipAllBtn.onclick = () => {
            drawn.forEach(d => { d.flipped = true; });
            draw();
          };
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
              title: `韦特塔罗 · ${question.slice(0, 28) || '每日抽牌复盘'}`,
              summary,
              userNote: userInterpretation.trim() || '已完成经典韦特牌阵观察与导师拆解对照。'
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
