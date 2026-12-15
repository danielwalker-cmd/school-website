"""AI SEND Studio: browser behaviour snapshots (optional, for code changes).

Records what the site actually does in a real browser: search results for a set of searches and
filters, previews, preferences, copying (including when copying fails), dialogs, focus and keyboard use.
Record before a code change and after it, then compare: only the differences you intended should appear.

Needs Python 3 and Playwright:  pip install playwright  then  playwright install chromium
  python dev/browser-snapshots.py .  before.json        (record, from the website folder)
  python dev/browser-snapshots.py --compare before.json after.json
"""
import json, sys, threading, functools, http.server, socketserver

def compare(a_path, b_path):
    a, b = json.load(open(a_path, encoding="utf8")), json.load(open(b_path, encoding="utf8"))
    found = []
    def walk(x, y, path):
        if isinstance(x, dict) and isinstance(y, dict):
            for k in sorted(set(x) | set(y)): walk(x.get(k), y.get(k), path + "/" + str(k))
        elif isinstance(x, list) and isinstance(y, list) and len(x) == len(y):
            for i, (p, q) in enumerate(zip(x, y)): walk(p, q, path + "[%d]" % i)
        elif x != y:
            found.append(path); print("DIFFERENT", path, "\n  before:", json.dumps(x)[:300], "\n  after: ", json.dumps(y)[:300])
    walk(a, b, "")
    print("%d difference(s)." % len(found))
    sys.exit(1 if found else 0)

if sys.argv[1] == "--compare": compare(sys.argv[2], sys.argv[3])
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

SITE, OUT = sys.argv[1], sys.argv[2]
Handler = functools.partial(Quiet, directory=SITE)
srv = socketserver.TCPServer(("127.0.0.1", 0), Handler)
PORT = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{PORT}/index.html"

QUERIES = ["", "mwb", "pupil can't get started", "ta", "dyslexic", "lesson", "hinge questions",
           "zzz", "Mini Whiteboards", "worked examples", "social stories", "adhd"]
CATS = ["all", "literacy", "teaching", "supporting", "independence"]
FAIL_CLIPBOARD = """
Object.defineProperty(navigator, 'clipboard', {value: {writeText: () => Promise.reject(new Error('no'))}});
document.execCommand = () => false;
"""
snap, errors = {}, []

def page_with(ctx, store=None, welcomed=True, init=None):
    p = ctx.new_page()
    p.on("pageerror", lambda e: errors.append(str(e)))
    s = dict(store or {})
    if welcomed: s.setdefault("ass-welcomed", "1")
    p.add_init_script("(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded','1'); localStorage.clear();"
                      + "".join(f"localStorage.setItem({json.dumps(k)}, {json.dumps(v)});" for k, v in s.items()) + "})();")
    if init: p.add_init_script(init)
    p.goto(URL); p.wait_for_load_state("load")
    return p

def ls(p): return p.evaluate("Object.assign({}, localStorage)")
def focus_desc(p): return p.evaluate("""(() => { const a = document.activeElement; if (!a) return null;
  return a.id || [...a.attributes].filter(x => x.name.startsWith('data-') || x.name==='class').map(x => x.name+'='+x.value).join(' '); })()""")
def grid_state(p):
    return p.evaluate("""({grid: document.getElementById('grid').innerHTML, count: document.getElementById('count').textContent,
      empty: document.getElementById('empty').hidden, msg: document.getElementById('empty-msg').textContent,
      clearFilters: document.getElementById('clear-filters').hidden, filters: document.getElementById('filters').innerHTML})""")

def run(name, fn):
    try: snap[name] = fn()
    except Exception as e: snap[name] = "ERROR: " + str(e).splitlines()[0]

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(permissions=["clipboard-read", "clipboard-write"])

    # 1. Search x category x starred
    p = page_with(ctx, {"ass-stars": json.dumps(["simplify-text", "adult-prompts", "gone-id"])})
    for starred in (False, True):
        for c in CATS:
            for q in QUERIES:
                p.fill("#search", q)
                p.click(f'[data-cat="{c}"]')
                cur = p.get_attribute("#starred-filter", "aria-pressed") == "true"
                if cur != starred: p.click("#starred-filter")
                snap[f"search|{starred}|{c}|{q}"] = grid_state(p)
    p.close()

    # 2. Early preferences
    for look, size in [(None, None), ("buff", "large"), ("light", "xl"), ("bogus", "huge"), ('"buff"', "default"), ("dark", "xl")]:
        st = {}
        if look is not None: st["ass-look"] = look
        if size is not None: st["ass-size"] = size
        p = page_with(ctx, st)
        snap[f"prefs-early|{look}|{size}"] = p.evaluate("[document.documentElement.dataset.look, document.documentElement.dataset.size]")
        p.close()

    # 3. Preferences dialog
    def prefs():
        p = page_with(ctx, {"ass-look": "buff", "ass-size": "large", "ass-stars": json.dumps(["simplify-text"]), "ass-recent": json.dumps(["vocabulary-mat"])})
        r = {}
        p.click(".settings-btn")
        r["options"] = p.evaluate("document.querySelector('#prefs .panel-body').innerHTML.replace(/ checked=\"\"/g,'')")
        r["checked"] = p.evaluate("[...document.querySelectorAll('#prefs input:checked')].map(i => i.name+'='+i.value)")
        r["focus_open"] = focus_desc(p)
        p.check('input[name="size"][value="xl"]'); p.check('input[name="look"][value="dark"]')
        r["after_change"] = [ls(p), p.evaluate("[document.documentElement.dataset.look, document.documentElement.dataset.size]"), p.text_content("#announce")]
        p.click('[data-clear="stars"] [data-clear-start]')
        r["confirm_text"] = p.text_content('[data-clear="stars"] .confirm-text'); r["focus_confirm"] = focus_desc(p)
        p.click('[data-clear="stars"] [data-clear-confirm]')
        r["after_clear_stars"] = [ls(p).get("ass-stars"), focus_desc(p)]
        p.click('[data-clear="recent"] [data-clear-start]'); p.click('[data-clear="recent"] [data-clear-cancel]')
        r["after_cancel"] = [ls(p).get("ass-recent"), focus_desc(p)]
        p.click('[data-clear="stars"] [data-clear-start]'); p.wait_for_timeout(150)
        r["announce_none"] = p.text_content("#announce")
        p.click("#reset-prefs")
        r["after_reset"] = [ls(p), p.evaluate("[document.documentElement.dataset.look, document.documentElement.dataset.size]")]
        p.mouse.click(5, 5)  # backdrop
        p.wait_for_timeout(450)
        r["backdrop_closed"] = p.evaluate("!document.getElementById('prefs').open"); r["focus_after"] = focus_desc(p)
        p.close(); return r
    run("prefs-dialog", prefs)

    # 4. Copy success
    def copy_ok():
        p = page_with(ctx); r = {}
        p.click('[data-copy="simplify-text"]'); p.wait_for_timeout(200)
        r["dialog"] = p.evaluate("document.getElementById('copied').open"); r["focus"] = focus_desc(p)
        r["label"] = p.text_content('#card-simplify-text .lbl')
        r["clip"] = p.evaluate("navigator.clipboard.readText()")[:60]
        r["recent"] = [ls(p).get("ass-recent"), p.inner_html("#recent-list"), p.evaluate("document.getElementById('recent').hidden")]
        p.click("#copied .copied-stay"); p.wait_for_timeout(450)
        r["focus_after"] = focus_desc(p)
        p.click('#recent-list [data-copy="simplify-text"]'); p.wait_for_timeout(200)
        r["recent_btn_class"] = p.get_attribute('#recent-list [data-copy="simplify-text"]', "class")
        p.keyboard.press("Escape"); p.wait_for_timeout(450); r["focus_after_recent"] = focus_desc(p)
        p.click('[data-open="tools-drawer"]'); p.click('[data-tool-copy="support|add-word-bank"]'); p.wait_for_timeout(200)
        r["tool_btn"] = p.inner_html('[data-tool-copy="support|add-word-bank"]'); r["tool_dialog"] = p.evaluate("document.getElementById('copied').open")
        r["tool_clip"] = p.evaluate("navigator.clipboard.readText()")[:60]
        r["recent_after_tool"] = ls(p).get("ass-recent")
        p.close(); return r
    run("copy-ok", copy_ok)

    def recent_limit():
        p = page_with(ctx)
        for pid in ["simplify-text", "vocabulary-mat", "adult-prompts", "break-down-task", "lesson-briefing", "vocabulary-mat"]:
            p.click(f'#grid [data-copy="{pid}"]'); p.wait_for_timeout(120); p.keyboard.press("Escape"); p.wait_for_timeout(450)
        r = ls(p).get("ass-recent"); p.close(); return r
    run("recent-limit", recent_limit)

    # 5. Copy failure
    def copy_fail():
        p = page_with(ctx, init=FAIL_CLIPBOARD); r = {}
        p.fill("#search", "zzz")
        p.evaluate("document.querySelector('#recent').hidden=false")
        p.fill("#search", "dyslexic")
        p.click('[data-copy="simplify-text"]'); p.wait_for_timeout(200)
        r["toast"] = [p.evaluate("document.getElementById('toast').hidden"), p.text_content("#toast-title"), p.text_content("#toast-name")]
        r["preview_open"] = p.evaluate("!document.getElementById('pv-simplify-text').hidden")
        r["selected"] = p.evaluate("String(getSelection()).slice(0,40)")
        r["dialog"] = p.evaluate("document.getElementById('copied').open")
        r["search_kept"] = p.input_value("#search")
        r["recent"] = ls(p).get("ass-recent")
        p.click("#toast-close")
        p.click('[data-open="tools-drawer"]'); p.click("#tab-refine")
        p.click('[data-tool-copy="refine|restore-challenge"]'); p.wait_for_timeout(200)
        r["tool_toast"] = p.text_content("#toast-name")
        r["tool_full"] = p.evaluate("document.getElementById('tx-refine-restore-challenge').className")
        r["tool_full_btn"] = [p.get_attribute('[data-tool-full="refine-restore-challenge"]', "aria-expanded"), p.text_content('[data-tool-full="refine-restore-challenge"] .lbl')]
        r["tool_selected"] = p.evaluate("String(getSelection()).slice(0,40)")
        p.close(); return r
    run("copy-fail", copy_fail)

    def copy_fail_filtered():
        p = page_with(ctx, {"ass-recent": json.dumps(["simplify-text"])}, init=FAIL_CLIPBOARD); r = {}
        p.fill("#search", "zzz")
        p.click('#recent-list [data-copy="simplify-text"]'); p.wait_for_timeout(200)
        r["search_after"] = p.input_value("#search"); r["preview_open"] = p.evaluate("!document.getElementById('pv-simplify-text').hidden")
        p.close(); return r
    run("copy-fail-filtered", copy_fail_filtered)

    # 6. Cards: star, preview, example
    def cards():
        p = page_with(ctx); r = {}
        p.click('[data-star="vocabulary-mat"]'); r["star"] = [ls(p).get("ass-stars"), focus_desc(p), p.text_content("#announce")]
        p.click("#starred-filter"); p.click('[data-star="vocabulary-mat"]')
        r["unstar_filtered"] = [ls(p).get("ass-stars"), focus_desc(p), p.text_content("#empty-msg")]
        p.click("#starred-filter")
        p.click('[data-preview="writing-scaffold"]'); r["preview"] = p.evaluate("[!document.getElementById('pv-writing-scaffold').hidden, document.getElementById('card-writing-scaffold').className]")
        p.click('[data-example="writing-scaffold"]'); r["example"] = p.evaluate("!document.getElementById('ex-writing-scaffold').hidden")
        p.click('[data-preview="writing-scaffold"][data-close-preview]'); r["closed"] = [p.evaluate("document.getElementById('pv-writing-scaffold').hidden"), focus_desc(p)]
        p.fill("#search", "zzz"); p.click("#empty-clear"); r["empty_clear"] = [p.input_value("#search"), focus_desc(p), p.text_content("#count")]
        p.close(); return r
    run("cards", cards)

    # 7. Dialogs, keyboard
    def dialogs():
        p = page_with(ctx); r = {}
        p.keyboard.press("Control+k"); r["ctrl_k"] = focus_desc(p)
        p.click('[data-open="tools-drawer"]'); r["drawer_focus"] = focus_desc(p)
        p.focus("#tab-support"); p.keyboard.press("ArrowRight"); p.keyboard.press("ArrowRight"); p.keyboard.press("ArrowRight")
        r["tabs"] = [focus_desc(p), p.evaluate("[...document.querySelectorAll('#tool-panels [role=tabpanel]')].map(x=>x.hidden)")]
        p.keyboard.press("End"); r["end"] = focus_desc(p)
        p.click('[data-tool-full="review-check-bias"]'); r["full"] = [p.get_attribute('[data-tool-full="review-check-bias"]', "aria-expanded"), p.text_content('[data-tool-full="review-check-bias"] .lbl')]
        p.keyboard.press("Escape"); p.wait_for_timeout(450); r["drawer_closed_focus"] = [p.evaluate("!document.getElementById('tools-drawer').open"), focus_desc(p)]
        p.click('.site-footer [data-open="charter"]'); p.click('[popovertarget="pop-2"]'); p.keyboard.press("Escape"); p.wait_for_timeout(100)
        r["charter_escape1"] = p.evaluate("document.getElementById('charter').open")
        p.keyboard.press("Escape"); p.wait_for_timeout(450); r["charter_escape2"] = [p.evaluate("document.getElementById('charter').open"), focus_desc(p)]
        r["copilot_links"] = p.evaluate("[...document.querySelectorAll('[data-copilot]')].map(a=>a.href)")
        r["version"] = p.evaluate("[...document.querySelectorAll('[data-version]')].map(a=>a.textContent)")
        r["charter_full_hidden"] = p.evaluate("document.getElementById('charter-full').hidden")
        p.close(); return r
    run("dialogs", dialogs)

    def welcome():
        p = page_with(ctx, welcomed=False); r = {}
        r["open"] = p.evaluate("document.getElementById('welcome').open"); r["focus"] = focus_desc(p)
        p.mouse.click(3, 3); p.wait_for_timeout(450); r["backdrop_still_open"] = p.evaluate("document.getElementById('welcome').open")
        p.click("#welcome-enter"); p.wait_for_timeout(450)
        r["after"] = [p.evaluate("document.getElementById('welcome').open"), ls(p).get("ass-welcomed"), focus_desc(p)]
        p.reload(); p.wait_for_load_state("load"); r["reload_open"] = p.evaluate("document.getElementById('welcome').open")
        p.close()
        p = page_with(ctx, welcomed=False); p.keyboard.press("Escape"); p.wait_for_timeout(450)
        r["escape"] = [p.evaluate("document.getElementById('welcome').open"), ls(p).get("ass-welcomed"), focus_desc(p)]
        p.close(); return r
    run("welcome", welcome)

    def in_focus():
        p = ctx.new_page(); p.on("pageerror", lambda e: errors.append(str(e)))
        p.route("**/data/in-focus.js", lambda route: route.fulfill(content_type="application/javascript",
            body='window.ASS_IN_FOCUS={enabled:true,label:"L",title:"T",description:"D",promptIds:["mini-whiteboard-questions","nope","adult-prompts"]};'))
        p.add_init_script("localStorage.setItem('ass-welcomed','1')")
        p.goto(URL); p.wait_for_load_state("load"); r = {}
        r["html"] = p.evaluate("[document.getElementById('in-focus').hidden, document.getElementById('in-focus').innerHTML]")
        p.fill("#search", "zzz"); p.click('[data-goto="adult-prompts"]'); p.wait_for_timeout(100)
        r["goto"] = [p.input_value("#search"), focus_desc(p), p.evaluate("document.getElementById('card-adult-prompts').className")]
        p.close(); return r
    run("in-focus", in_focus)

    def broken_data():
        p = ctx.new_page(); p.on("pageerror", lambda e: errors.append("expected: " + str(e)))
        p.route("**/data/prompts.js", lambda route: route.fulfill(content_type="application/javascript", body="window.ASS_PROMPTS = [ { id: 'x', "))
        p.add_init_script("localStorage.setItem('ass-welcomed','1')")
        p.goto(URL); p.wait_for_load_state("load")
        r = p.evaluate("[document.getElementById('count').textContent, document.getElementById('empty').hidden, document.getElementById('empty').innerText]")
        p.close(); return r
    run("broken-data", broken_data)

    def missing_element():
        p = ctx.new_page(); errs = []; p.on("pageerror", lambda e: errs.append(str(e)))
        p.route("**/index.html", lambda route: route.fulfill(content_type="text/html",
            body=open(SITE + "/index.html", encoding="utf8").read().replace('id="toast-close"', 'id="toast-close-gone"')))
        p.add_init_script("localStorage.setItem('ass-welcomed','1')")
        p.goto(URL); p.wait_for_load_state("load")
        r = [p.text_content("#count"), p.evaluate("document.querySelectorAll('#grid .card').length"), len(errs)]
        p.close(); return r
    run("missing-element", missing_element)

    b.close()
srv.shutdown()
snap["_page_errors"] = sorted(set(e for e in errors if not e.startswith("expected")))
json.dump(snap, open(OUT, "w"), indent=1, sort_keys=True)
print("states:", len(snap), "errors:", snap["_page_errors"])
