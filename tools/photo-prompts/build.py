# edventure photo prompts for ChatGPT (v1.20). Writes docs/image-prompts-chatgpt.md (the record) and the
# copy-and-paste page (published as a private claude.ai page; the page file itself is not committed).
# Usage, from the repository: python3 -I tools/photo-prompts/build.py . <page out.html>
# The wording is in data.py; the page's look and behaviour in page.tpl.html.
import json, sys, re
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from data import CARDS, BRIEF, SLOTS, ORDER_WORLD, ORDER_EUROPE, FIXES, REFS

repo, page_out = sys.argv[1], sys.argv[2]
PAGE_URL = 'https://claude.ai/artifact/RZZZAWQnYzqzsiwaCMXaMp'
cap = lambda s: s[:1].upper() + s[1:]

def fill(t, card, nums, total, n):
    key, name, eu, view, light, campus, clothes, city = card
    return (t.replace('{Name}', cap(name)).replace('{View}', cap(view)).replace('{view}', view).replace('{light}', light)
             .replace('{campus}', campus).replace('{clothes}', clothes).replace('{city}', city).replace('{key}', key)
             .replace('{total}', str(total)).replace('{n}', str(n)).replace('{c1}', str(nums.get('c1', '')))
             .replace('{day}', str(nums.get('day', ''))).replace('{land}', str(nums.get('land', ''))))

def plan(card):
    order = ORDER_EUROPE if card[2] else ORDER_WORLD
    nums = {s: i + 1 for i, s in enumerate(order)}
    return order, nums

# ---------- The doc ----------
doc = []
w = doc.append
w('# Photo prompts for ChatGPT (v1.20)\n')
w('The owner asked for prompts to make every photo for the 26 new destinations in ChatGPT, matching the current photos and the theme, as clear and crisp as possible. This file is the record. The same prompts, filled in for each destination and ready to copy, are on the prompt page: ' + PAGE_URL + ' (private to the owner). The page also keeps a tick list of the photos made, in the owner\'s browser.\n')
w('Both are written by `tools/photo-prompts/build.py` from the wording in `tools/photo-prompts/data.py`. Change the wording there, run the script, and republish the page.\n')
w('Every destination\'s page already works without photos: it shows route lines until they arrive. Add photos one destination at a time, whenever you like.\n')
w('## What to make\n')
w('| Destination | Photos | Optional |')
w('|---|---|---|')
w('| **Worldwide** (United States, Malaysia, Singapore, UAE, Japan, South Korea, China, India) | 6: three campus life, the landscape, At a glance day and evening | The hero cut-out, only for a destination you want in the home hero. The hero shows at most seven scenes and five are used, so at most two more. |')
w('| **European countries** (18) | 5: three campus life, At a glance day and evening | A page header landscape. Without it, the page uses Europe\'s landscape. |\n')
w('Start with the three campus photos: the first one also becomes the destination\'s picture in the menu and in At a glance until those photos arrive.\n')
w('## How to make each photo in ChatGPT\n')
w('1. **One chat per destination.** Open a new chat in ChatGPT and attach the seven reference photos (`edventure-photo-references.zip`, unzipped). They are the current site\'s photos, so the new ones match.')
w('2. **Paste the brief** (below, filled in for the destination). ChatGPT replies "Ready".')
w('3. **Paste one photo prompt at a time.** Wait for each photo before the next. The evening At a glance photo is an edit of the daytime one, so make them in order.')
w('4. **Check it at full size:** faces, hands, glasses, buildings, and that there is no lettering. If something is wrong, use a fix below.')
w('5. **Download it** (click the photo, then the download button). Use the highest quality ChatGPT offers.\n')
w('## After ChatGPT: crop, upscale, name, upload\n')
w('ChatGPT makes photos about 1,536 px wide. The site needs 2,000 px or more to stay crisp, so every photo is enlarged two times with an upscaler.\n')
w('1. **Crop** the photos marked 16:9: keep the middle and trim a strip off the top and bottom. Windows: Photos › Edit › Crop › Aspect ratio 16:9. Mac: Preview › Tools › Crop, or Photos › Edit › Crop › 16:9.')
w('2. **Upscale 2×** with [Upscayl](https://upscayl.org) (free, for Windows, Mac and Linux). Choose a model meant for photos, not one for digital art, and save as PNG. A 1,536 px photo becomes 3,072 px.')
w('3. **The cut-out** needs a transparent background. If ChatGPT gave a grey one, or the corners turn grey after upscaling, remove the background: Windows: Paint › Remove background. Mac: Preview › Tools › Remove Background. Check that the corners are see-through.')
w('4. **Name each file** by its slot, for example `lf-us-1.png`.')
w('5. **Upload** in the admin: open the destination, then the tab named below. The admin checks the size and shape, and asks you to measure the people. Or send the files to Claude Code to install.\n')
w('| Photo | File | Shape | Crop to 16:9 | Width after upscaling | Upload on |')
w('|---|---|---|---|---|---|')
for sid in ['c1', 'c2', 'c3', 'land', 'day', 'dark', 'cut', 'head']:
    t, f, what, shape, crop, size, where, _ = SLOTS[sid]
    w(f'| {t} | `{f.replace("{key}", "<key>")}.png` | {shape} | {"Yes" if crop else "No"} | {size} | {where} |')
w('')
w('## If a photo isn\'t right\n')
w('Send one of these in the same chat:\n')
for t, m in FIXES:
    w(f'- **{t}:** "{m}"')
w('')
w('## The reference photos\n')
w('Attach all seven at the start of each chat. They are in `edventure-photo-references.zip`, made from the site\'s own files:\n')
src = {'ref-1-landscape-sydney.jpg': 'assets/scene-au-2048w.webp', 'ref-2-landscape-london.jpg': 'assets/scene-uk-2048w.webp', 'ref-3-cutout.png': 'assets/students-uk-1536w.webp',
       'ref-4-campus-life.jpg': 'assets/lf-uk-2-2000w.jpg', 'ref-5-campus-group.jpg': 'assets/lf-nz-1-2000w.jpg', 'ref-6-day.jpg': 'assets/bg/why-light-2000w.jpg', 'ref-7-evening.jpg': 'assets/bg/why-dark-2000w.jpg'}
for f, what in REFS:
    w(f'- `{f}` (from `{src[f]}`): {what}.')
w('')
w('## Message 1: the brief\n')
w('Fill in the destination card (see Destination cards below), then paste it as the first message of the chat.\n')
w('```text\n' + BRIEF + '\n```\n')
w('## The photo prompts\n')
w('`{n}` is the photo\'s number in the chat and `{total}` the number of photos. Worldwide destinations make them in this order: campus life 1 to 3, the landscape, At a glance day and evening, then the optional cut-out. European countries: campus life 1 to 3, At a glance day and evening, then the optional page header.\n')
for sid in ['c1', 'c2', 'c3', 'land', 'day', 'dark', 'cut', 'head']:
    t, f, what, shape, crop, size, where, prompt = SLOTS[sid]
    w(f'### {t}: `{f.replace("{key}", "<key>")}`\n')
    w(f'{what}.\n')
    w('```text\n' + prompt + '\n```\n')
w('## Destination cards\n')
w('| Key | Destination | Best-known view | Light | Campus look | Clothes | City-life photo |')
w('|---|---|---|---|---|---|---|')
for c in CARDS:
    key, name, eu, view, light, campus, clothes, city = c
    w(f'| `{key}` | {cap(name)}{" (Europe)" if eu else ""} | {cap(view)} | {cap(light)} | {cap(campus)} | {cap(clothes)} | {city} |')
w('')
open(f'{repo}/docs/image-prompts-chatgpt.md', 'w').write('\n'.join(doc))

# ---------- The page ----------
data = {'cards': [dict(zip(['key', 'name', 'eu', 'view', 'light', 'campus', 'clothes', 'city'], c)) for c in CARDS],
        'brief': BRIEF, 'slots': {k: dict(zip(['title', 'file', 'what', 'shape', 'crop', 'size', 'where', 'prompt'], v)) for k, v in SLOTS.items()},
        'world': ORDER_WORLD, 'europe': ORDER_EUROPE, 'fixes': FIXES, 'refs': REFS}
tpl = open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'page.tpl.html')).read()
open(page_out, 'w').write(tpl.replace('/*DATA*/', json.dumps(data, ensure_ascii=False).replace('</', '<\\/')))
print('doc and page written')
