#!/usr/bin/env python3
"""
星易秘境 · 每周自动内容库与练习库扩展引擎 (scripts/weekly_expand.py)
==========================================================================
功能：
  1. status     — 盘点当前八大体系课程与实战案数量，计算下一期均衡轮转目标（东1西1微课 + 东2西2实战案）
                  并输出已有标题清单，确保每周原创扩充绝不重复。
  2. register   — 幂等将新扩展包 js/data/weekly/pack-YYYY-WXX.js 注册进 index.html 与 weekly-registry.js。
  3. validate   — 使用 macOS JavaScriptCore 全量执行并校验全部 JS 脚本语法、课程顺序、测验答案、
                  案例步骤、举一反三标签及 78 张经典韦特牌索引一致性。
  4. sync-github— 仅调用插件 gh CLI 的 Git Data API 将改动原子推送至 GitHub main 并追踪 Pages 部署状态。
"""
import argparse
import base64
import datetime
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_HTML = os.path.join(ROOT, 'index.html')
REGISTRY_JS = os.path.join(ROOT, 'js', 'data', 'weekly-registry.js')
WEEKLY_DIR = os.path.join(ROOT, 'js', 'data', 'weekly')
JSC_BIN = '/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc'
GH_BIN = '/Users/wang/.gemini/config/plugins/github/skills/github/scripts/gh'
REPO = 'wangyi82866970-stack/xuanxue-academy'

EAST_DISCS = ['bazi', 'iching', 'ziwei', 'fengshui']
WEST_DISCS = ['tarot', 'astro', 'num', 'runes']


def get_index_scripts():
    html = open(INDEX_HTML, 'r', encoding='utf-8').read()
    return re.findall(r'<script src="([^"]+)"></script>', html)


def run_jsc_inspector():
    if not os.path.exists(JSC_BIN):
        raise RuntimeError(f'JavaScriptCore binary not found at {JSC_BIN}')
    scripts = get_index_scripts()
    data_scripts = [s for s in scripts if s.startswith('js/data/')]
    missing = [s for s in scripts if not os.path.exists(os.path.join(ROOT, s))]
    if missing:
        raise RuntimeError(f'Missing script files referenced in index.html: {missing}')

    harness = 'var window = { XuanXue: {} }; var globalThis = window;\n'
    for s in data_scripts:
        harness += f'\n// === {s} ===\n' + open(os.path.join(ROOT, s), 'r', encoding='utf-8').read() + '\n'

    harness += r"""
(function() {
  var D = window.XuanXue.DATA;
  var discs = D.DISCIPLINES || [];
  var deck = D.FULL_TAROT_DECK || [];
  var errors = [];
  var lessonCounts = {};
  var lessonTitles = {};
  var seenL = {};
  var totalLessons = 0;
  var transferSlides = 0;

  discs.forEach(function(d) {
    var list = D.LESSONS[d.id] || [];
    lessonCounts[d.id] = list.length;
    lessonTitles[d.id] = list.map(function(l) { return l.order + '. ' + l.title; });
    list.forEach(function(l, idx) {
      totalLessons++;
      if (seenL[l.id]) errors.push('Duplicate lesson id: ' + l.id);
      seenL[l.id] = true;
      if (l.order !== idx + 1) errors.push('Order mismatch in ' + d.id + ': ' + l.id + ' got ' + l.order + ' expected ' + (idx + 1));
      if (!l.slides || !l.slides.length) errors.push('Empty slides: ' + l.id);
      (l.slides || []).forEach(function(sl) {
        if (sl.transfer && sl.transfer.base && sl.transfer.twist) transferSlides++;
      });
      if (!l.quizzes || !l.quizzes.length) errors.push('Empty quizzes: ' + l.id);
      (l.quizzes || []).forEach(function(q) {
        if (q.type === 'choice' && (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= (q.options || []).length)) {
          errors.push('Invalid choice answer in ' + l.id + '/' + q.id);
        }
        if (q.type === 'tf' && typeof q.answer !== 'boolean') {
          errors.push('Invalid tf answer in ' + l.id + '/' + q.id);
        }
        if (q.type === 'match' && (!q.pairs || q.pairs.length < 2)) {
          errors.push('Invalid match pairs in ' + l.id + '/' + q.id);
        }
      });
    });
  });

  var cases = D.CASES || [];
  var caseCounts = {};
  var caseTitles = {};
  var seenC = {};
  var transferCases = 0;
  discs.forEach(function(d) { caseCounts[d.id] = 0; caseTitles[d.id] = []; });

  cases.forEach(function(c) {
    if (seenC[c.id]) errors.push('Duplicate case id: ' + c.id);
    seenC[c.id] = true;
    if (caseCounts[c.disciplineId] === undefined) {
      errors.push('Unknown disciplineId in case ' + c.id + ': ' + c.disciplineId);
    } else {
      caseCounts[c.disciplineId]++;
      caseTitles[c.disciplineId].push(c.title);
    }
    var hasTr = false;
    (c.steps || []).forEach(function(st, si) {
      if (st.isTransfer || (st.prompt && st.prompt.indexOf('举一反三') >= 0)) hasTr = true;
      if (typeof st.answer !== 'number' || st.answer < 0 || st.answer >= (st.options || []).length) {
        errors.push('Invalid step answer in case ' + c.id + ' step ' + si);
      }
    });
    if (hasTr) transferCases++;
    if (c.tarotIds) {
      if (c.tarotIds.length !== (c.evidence || []).length) {
        errors.push('tarotIds length mismatch in ' + c.id);
      }
      c.tarotIds.forEach(function(tid, ti) {
        if (tid !== null && !deck[tid]) {
          errors.push('Invalid tarotId ' + tid + ' in ' + c.id);
        } else if (tid !== null && deck[tid]) {
          var cname = deck[tid].name;
          var evVal = (c.evidence[ti] && c.evidence[ti].value) || '';
          var ok = evVal.indexOf(cname) >= 0 ||
            (cname.indexOf('王牌') >= 0 && evVal.indexOf(cname.replace('王牌', '一')) >= 0) ||
            (cname.indexOf('Ace') >= 0 && evVal.indexOf('一') >= 0);
          if (!ok) {
            errors.push('Card name mismatch in ' + c.id + '[' + ti + ']: deck[' + tid + ']=' + cname + ' vs ev=' + evVal);
          }
        }
      });
    }
  });

  if (deck.length !== 78) errors.push('FULL_TAROT_DECK length is ' + deck.length + ' expected 78');

  var out = {
    totalLessons: totalLessons,
    transferSlides: transferSlides,
    totalCases: cases.length,
    transferCases: transferCases,
    deckTotal: deck.length,
    hexagramsTotal: Object.keys(D.HEXAGRAM_BY_CODE || {}).length,
    lessonCounts: lessonCounts,
    caseCounts: caseCounts,
    lessonTitles: lessonTitles,
    caseTitles: caseTitles,
    weeklyPacks: (D.WEEKLY_UPDATES && D.WEEKLY_UPDATES.packs) || [],
    errors: errors
  };
  print(JSON.stringify(out));
})();
"""
    tmp_path = '/tmp/xuanxue_weekly_inspect.js'
    with open(tmp_path, 'w', encoding='utf-8') as f:
        f.write(harness)
    res = subprocess.run([JSC_BIN, tmp_path], capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f'JSC execution failed:\n{res.stderr}\n{res.stdout}')
    return json.loads(res.stdout.strip())


def check_runtime_syntax():
    scripts = get_index_scripts()
    other = [s for s in scripts if not s.startswith('js/data/')]
    errors = []
    for s in other:
        code = open(os.path.join(ROOT, s), 'r', encoding='utf-8').read()
        chk = f"try {{ new Function({code!r}); print('OK'); }} catch(e) {{ print('ERR:' + e); }}"
        tmp = '/tmp/xuanxue_syn_chk.js'
        open(tmp, 'w', encoding='utf-8').write(chk)
        r = subprocess.run([JSC_BIN, tmp], capture_output=True, text=True)
        if r.returncode != 0 or not r.stdout.strip().startswith('OK'):
            errors.append(f'{s}: {r.stdout.strip()} {r.stderr.strip()}')
    return errors


def pick_balanced_targets(info):
    lc = info['lessonCounts']
    cc = info['caseCounts']
    packs_count = len(info['weeklyPacks'])

    # 选择当前课数最少的东方 1 科 + 西方 1 科（同数时按 packs_count 轮转）
    def pick_min(order_list, counts, k):
        rotated = order_list[packs_count % len(order_list):] + order_list[:packs_count % len(order_list)]
        ranked = sorted(rotated, key=lambda d: counts.get(d, 0))
        return ranked[:k]

    next_east_lesson = pick_min(EAST_DISCS, lc, 1)[0]
    next_west_lesson = pick_min(WEST_DISCS, lc, 1)[0]
    next_east_cases = pick_min(EAST_DISCS, cc, 2)
    next_west_cases = pick_min(WEST_DISCS, cc, 2)

    iso_year, iso_week, _ = datetime.date.today().isocalendar()
    week_id = f'{iso_year}-W{iso_week:02d}'
    existing_weeks = {p.get('week') for p in info['weeklyPacks']}
    suffix = 2
    unique_week_id = week_id
    while unique_week_id in existing_weeks:
        unique_week_id = f'{week_id}-R{suffix}'
        suffix += 1

    return {
        'weekId': unique_week_id,
        'packIndex': packs_count + 1,
        'packRelPath': f'js/data/weekly/pack-{unique_week_id}.js',
        'targetLessons': [
            {
                'disciplineId': next_east_lesson,
                'tradition': 'east',
                'nextOrder': lc.get(next_east_lesson, 0) + 1,
                'nextId': f'{next_east_lesson}-{lc.get(next_east_lesson, 0) + 1}',
                'existingTitles': info['lessonTitles'].get(next_east_lesson, [])
            },
            {
                'disciplineId': next_west_lesson,
                'tradition': 'west',
                'nextOrder': lc.get(next_west_lesson, 0) + 1,
                'nextId': f'{next_west_lesson}-{lc.get(next_west_lesson, 0) + 1}',
                'existingTitles': info['lessonTitles'].get(next_west_lesson, [])
            }
        ],
        'targetCases': [
            {
                'disciplineId': d,
                'tradition': 'east',
                'count': 1,
                'suggestedId': f'case-{d}-{unique_week_id.lower()}-{i+1}',
                'existingTitles': info['caseTitles'].get(d, [])
            }
            for i, d in enumerate(next_east_cases)
        ] + [
            {
                'disciplineId': d,
                'tradition': 'west',
                'count': 1,
                'suggestedId': f'case-{d}-{unique_week_id.lower()}-{i+1}',
                'existingTitles': info['caseTitles'].get(d, [])
            }
            for i, d in enumerate(next_west_cases)
        ]
    }


def cmd_status(_args):
    info = run_jsc_inspector()
    plan = pick_balanced_targets(info)
    summary = {
        'totalLessons': info['totalLessons'],
        'totalCases': info['totalCases'],
        'transferSlides': info['transferSlides'],
        'transferCases': info['transferCases'],
        'lessonCounts': info['lessonCounts'],
        'caseCounts': info['caseCounts'],
        'weeklyPacksPublished': len(info['weeklyPacks']),
        'nextPlan': plan
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))


def cmd_validate(_args):
    info = run_jsc_inspector()
    syn_errs = check_runtime_syntax()
    imgs = [f for f in os.listdir(os.path.join(ROOT, 'assets', 'tarot')) if f.endswith('.jpg')]
    all_errs = list(info['errors']) + syn_errs
    if len(imgs) != 78:
        all_errs.append(f'Tarot images on disk: {len(imgs)} (expected 78)')

    print(f"LESSONS_TOTAL={info['totalLessons']} | TRANSFER_SLIDES={info['transferSlides']}")
    print(f"CASES_TOTAL={info['totalCases']} | TRANSFER_CASES={info['transferCases']}")
    print(f"WEEKLY_PACKS={len(info['weeklyPacks'])} | DECK={info['deckTotal']} | IMAGES={len(imgs)}")
    print(f"LESSON_COUNTS={json.dumps(info['lessonCounts'])}")
    print(f"CASE_COUNTS={json.dumps(info['caseCounts'])}")
    print(f"ERRORS_COUNT={len(all_errs)}")
    if all_errs:
        print('ERRORS:', json.dumps(all_errs, ensure_ascii=False, indent=2))
        sys.exit(1)
    print('VALIDATION_PASSED=true')


def cmd_register(args):
    rel_path = args.pack.lstrip('./')
    abs_path = os.path.join(ROOT, rel_path)
    if not os.path.exists(abs_path):
        raise SystemExit(f'Pack file does not exist: {abs_path}')

    # 1. Insert script tag into index.html idempotently before weekly-registry.js or lessonVisuals.js
    html = open(INDEX_HTML, 'r', encoding='utf-8').read()
    script_tag = f'  <script src="{rel_path}"></script>'
    if script_tag not in html:
        anchor = '  <script src="js/data/weekly-registry.js"></script>'
        if anchor in html:
            html = html.replace(anchor, f'{anchor}\n{script_tag}', 1)
        else:
            fallback = '  <!-- 教学与交互模块 -->'
            if fallback not in html:
                raise SystemExit('Could not locate script insertion anchor in index.html')
            html = html.replace(fallback, f'{script_tag}\n\n{fallback}', 1)
        open(INDEX_HTML, 'w', encoding='utf-8').write(html)
        print(f'Added script tag to index.html: {rel_path}')
    else:
        print(f'Script tag already present in index.html: {rel_path}')

    # 2. Extract added lessons & cases directly by inspecting the pack file with JSC
    pack_code = open(abs_path, 'r', encoding='utf-8').read()
    probe = f"""
var window = {{ XuanXue: {{ DATA: {{ LESSONS: {{}}, CASES: [] }} }} }};
var globalThis = window;
{pack_code}
var lessons = [];
Object.keys(window.XuanXue.DATA.LESSONS).forEach(function(did) {{
  (window.XuanXue.DATA.LESSONS[did] || []).forEach(function(l) {{
    lessons.push({{ id: l.id, disciplineId: l.disciplineId || did, order: l.order, title: l.title }});
  }});
}});
var cases = (window.XuanXue.DATA.CASES || []).map(function(c) {{
  return {{ id: c.id, disciplineId: c.disciplineId, title: c.title }};
}});
print(JSON.stringify({{ lessons: lessons, cases: cases }}));
"""
    tmp_probe = '/tmp/xuanxue_pack_probe.js'
    open(tmp_probe, 'w', encoding='utf-8').write(probe)
    pr = subprocess.run([JSC_BIN, tmp_probe], capture_output=True, text=True)
    if pr.returncode != 0:
        raise SystemExit(f'Failed to probe pack {rel_path}:\n{pr.stderr}')
    parsed = json.loads(pr.stdout.strip())

    # 3. Update js/data/weekly-registry.js idempotently
    reg_text = open(REGISTRY_JS, 'r', encoding='utf-8').read()
    # Read existing packs array via JSC
    reg_probe = f"""
var window = {{ XuanXue: {{ DATA: {{}} }} }};
var globalThis = window;
{reg_text}
print(JSON.stringify(window.XuanXue.DATA.WEEKLY_UPDATES));
"""
    tmp_reg = '/tmp/xuanxue_reg_probe.js'
    open(tmp_reg, 'w', encoding='utf-8').write(reg_probe)
    rr = subprocess.run([JSC_BIN, tmp_reg], capture_output=True, text=True)
    if rr.returncode != 0:
        raise SystemExit(f'Failed to parse weekly-registry.js:\n{rr.stderr}')
    reg_obj = json.loads(rr.stdout.strip())

    entry = {
        'week': args.week,
        'date': args.date or datetime.date.today().isoformat(),
        'title': args.title,
        'summary': args.summary,
        'file': rel_path,
        'lessons': parsed['lessons'],
        'cases': parsed['cases']
    }
    packs = [p for p in reg_obj.get('packs', []) if p.get('week') != args.week]
    packs.insert(0, entry)
    reg_obj['packs'] = packs

    new_reg = (
        "/* ==========================================================================\n"
        "   星易秘境 · 每周自动扩展包注册表 (js/data/weekly-registry.js)\n"
        "   由 scripts/weekly_expand.py 自动维护，记录每一期周更微课与多步实战案例\n"
        "   ========================================================================== */\n"
        "(function () {\n"
        "  window.XuanXue = window.XuanXue || {};\n"
        "  window.XuanXue.DATA = window.XuanXue.DATA || {};\n\n"
        f"  window.XuanXue.DATA.WEEKLY_UPDATES = {json.dumps(reg_obj, ensure_ascii=False, indent=2)};\n"
        "})();\n"
    )
    open(REGISTRY_JS, 'w', encoding='utf-8').write(new_reg)
    print(f"Registered pack {args.week}: +{len(parsed['lessons'])} lessons, +{len(parsed['cases'])} cases.")


def gh_api(endpoint, method='GET', payload=None):
    cmd = [GH_BIN, 'api', endpoint]
    if method != 'GET':
        cmd += ['-X', method]
    stdin_data = None
    if payload is not None:
        cmd += ['--input', '-']
        stdin_data = json.dumps(payload).encode('utf-8')
    r = subprocess.run(cmd, input=stdin_data, capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(f'gh api {method} {endpoint} failed: {r.stderr.decode()}')
    return json.loads(r.stdout.decode('utf-8'))


def cmd_sync_github(args):
    files = args.files
    if not files:
        raise SystemExit('Please pass --files <rel_path ...> to sync atomically to GitHub main.')
    for rel in files:
        if not os.path.exists(os.path.join(ROOT, rel)):
            raise SystemExit(f'File not found: {rel}')

    ref = gh_api(f'repos/{REPO}/git/ref/heads/main')
    base_sha = ref['object']['sha']
    base_commit = gh_api(f'repos/{REPO}/git/commits/{base_sha}')
    base_tree_sha = base_commit['tree']['sha']
    print(f'Remote main HEAD: {base_sha}')

    def upload_blob(rel_path):
        raw = open(os.path.join(ROOT, rel_path), 'rb').read()
        b64 = base64.b64encode(raw).decode('ascii')
        res = gh_api(f'repos/{REPO}/git/blobs', method='POST', payload={
            'content': b64,
            'encoding': 'base64'
        })
        mode = '100755' if rel_path.endswith('.py') or rel_path.endswith('.command') else '100644'
        return {'path': rel_path, 'mode': mode, 'type': 'blob', 'sha': res['sha']}

    with ThreadPoolExecutor(max_workers=5) as ex:
        tree_entries = list(ex.map(upload_blob, files))

    new_tree = gh_api(f'repos/{REPO}/git/trees', method='POST', payload={
        'base_tree': base_tree_sha,
        'tree': tree_entries
    })
    new_commit = gh_api(f'repos/{REPO}/git/commits', method='POST', payload={
        'message': args.message,
        'tree': new_tree['sha'],
        'parents': [base_sha]
    })
    updated = gh_api(f'repos/{REPO}/git/refs/heads/main', method='PATCH', payload={
        'sha': new_commit['sha'],
        'force': False
    })
    sha = updated['object']['sha']
    print(f'SYNCED_MAIN_SHA={sha}')
    print(f'COMMIT_URL=https://github.com/{REPO}/commit/{sha}')


def main():
    parser = argparse.ArgumentParser(description='星易秘境每周内容库与实战库自动扩展引擎')
    sub = parser.add_subparsers(dest='cmd', required=True)

    sub.add_parser('status', help='盘点题库现状并生成下期均衡扩充计划')
    sub.add_parser('validate', help='用 JavaScriptCore 全量校验课程库、实战库与前端语法')

    p_reg = sub.add_parser('register', help='注册新周更扩展包到 index.html 与 weekly-registry.js')
    p_reg.add_argument('pack', help='扩展包相对路径，如 js/data/weekly/pack-2026-W53.js')
    p_reg.add_argument('--week', required=True, help='期号，如 2026-W53')
    p_reg.add_argument('--title', required=True, help='本期扩展主题标题')
    p_reg.add_argument('--summary', required=True, help='本期扩充亮点一句话总结')
    p_reg.add_argument('--date', default='', help='发布日期 YYYY-MM-DD（默认今日）')

    p_sync = sub.add_parser('sync-github', help='原子推送指定文件至 GitHub main')
    p_sync.add_argument('--message', required=True, help='Commit message')
    p_sync.add_argument('--files', nargs='+', required=True, help='要推送的相对文件路径列表')

    args = parser.parse_args()
    if args.cmd == 'status':
        cmd_status(args)
    elif args.cmd == 'validate':
        cmd_validate(args)
    elif args.cmd == 'register':
        cmd_register(args)
    elif args.cmd == 'sync-github':
        cmd_sync_github(args)


if __name__ == '__main__':
    main()
