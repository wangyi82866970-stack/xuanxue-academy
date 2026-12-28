/* ==========================================================================
   星易秘境 · 「你来断一断」32 道真实情境实战考场 3.0 (workshop/caseArena.js)
   升级：按八大体系精准筛选 + 支持全部 78 张经典韦特大小牌证据板渲染
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.Workshops = window.XuanXue.Workshops || {};

  const LEGACY_TAROT_MAP = {
    'case-tarot-career': [15, 12, 14],
    'case-tarot-relationship': [18, 19],
    'case-east-west-bridge': [null, 8]
  };

  function renderCaseArena(container) {
    const DATA = window.XuanXue.DATA;
    const CASES = DATA.CASES;
    const DISCS = DATA.DISCIPLINES;
    const DECK = DATA.FULL_TAROT_DECK || DATA.MAJOR_ARCANA;
    const Store = window.XuanXue.Store;

    const discMap = {};
    DISCS.forEach(d => { discMap[d.id] = d; });

    let filterKey = 'all'; // 'all' | 'east' | 'west' | disciplineId
    let activeCaseId = null;
    let stepIdx = 0;
    let answered = false;
    let selectedOpt = null;
    let correctCount = 0;
    let completionRes = null;

    function openCase(id) {
      activeCaseId = id;
      stepIdx = 0;
      answered = false;
      selectedOpt = null;
      correctCount = 0;
      completionRes = null;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      draw();
    }

    function getCaseTarotIds(c) {
      return c.tarotIds || LEGACY_TAROT_MAP[c.id] || null;
    }

    function draw() {
      const state = Store.getState();

      if (!activeCaseId) {
        const list = CASES.filter(c => {
          if (filterKey === 'all') return true;
          if (filterKey === 'east' || filterKey === 'west') return c.tradition === filterKey;
          return c.disciplineId === filterKey;
        });
        const solvedCount = Object.keys(state.completedCases).length;

        container.innerHTML = `
          <div class="panel">
            <div class="panel-head">
              <div>
                <h3>⚖️ 「你来断一断」东西方 ${CASES.length} 道深度实战断案考场</h3>
                <p class="muted">八大体系每门 4 道真实生活案例（含多步递进推理与全副韦特原画证据板），已通关 <strong>${solvedCount} / ${CASES.length}</strong> 题！</p>
              </div>
              <div class="preset-tabs">
                <button type="button" class="btn btn-sm ${filterKey === 'all' ? 'btn-gold' : 'btn-ghost'}" data-cf="all">全部 (${CASES.length})</button>
                <button type="button" class="btn btn-sm ${filterKey === 'east' ? 'btn-primary' : 'btn-ghost'}" data-cf="east">东方 (${CASES.filter(c => c.tradition === 'east').length})</button>
                <button type="button" class="btn btn-sm ${filterKey === 'west' ? 'btn-primary' : 'btn-ghost'}" data-cf="west">西方 (${CASES.filter(c => c.tradition === 'west').length})</button>
              </div>
            </div>

            <div class="preset-tabs" style="margin-bottom:14px;">
              ${DISCS.map(d => {
                const cnt = CASES.filter(c => c.disciplineId === d.id).length;
                return `<button type="button" class="mini-chip clickable ${filterKey === d.id ? 'active-chip' : ''}" data-cf="${d.id}">${d.icon} ${d.name} (${cnt})</button>`;
              }).join('')}
            </div>

            <div class="cases-grid">
              ${list.map(c => {
                const disc = discMap[c.disciplineId];
                const done = !!state.completedCases[c.id];
                const previewTarot = getCaseTarotIds(c);
                return `
                  <button type="button" class="case-card ${done ? 'is-done' : ''}" data-open-case="${c.id}">
                    <div class="case-card-top">
                      <span class="tag ${c.tradition === 'east' ? 'tag-east' : 'tag-west'}">${disc ? `${disc.icon} ${disc.name}` : ''}</span>
                      <span class="mini-chip">${done ? '✓ 已通关' : `${c.difficulty} · ${c.steps.length}步`}</span>
                    </div>
                    <h4>${c.title}</h4>
                    <p class="muted">${c.persona}</p>
                    ${previewTarot ? `
                      <div class="case-mini-rws-row">
                        ${previewTarot.filter(id => id !== null && DECK[id]).map(id => `<img src="${DECK[id].img}" alt="${DECK[id].name}" loading="lazy"/>`).join('')}
                      </div>
                    ` : ''}
                    <p class="case-preview">${c.scenario.slice(0, 68)}...</p>
                    <div class="case-cta">${done ? '再次复盘 →' : '开始多步实战断案 →'}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;

        container.querySelectorAll('[data-cf]').forEach(btn => {
          btn.onclick = () => { filterKey = btn.getAttribute('data-cf'); draw(); };
        });
        container.querySelectorAll('[data-open-case]').forEach(btn => {
          btn.onclick = () => openCase(btn.getAttribute('data-open-case'));
        });
        return;
      }

      const c = CASES.find(item => item.id === activeCaseId);
      const disc = discMap[c.disciplineId];
      const tarotIds = getCaseTarotIds(c) || [];

      if (completionRes) {
        const nextCase = CASES.find(item => !state.completedCases[item.id] && item.id !== c.id);
        container.innerHTML = `
          <div class="lesson-card complete-card fade-in">
            <div class="complete-emblem">⚖</div>
            <h2>实战断案通关！</h2>
            <p class="muted">${c.title}</p>
            <div class="complete-stats">
              <div class="stat-pill"><div class="stat-num">${correctCount}/${c.steps.length}</div><div class="stat-lbl">推理精准步数</div></div>
              <div class="stat-pill gold"><div class="stat-num">+${completionRes.xpGained} XP</div><div class="stat-lbl">获得实战经验</div></div>
            </div>
            ${completionRes.newBadges && completionRes.newBadges.length ? `
              <div class="badge-unlock-banner">
                <strong>🎉 解锁新勋章：</strong>
                ${completionRes.newBadges.map(b => `<span class="badge-chip">${b.icon} ${b.name}</span>`).join('')}
              </div>
            ` : ''}
            <div class="lesson-nav-row">
              <button type="button" class="btn btn-ghost" id="btnBackCases">← 返回全部 ${CASES.length} 道案例</button>
              ${nextCase ? `<button type="button" class="btn btn-gold" id="btnNextCase">挑战下一道：${nextCase.title.slice(0, 20)}... →</button>` : ''}
            </div>
          </div>
        `;
        container.querySelector('#btnBackCases').onclick = () => { activeCaseId = null; draw(); };
        const nBtn = container.querySelector('#btnNextCase');
        if (nBtn && nextCase) nBtn.onclick = () => openCase(nextCase.id);
        return;
      }

      const step = c.steps[stepIdx];
      const isLast = stepIdx === c.steps.length - 1;

      container.innerHTML = `
        <div class="case-workspace fade-in">
          <div class="lesson-topbar">
            <button type="button" class="btn btn-ghost btn-sm" id="btnExitCase">← 返回实战列表</button>
            <div class="lesson-meta-head">
              <span class="tag ${c.tradition === 'east' ? 'tag-east' : 'tag-west'}">${disc ? `${disc.icon} ${disc.name}` : ''}</span>
              <strong>${c.title}</strong>
            </div>
            <span class="step-pill pill-quiz">推演第 ${stepIdx + 1} / ${c.steps.length} 步</span>
          </div>

          <div class="sandbox-grid two-col" style="margin-top:16px;">
            <div class="panel">
              <h4>📋 问卜者档案与可视化证据板</h4>
              <div class="muted" style="margin-bottom:8px;">${c.persona}</div>
              <p style="line-height:1.8;">${c.scenario}</p>

              ${tarotIds.some(x => x !== null && DECK[x]) ? `
                <div class="case-rws-board">
                  ${c.evidence.map((ev, i) => {
                    const tid = tarotIds[i];
                    if (tid === null || tid === undefined || !DECK[tid]) return '';
                    const card = DECK[tid];
                    return `
                      <div class="case-rws-card">
                        <span class="mini-chip">${ev.label}</span>
                        <img src="${card.img}" alt="${card.name}"/>
                        <strong>${card.name}</strong>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : ''}

              <div class="evidence-list">
                ${c.evidence.map(ev => `
                  <div class="evidence-item">
                    <div class="ev-top">
                      <span class="ev-label">${ev.label}</span>
                      <strong>${ev.value}</strong>
                    </div>
                    <p class="muted">${ev.detail}</p>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="panel">
              <h4>🎯 请你给出专业诊断（第 ${stepIdx + 1}/${c.steps.length} 步）</h4>
              <p class="quiz-prompt" style="font-size:1.08rem;">${step.prompt}</p>

              <div class="quiz-options">
                ${step.options.map((opt, idx) => {
                  let cls = 'quiz-option';
                  if (answered) {
                    if (idx === step.answer) cls += ' correct';
                    else if (idx === selectedOpt) cls += ' wrong';
                  }
                  return `
                    <button type="button" class="${cls}" data-copt="${idx}" ${answered ? 'disabled' : ''}>
                      <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                      <span class="opt-text">${opt}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              ${answered ? `
                <div class="quiz-explanation fade-in ${selectedOpt === step.answer ? 'is-right' : 'is-wrong'}">
                  <div class="exp-head">${selectedOpt === step.answer ? '✦ 断得太准了！' : '↺ 看看导师的推理抓手：'}</div>
                  <p>${step.feedback}</p>
                </div>
                <div class="lesson-nav-row" style="justify-content:flex-end;">
                  <button type="button" class="btn btn-gold" id="btnCaseNext">
                    ${isLast ? '完成本案并领取经验 ✦' : '进入下一步深度推演 →'}
                  </button>
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `;

      container.querySelector('#btnExitCase').onclick = () => { activeCaseId = null; draw(); };
      if (!answered) {
        container.querySelectorAll('[data-copt]').forEach(btn => {
          btn.onclick = () => {
            selectedOpt = Number(btn.getAttribute('data-copt'));
            answered = true;
            if (selectedOpt === step.answer) correctCount++;
            draw();
          };
        });
      }
      const nextBtn = container.querySelector('#btnCaseNext');
      if (nextBtn) {
        nextBtn.onclick = () => {
          if (stepIdx < c.steps.length - 1) {
            stepIdx++;
            answered = false;
            selectedOpt = null;
            draw();
          } else {
            completionRes = Store.completeCase(c.id, correctCount, c.steps.length);
            if (window.XuanXue.LessonEngine && window.XuanXue.LessonEngine.burstStardust) {
              window.XuanXue.LessonEngine.burstStardust();
            }
            draw();
          }
        };
      }
    }

    draw();
  }

  window.XuanXue.Workshops.cases = renderCaseArena;
})();
