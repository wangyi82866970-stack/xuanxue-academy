/* ==========================================================================
   星易秘境 · 易经铜钱六爻起卦工坊 (workshop/ichingStudio.js)
   完整三枚古钱六次摇卦（6老阴 / 7少阳 / 8少阴 / 9老阳）+ 本卦/变卦/动爻教学
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.Workshops = window.XuanXue.Workshops || {};

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderIchingStudio(container) {
    const DATA = window.XuanXue.DATA;
    const HEX_BY_CODE = DATA.HEXAGRAM_BY_CODE;
    const TRIGRAM_MAP = DATA.TRIGRAM_MAP;
    const Store = window.XuanXue.Store;

    const PRESETS = [
      '近期推进新项目/副业，当下最稳妥的发力节奏是什么？',
      '与合作方或团队意见分歧，我该采取什么策略破局？',
      '面对下一步职业选择，此刻适合果断行动还是先蓄力观察？'
    ];

    let question = PRESETS[0];
    // throws: 数组最多 6 项（初爻到上爻），每项 { coins: [2|3, 2|3, 2|3], sum: 6|7|8|9 }
    let throws = [];
    let lastCoins = [3, 2, 3];
    let spinning = false;
    let userNote = '';
    let savedMsg = '';

    const yaoNames = ['初爻（起步根基）', '二爻（内在积累）', '三爻（转折考验）', '四爻（外部试探）', '五爻（核心担当）', '上爻（物极收尾）'];

    function tossOnce() {
      const coins = [0, 1, 2].map(() => (Math.random() < 0.5 ? 2 : 3));
      const sum = coins[0] + coins[1] + coins[2];
      lastCoins = coins;
      return { coins, sum };
    }

    function lineInfo(sum) {
      if (sum === 6) return { orig: 0, changed: 1, moving: true, name: '老阴 (6 · 变阳)', mark: '×' };
      if (sum === 7) return { orig: 1, changed: 1, moving: false, name: '少阳 (7 · 静)', mark: '' };
      if (sum === 8) return { orig: 0, changed: 0, moving: false, name: '少阴 (8 · 静)', mark: '' };
      return { orig: 1, changed: 0, moving: true, name: '老阳 (9 · 变阴)', mark: '○' };
    }

    function getReadingRule(movingIndices) {
      const n = movingIndices.length;
      if (n === 0) return '【0 个动爻】局面相对稳定！直接以「本卦」整体象意与行动心法为主指导。';
      if (n === 1) return `【1 个动爻：${yaoNames[movingIndices[0]]}】最经典清晰的卦象！以本卦为背景，重点聚焦该阶段转折点，并观察变卦所示趋势！`;
      if (n === 2) return `【2 个动爻】变化正在加速，重点对照本卦（现状）与变卦（演化方向），兼顾上方动爻的行动提示。`;
      return `【${n} 个动爻】外部与内部变量较多、局势快速演化！重点对比「本卦起点 → 变卦终点」的大格局转向，稳住核心初心即可。`;
    }

    function draw() {
      const isComplete = throws.length === 6;
      let origHex = null, changedHex = null, movingIndices = [];

      if (isComplete) {
        const infos = throws.map(t => lineInfo(t.sum));
        const origCode = infos.map(i => i.orig).join('');
        const chgCode = infos.map(i => i.changed).join('');
        origHex = HEX_BY_CODE[origCode];
        changedHex = HEX_BY_CODE[chgCode];
        infos.forEach((info, idx) => { if (info.moving) movingIndices.push(idx); });
      }

      container.innerHTML = `
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>🪙 易经古钱六爻起卦工坊（动态演示本卦、动爻与变卦）</h3>
              <p class="muted">正面（字）= 2，背面（花）= 3；摇 6 次从初爻垒到上爻，6/9 物极必反形成「动爻」！</p>
            </div>
            <button class="btn btn-sm btn-ghost" id="btnResetCoins">重新起卦</button>
          </div>

          <div class="question-bar">
            <label>默念你当前想理清的一件事（记住「一事不二占」心法）：</label>
            <input type="text" id="icQuestion" class="text-input" value="${escapeHtml(question)}"/>
            <div class="preset-chips">
              ${PRESETS.map((p, i) => `<button class="mini-chip clickable" data-icp="${i}">情境示例 ${i + 1}</button>`).join('')}
            </div>
          </div>

          <div class="coin-stage">
            <div class="coins-row ${spinning ? 'spinning' : ''}">
              ${lastCoins.map(v => `
                <div class="antique-coin ${v === 3 ? 'is-back' : 'is-front'}">
                  <div class="coin-hole"></div>
                  <span>${v === 2 ? '字 · 2' : '背 · 3'}</span>
                </div>
              `).join('')}
            </div>
            <div class="action-center" style="margin-top:16px;">
              ${!isComplete ? `
                <button class="btn btn-gold btn-lg" id="btnTossOne">
                  🪙 摇出第 ${throws.length + 1} 爻（${yaoNames[throws.length]}）
                </button>
                <button class="btn btn-ghost" id="btnTossAll">⚡ 一键摇满六爻</button>
              ` : `
                <span class="tag tag-gold">✦ 六爻已成！请查看下方本卦与变卦解析</span>
              `}
            </div>
          </div>

          <div class="yao-build-table">
            ${[5, 4, 3, 2, 1, 0].map(idx => {
              const t = throws[idx];
              if (!t) {
                return `
                  <div class="yao-build-row empty">
                    <span class="yb-name">${yaoNames[idx]}</span>
                    <span class="yb-bar-placeholder">待摇出...</span>
                    <span class="yb-meta muted">—</span>
                  </div>
                `;
              }
              const info = lineInfo(t.sum);
              return `
                <div class="yao-build-row ${info.moving ? 'is-moving' : ''}">
                  <span class="yb-name">${yaoNames[idx]}</span>
                  <span class="yao-bar ${info.orig ? 'yang' : 'yin'}">
                    ${info.orig ? '<i></i>' : '<i></i><i></i>'}
                  </span>
                  <span class="yb-meta">
                    ${info.name} ${info.moving ? `<strong class="move-mark">${info.mark} 动爻</strong>` : ''}
                  </span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        ${isComplete && origHex ? `
          <div class="sandbox-grid two-col fade-in" style="margin-top:20px;">
            <div class="panel">
              <div class="hex-result-head">
                <div class="hex-big-glyph">${origHex.symbol}</div>
                <div>
                  <span class="tag tag-east">本卦 · 当下现状</span>
                  <h3 style="margin:6px 0 2px;">第 ${origHex.num} 卦 · ${origHex.fullName}（${origHex.stage}）</h3>
                  <small class="muted">外卦：${TRIGRAM_MAP[origHex.upper].name}(${TRIGRAM_MAP[origHex.upper].nature}) ｜ 内卦：${TRIGRAM_MAP[origHex.lower].name}(${TRIGRAM_MAP[origHex.lower].nature})</small>
                </div>
              </div>
              <p>${origHex.summary}</p>
              <div class="callout callout-gold">
                <div class="callout-title">🧭 当下心法</div>
                <p>${origHex.advice}</p>
              </div>
            </div>

            <div class="panel">
              <div class="hex-result-head">
                <div class="hex-big-glyph">${changedHex.symbol}</div>
                <div>
                  <span class="tag tag-west">${movingIndices.length ? '变卦 · 演化趋势' : '静卦 · 局势稳定'}</span>
                  <h3 style="margin:6px 0 2px;">${movingIndices.length ? `第 ${changedHex.num} 卦 · ${changedHex.fullName}（${changedHex.stage}）` : '无动爻 · 稳守本卦'}</h3>
                  <small class="muted">${movingIndices.length ? `共 ${movingIndices.length} 个动爻推动局面转向` : '六爻皆静，当下按本卦节奏稳步推进即可'}</small>
                </div>
              </div>
              <p>${movingIndices.length ? changedHex.summary : '当六次摇卦都落于 7（少阳）或 8（少阴）时，代表核心矛盾相对稳定，不需要大幅转向。'}</p>
              <div class="callout callout-jade">
                <div class="callout-title">✨ 动爻教学断法</div>
                <p>${getReadingRule(movingIndices)}</p>
                ${movingIndices.length ? `<p style="margin-top:6px;"><strong>趋势提醒：</strong>${changedHex.advice}</p>` : ''}
              </div>
            </div>
          </div>

          <div class="panel fade-in" style="margin-top:20px;">
            <h4>📜 写下你的自我断卦感悟并存入实操手账</h4>
            <textarea id="icNote" class="textarea-input" rows="3" placeholder="结合本卦现状和变卦趋势，你打算接下来怎么微调自己的计划？">${escapeHtml(userNote)}</textarea>
            <div class="action-row" style="margin-top:12px;">
              <button class="btn btn-gold" id="btnSaveIching">📜 保存到实操手账 (+30 XP)</button>
            </div>
            ${savedMsg ? `<div class="save-toast">${savedMsg}</div>` : ''}
          </div>
        ` : ''}
      `;

      container.querySelector('#icQuestion').oninput = (e) => { question = e.target.value; };
      container.querySelectorAll('[data-icp]').forEach(btn => {
        btn.onclick = () => { question = PRESETS[Number(btn.getAttribute('data-icp'))]; draw(); };
      });
      container.querySelector('#btnResetCoins').onclick = () => {
        throws = [];
        userNote = '';
        savedMsg = '';
        draw();
      };
      const tossOneBtn = container.querySelector('#btnTossOne');
      if (tossOneBtn) {
        tossOneBtn.onclick = () => {
          spinning = true;
          draw();
          setTimeout(() => {
            spinning = false;
            throws.push(tossOnce());
            draw();
          }, 260);
        };
      }
      const tossAllBtn = container.querySelector('#btnTossAll');
      if (tossAllBtn) {
        tossAllBtn.onclick = () => {
          while (throws.length < 6) throws.push(tossOnce());
          draw();
        };
      }
      const noteEl = container.querySelector('#icNote');
      if (noteEl) noteEl.oninput = (e) => { userNote = e.target.value; };
      const saveBtn = container.querySelector('#btnSaveIching');
      if (saveBtn && origHex) {
        saveBtn.onclick = () => {
          const sumText = movingIndices.length
            ? `本卦：${origHex.fullName} → 变卦：${changedHex.fullName}（动爻：${movingIndices.map(i => `第${i + 1}爻`).join('、')}）`
            : `静卦：${origHex.fullName}（无动爻）`;
          Store.addJournalEntry({
            type: 'iching',
            title: `易经 · ${question.slice(0, 28) || '铜钱起卦复盘'}`,
            summary: sumText,
            userNote: userNote.trim() || '已完成本卦与变卦结构复盘。'
          });
          savedMsg = '✓ 已存入你的「实操手账」并获得 +30 XP！';
          draw();
        };
      }
    }

    draw();
  }

  window.XuanXue.Workshops.iching = renderIchingStudio;
})();
