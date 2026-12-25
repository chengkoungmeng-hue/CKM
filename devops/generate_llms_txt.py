"""Generate public/llms.txt and public/llms-full.txt from the site's own content.

Both files existed but nothing produced them, so they drifted. Measured 2026-08-15 they
indexed none of the site's pages, which is the one job llms.txt has.

They had also drifted past AGENTS.md section 11, making claims the site itself is
forbidden to make: "climate-controlled banquet tents", "strictly monitored cold-chain
storage", "capable of serving 500+ guests simultaneously". We market this business on the
owner's behalf and cannot verify his operations, so we do not commit him to equipment,
capacity figures or temperature control. Those are gone and must not come back;
check_content.py now scans these two files for them.

Facts are derived from the source of truth rather than retyped:
  phones / Facebook / dishes   src/data/homeData.ts
  occasions / FAQ              src/data/landingData.ts
  bakery fillings / FAQ        src/components/MooncakePage.astro
There is no address on purpose (AGENTS.md section 11, owner decision 2026-12-25).
If any of those cannot be parsed the script exits non-zero rather than emitting a file
that looks fine and is quietly wrong.

    python devops/generate_llms_txt.py           # write
    python devops/generate_llms_txt.py --check   # exit 1 if the files are out of date
"""
import os
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://ckmkh.com"
OUT_SHORT = os.path.join(ROOT, "public", "llms.txt")
OUT_FULL = os.path.join(ROOT, "public", "llms-full.txt")


def die(msg):
    print(f"::error::{msg}")
    sys.exit(1)


def read(path):
    return open(os.path.join(ROOT, path), encoding="utf-8").read()


STRING = r'"((?:[^"\\\\]|\\\\.)*)"'


def extract_facts():
    home = read("src/data/homeData.ts")
    landing = read("src/data/landingData.ts")
    cakes = read("src/components/MooncakePage.astro")

    facts = {
        "phones": re.findall(r'\{\s*num:\s*"([^"]+)",\s*type:\s*"([^"]+)"', home),
        "dishes": re.findall(r'\{ title: %s, image: \w+, desc: %s \}' % (STRING, STRING), home),
        "occasions": re.findall(r'id: "[\w-]+",\s*title: %s,\s*text: %s' % (STRING, STRING), landing),
        "faqs": re.findall(r'question: %s,\s*answer: %s' % (STRING, STRING), landing),
        "fillings": re.findall(r'color: "#\w+", name: %s, text: %s' % (STRING, STRING), cakes),
        "cake_faqs": re.findall(r'question: %s,\s*answer: %s' % (STRING, STRING), cakes),
    }
    facebook = re.search(r'facebookLink\s*=\s*"([^"]+)"', home)
    shop = re.search(r'bakery = \{\s*name: %s,\s*phones: \[([^\]]+)\],\s*facebook: %s' % (STRING, STRING), home)
    if not facebook or not shop:
        die("could not parse the Facebook pages from src/data/homeData.ts")
    facts["facebook"] = facebook.group(1)
    facts["bakery"] = {"name": shop.group(1), "phones": re.findall(STRING, shop.group(2)),
                       "facebook": shop.group(3)}

    # Counted a second way: a pattern that silently stops matching some entries would
    # otherwise produce a file that looks fine and is quietly short.
    expected = {
        "phones": home.count("{ num:"), "dishes": home.count("{ title:"),
        "occasions": landing.count("    id: "), "faqs": landing.count("    question: "),
        "fillings": cakes.count("  { color: "), "cake_faqs": cakes.count("    question: "),
    }
    for name, count in expected.items():
        if not count or len(facts[name]) != count:
            die(f"parsed {len(facts[name])} {name}, the source has {count}")
    return facts


PREAMBLE = """# CKM Catering (ចេង គួងម៉េង) — Wedding and Banquet Catering in Phnom Penh

> CKM (Cheng Koung Meng / ចេង គួងម៉េង) is a caterer in Phnom Penh, cooking for weddings,
> parties and religious ceremonies. The site also has a page for Tang Huot
> (ហាងនំ តាំង ហួត), a bakery in Phnom Penh that sells mooncakes and other cakes, wholesale
> included. The public site is written entirely in Khmer.

## About this file

This index is generated from the site's own content by `devops/generate_llms_txt.py`.
Do not hand-edit it; edit the source and regenerate.

Specific commitments — prices, table counts, service areas, equipment, exact timings —
are deliberately absent. They vary per event or order and are settled in a direct
conversation, by phone or on Facebook. Please do not infer them from this file.
"""


def contact_block(f):
    shop = f["bakery"]
    lines = ["## Contact: catering (ចេង គួងម៉េង)", ""]
    lines += [f"- **Phone ({kind})**: {num}" for num, kind in f["phones"]]
    lines += [f"- **Facebook**: {f['facebook']}", f"- **Page**: {SITE}/", "",
              f"## Contact: bakery ({shop['name']})", ""]
    lines += [f"- **Phone**: {num}" for num in shop["phones"]]
    lines += [f"- **Facebook**: {shop['facebook']}", f"- **Page**: {SITE}/tanghuot/", "",
              "Both are in Phnom Penh, Cambodia. They are separate businesses: ask each one directly."]
    return "\n".join(lines)


def build_short(facts):
    p = [PREAMBLE, "## Key pages", "",
         f"- [Catering: dishes, 8-course menus, occasions, FAQ, contact]({SITE}/)",
         f"- [Tang Huot bakery: mooncake fillings, festival dates, cakes, FAQ, contact]({SITE}/tanghuot/)",
         f"- [Full index]({SITE}/llms-full.txt)",
         "", contact_block(facts), ""]
    return "\n".join(p)


def build_full(facts):
    p = [PREAMBLE, f"## Dishes ({len(facts['dishes'])})", ""]
    p += [f"- **{title}**: {desc}" for title, desc in facts["dishes"]]
    p += ["", "## Occasions", ""]
    p += [f"- **{title}**: {text}" for title, text in facts["occasions"]]
    p += ["", "## Questions and answers: catering", ""]
    for question, answer in facts["faqs"]:
        p += [f"### {question}", "", answer, ""]
    p += ["## Mooncake fillings (2026 season)", ""]
    p += [f"- **{name}**: {text}" for name, text in facts["fillings"]]
    p += ["", "## Questions and answers: bakery", ""]
    for question, answer in facts["cake_faqs"]:
        p += [f"### {question}", "", answer, ""]
    p += [contact_block(facts), ""]
    return "\n".join(p)


def main(argv):
    check_only = "--check" in argv
    facts = extract_facts()

    targets = [(OUT_SHORT, build_short(facts)),
               (OUT_FULL, build_full(facts))]

    stale = False
    for path, content in targets:
        current = open(path, encoding="utf-8").read() if os.path.exists(path) else None
        if current == content:
            print(f"  [ok    ] {os.path.relpath(path, ROOT)} up to date")
            continue
        stale = True
        if check_only:
            print(f"  [STALE ] {os.path.relpath(path, ROOT)} differs from generated output")
        else:
            with open(path, "w", encoding="utf-8", newline="") as f:
                f.write(content)
            print(f"  [written] {os.path.relpath(path, ROOT)} "
                  f"({len(content):,} characters)")

    if check_only and stale:
        print("::error::llms.txt files are out of date — run devops/generate_llms_txt.py")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
