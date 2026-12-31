#!/usr/bin/env python3
"""Build one site page in one language from the English original.

Usage: build_lang.py <source.html> <lang> <out.html>
Reads _build/strings_<lang>.json : { "<exact English string>": "<translation>" }

Rules:
 - only the strings in the map are replaced, so nothing can be silently dropped
   and nothing English can survive a page the map covers;
 - the single-language pill becomes the five-language switcher;
 - lang/dir, title, description, og, canonical and hreflang are set per language.
"""
import json, re, sys, pathlib, html

LANGS = [
    ("en", "English", "index", ""),
    ("ar", "العربية", "ar", "ar"),
    ("fr", "Français", "fr", "fr"),
    ("zh-Hans", "中文", "zh", "zh"),
    ("bn", "বাংলা", "bn", "bn"),
]
CODES = {"en": "EN", "ar": "AR", "fr": "FR", "zh-Hans": "ZH", "zh": "ZH", "bn": "BN"}
TITLES = {"en": "English", "ar": "العربية", "fr": "Français", "zh-Hans": "中文", "zh": "中文", "bn": "বাংলা"}

# page slug -> (english file, arabic file, french file, chinese file, bengali file)
def filenames(slug, lang=None):
    if slug == "index":
        return {"en": "index.html", "ar": "ar.html", "fr": "fr.html", "zh-Hans": "zh.html", "zh": "zh.html", "bn": "bn.html"}
    return {"en": f"{slug}.html", "ar": f"ar-{slug}.html", "fr": f"fr-{slug}.html",
            "zh-Hans": f"zh-{slug}.html", "zh": f"zh-{slug}.html", "bn": f"bn-{slug}.html"}

SWITCHER = """<div class="langmenu">
      <button class="langmenu__btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="{label}">
        <svg class="langmenu__globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.2 9h17.6M3.2 15h17.6"/><path d="M12 3c2.4 2.4 3.6 5.4 3.6 9s-1.2 6.6-3.6 9c-2.4-2.4-3.6-5.4-3.6-9S9.6 5.4 12 3z"/></svg>
        <span class="langmenu__code">{code}</span>
        <svg class="chev" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="#1c1b19" stroke-width="1.6" stroke-linecap="round"/></svg>
      </button>
      <ul class="langmenu__list" hidden>
{items}
      </ul>
    </div>"""

def switcher(lang, slug, label):
    names = filenames(slug)
    rows = []
    for code, native, _s, _a in LANGS:
        cur = ' aria-current="page"' if code == lang else ""
        rows.append(f'        <li><a href="{names[code]}" hreflang="{code}" lang="{code}"{cur}>{native}</a></li>')
    return SWITCHER.format(label=html.escape(label, quote=True), code=CODES[lang], items="\n".join(rows))

def hreflang(slug, base="https://horus-hands-h2c.github.io/"):
    names = filenames(slug)
    out = []
    for code, _n, _s, _a in LANGS:
        out.append(f'<link rel="alternate" hreflang="{code}" href="{base}{names[code]}">')
    out.append(f'<link rel="alternate" hreflang="x-default" href="{base}{names["en"]}">')
    return "\n".join(out)

def main():
    src, lang, out = sys.argv[1], sys.argv[2], sys.argv[3]
    slug = pathlib.Path(src).stem
    if slug == "index":
        slug = "index"
    text = pathlib.Path(src).read_text(encoding="utf-8")
    strings = json.loads(pathlib.Path(f"_build/strings_{lang}.json").read_text(encoding="utf-8"))
    page_file = pathlib.Path(f"_build/strings_{lang}_{slug}.json")
    if page_file.exists():
        strings.update(json.loads(page_file.read_text(encoding="utf-8")))

    # 1. head: lang/dir, title, description, canonical, hreflang, assets
    text = text.replace('<html lang="en" dir="ltr">', f'<html lang="{lang}" dir="ltr">', 1)
    text = re.sub(r'<link rel="canonical" href="[^"]*">',
                  f'<link rel="canonical" href="https://horus-hands-h2c.github.io/{filenames(slug)[lang]}">\n{hreflang(slug)}',
                  text, count=1)
    text = re.sub(r'<meta property="og:url" content="[^"]*">',
                  f'<meta property="og:url" content="https://horus-hands-h2c.github.io/{filenames(slug)[lang]}">',
                  text, count=1)
    text = text.replace('<link rel="stylesheet" href="ask-horus.css">',
                        '<link rel="stylesheet" href="lang-menu.css">\n'
                        '<link rel="stylesheet" href="lang-fonts.css">\n'
                        '<link rel="stylesheet" href="ask-horus.css">', 1)
    text = text.replace('<script src="ask-horus.js" defer></script>',
                        '<script src="lang-menu.js" defer></script>\n'
                        '<script src="ask-horus.js" defer></script>', 1)
    text = text.replace('<body>', f'<body class="{lang.split("-")[0]}">', 1)

    # 2. the single-language pill becomes the five-language switcher
    pill = re.search(r'<a class="lang-pill".*?</a>\n', text, re.S)
    if not pill:
        sys.exit("no lang-pill found in " + src)
    text = text[:pill.start()] + switcher(lang, slug, strings.get("__switch_label__", "Language")) + "\n" + text[pill.end():]

    # 3. strings
    missing = []
    for en, tr in strings.items():
        if en.startswith("__"):
            continue
        if en not in text:
            missing.append(en)
            continue
        text = text.replace(en, tr)
    if missing:
        # keys that belong to another page of the same language: normal, ignore
        page_keys = set(strings) - set(json.loads(pathlib.Path(f"_build/strings_{lang}.json").read_text(encoding="utf-8")))
        bad = [m for m in missing if m in page_keys]
        if bad:
            print("PAGE STRINGS NOT FOUND:")
            for m in bad:
                print("   -", m[:110])
            sys.exit(1)

    pathlib.Path(out).write_text(text, encoding="utf-8")
    print(f"wrote {out}")

if __name__ == "__main__":
    main()
