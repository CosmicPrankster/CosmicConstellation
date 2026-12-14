#!/usr/bin/env python3
"""Write the site's text into the HTML, so it can be read without JavaScript.

The page builds itself from text/*.json in the browser. Anything that doesn't
run JavaScript (link previews, search engines, AI agents, slow or blocked
browsers) would only see an empty template. This script copies the same text
into index.html between the <!-- build:... --> markers, and writes llms.txt
(all the site's words as one plain Markdown file).

Run it after changing anything in text/:   python3 build.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TEXT = ROOT / "text"
SITE_URL = "https://cosmicprankster.github.io/CosmicConstellation/"


def load(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


def esc(s):
    return html.escape(str(s or ""), quote=True)


LINK = re.compile(r"\[([^\]]+)\]\((https?://[^\s)]+)\)")


def rich(s):
    """Escape, then turn [label](https://...) into a link (same as js/shared.js)."""
    return LINK.sub(lambda m: f'<a href="{m.group(2)}">{m.group(1)}</a>', esc(s))


def words(xs):
    """["A", "B", "C"] -> "A, B & C" (same as js/shared.js)."""
    xs = list(xs)
    return "".join(xs) if len(xs) < 2 else ", ".join(xs[:-1]) + " & " + xs[-1]


def plain(s):
    """[label](url) -> label (url), for plain-text descriptions."""
    return LINK.sub(lambda m: f"{m.group(1)} ({m.group(2)})", str(s or ""))


def flip_text(kind, p):
    """Back-of-card text: inline in the JSON, or text/<kind>/<id>.txt."""
    f = p.get("flip")
    if isinstance(f, dict):
        return f.get("heading") or p["title"], list(f.get("text") or [])
    if f is True or isinstance(f, str):
        path = ROOT / (f if isinstance(f, str) else f"text/{kind}/{p['id']}.txt")
        if path.exists():
            paras = [t.strip() for t in re.split(r"\n\s*\n", path.read_text(encoding="utf-8").replace("\r", "")) if t.strip()]
            heading = p["title"]
            if paras and paras[0].startswith("# "):
                first, *rest = paras[0].split("\n")
                heading = first[2:].strip()
                paras = (["\n".join(rest)] if rest else []) + paras[1:]
            return heading, paras
    return None, []


def page_sections(pid):
    """The text of a project's own page (text/active/<id>.json), as (heading, [paragraphs])."""
    path = TEXT / "active" / f"{pid}.json"
    if not path.exists():
        return None
    page = json.loads(path.read_text(encoding="utf-8"))
    out = []
    for s in page.get("screens", []):
        paras = list(s.get("text") if isinstance(s.get("text"), list) else [s["text"]] if s.get("text") else [])
        t = s.get("type")
        if t == "media":
            for it in s.get("items", []):
                if it.get("caption"):
                    paras.append(it["caption"] + (f" (Photo: {it['credit']})" if it.get("credit") else ""))
            credits = sorted({it["credit"] for it in s.get("items", []) if it.get("credit") and not it.get("caption")})
            if credits:
                paras.append("Photos: " + ", ".join(credits))
        elif t == "audio":
            paras += [tr.get("caption", "") for tr in s.get("tracks", []) if tr.get("caption")]
        elif t == "learnings":
            paras += [f"{it.get('headline', '')}: {it.get('body', '')}".strip(": ") for it in s.get("items", [])]
        elif t == "systems":
            for it in s.get("items", []):
                bits = [it.get("title"), it.get("problem"), *(it.get("bullets") or []), it.get("next")]
                if it.get("closing"):
                    bits.append(f"{it.get('closingLabel', '')}: {it['closing']}".strip(": "))
                paras.append(" — ".join(b for b in bits if b))
        out.append((s.get("heading", ""), [p for p in paras if p]))
    return out


def project_html(kind, p):
    """One project, as plain readable HTML."""
    rows = [f"<h3>{esc(p['title'])}</h3>"]
    if p.get("summary"):
        rows.append(f"<p>{esc(p['summary'])}</p>")
    if p.get("collaborators"):
        rows.append(f"<p>With {esc(words(p['collaborators']))}</p>")
    if kind == "discontinued" and p.get("reason"):
        rows.append(f"<p>Why it stopped: {esc(p['reason'])}</p>")
    _, back = flip_text(kind, p)
    rows += [f"<p>{rich(t)}</p>" for t in back]
    sections = page_sections(p["id"]) if kind == "active" and not p.get("flip") else None
    if sections is not None:
        rows.append(f'<p><a href="project.html?p={esc(p["id"])}">Open the {esc(p["title"])} page</a></p>')
        for h, paras in sections:
            rows.append(f"<h4>{esc(h)}</h4>" + "".join(f"<p>{rich(t)}</p>" for t in paras))
    return '<article class="static-project">' + "".join(rows) + "</article>"


def project_md(kind, p):
    lines = [f"### {p['title']}", ""]
    if p.get("summary"):
        lines += [p["summary"], ""]
    if p.get("collaborators"):
        lines += [f"With {words(p['collaborators'])}", ""]
    if kind == "discontinued" and p.get("reason"):
        lines += [f"Why it stopped: {p['reason']}", ""]
    _, back = flip_text(kind, p)
    for t in back:
        lines += [t, ""]
    sections = page_sections(p["id"]) if kind == "active" and not p.get("flip") else None
    if sections is not None:
        lines += [f"Project page: {SITE_URL}project.html?p={p['id']}", ""]
        for h, paras in sections:
            lines += [f"#### {h}", ""]
            for t in paras:
                lines += [t, ""]
    return lines


def replace_block(src, name, content):
    pat = re.compile(rf"(<!-- build:{name} -->)(.*?)(<!-- /build:{name} -->)", re.S)
    if not pat.search(src):
        raise SystemExit(f"index.html is missing the <!-- build:{name} --> markers")
    return pat.sub(lambda m: m.group(1) + content + m.group(3), src)


def main():
    S = load("text/about.json")
    active = load("text/active.json")
    dead = load("text/discontinued.json")

    name, role = S.get("name", ""), S.get("role", "")
    about = S.get("about", [])
    title = f"{name} — {role}" if role else name
    desc = about[0] if about else role
    if len(desc) > 200:
        desc = desc[:197].rsplit(" ", 1)[0] + "…"
    photo = (S.get("photos") or [S.get("portrait")])[0]

    head = f"""
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}">
  <link rel="canonical" href="{SITE_URL}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="{SITE_URL}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(desc)}">
  {f'<meta property="og:image" content="{SITE_URL}{esc(photo)}">' if photo else ""}
  <meta name="twitter:card" content="summary_large_image">
  """
    about_html = f"""
        <h1 data-site="name">{esc(name)}</h1>
        <p class="role" data-site="role">{esc(role)}</p>
        <div id="about-body">{"".join(f"<p>{rich(t)}</p>" for t in about)}</div>
        <a class="email" id="email" href="mailto:{esc(S.get('email'))}">{esc(S.get('email'))}</a>
        """

    def listing(kind, items):
        return ('\n        <div class="static-list">' +
                "".join(project_html(kind, p) for p in items) + "</div>\n      ")

    src = (ROOT / "index.html").read_text(encoding="utf-8")
    src = replace_block(src, "head", head)
    src = replace_block(src, "about", about_html)
    src = replace_block(src, "active", listing("active", active))
    src = replace_block(src, "discontinued", listing("discontinued", dead))
    (ROOT / "index.html").write_text(src, encoding="utf-8")

    md = [f"# {name}", ""]
    if role:
        md += [role, ""]
    for t in about:
        md += [plain(t), ""]
    if S.get("email"):
        md += [f"Contact: {S['email']}", ""]
    md += [f"Website: {SITE_URL}", "", "## Active projects", ""]
    for p in active:
        md += [plain(x) for x in project_md("active", p)]
    md += ["## Discontinued projects", ""]
    for p in dead:
        md += [plain(x) for x in project_md("discontinued", p)]
    (ROOT / "llms.txt").write_text("\n".join(md).rstrip() + "\n", encoding="utf-8")
    print("index.html and llms.txt updated")


if __name__ == "__main__":
    main()
