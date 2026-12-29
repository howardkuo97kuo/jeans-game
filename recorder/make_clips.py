"""Make voice clips with Microsoft Edge text-to-speech and write them into clips.json.

  pip install edge-tts
  python recorder/make_clips.py recorder/missing-lines.txt --voice en-US-AvaMultilingualNeural        # only clips clips.json lacks
  python recorder/make_clips.py recorder/missing-lines.txt --voice en-US-AvaMultilingualNeural --all  # redo every clip in one voice

The same thing runs in the cloud from the "Make voice clips" GitHub Action (Actions tab, Run workflow).
"""
import argparse, asyncio, base64, json, os, re, sys, tempfile, pathlib

PHON = {'a':'aah','b':'buh','c':'kuh','d':'duh','e':'eh','f':'fff','g':'guh','h':'huh','i':'ih','j':'juh','k':'kuh','l':'lll','m':'mmm','n':'nnn','o':'aw','p':'puh','q':'kwuh','r':'rrr','s':'sss','t':'tuh','u':'uh','v':'vvv','w':'wuh','x':'ks','y':'yuh','z':'zzz'}
# Letter sound followed by a sample word, used for the 'ph_' clips (letter introductions)
PHON_WORD = {'a': 'ah. Apple', 'b': 'buh. Ball', 'c': 'kuh. Cat', 'd': 'duh. Dog', 'e': 'eh. Egg', 'f': 'ff. Fish', 'g': 'guh. Goat', 'h': 'huh. Hat', 'i': 'ih. Igloo', 'j': 'juh. Jam', 'k': 'kuh. Kite', 'l': 'll. Lion', 'm': 'mm. Moon', 'n': 'nn. Nest', 'o': 'aw. Octopus', 'p': 'puh. Pig', 'q': 'kwuh. Queen', 'r': 'rr. Rabbit', 's': 'ss. Sun', 't': 'tuh. Tree', 'u': 'uh. Umbrella', 'v': 'vv. Van', 'w': 'wuh. Watch', 'x': 'ks. Fox', 'y': 'yuh. Yo-yo', 'z': 'zz. Zebra'}

ZH_VOICE = 'zh-TW-HsiaoChenNeural'
ZH_CLIPS = {
    'zh_sym_ㄅ':'波','zh_sym_ㄆ':'坡','zh_sym_ㄇ':'摸','zh_sym_ㄈ':'佛',
    'zh_sym_ㄉ':'得','zh_sym_ㄊ':'特','zh_sym_ㄋ':'呢','zh_sym_ㄌ':'勒',
    'zh_sym_ㄍ':'哥','zh_sym_ㄎ':'科','zh_sym_ㄏ':'喝',
    'zh_sym_ㄐ':'基','zh_sym_ㄑ':'欺','zh_sym_ㄒ':'希',
    'zh_sym_ㄓ':'知','zh_sym_ㄔ':'吃','zh_sym_ㄕ':'詩','zh_sym_ㄖ':'日',
    'zh_sym_ㄗ':'資','zh_sym_ㄘ':'雌','zh_sym_ㄙ':'思',
    'zh_sym_ㄧ':'衣','zh_sym_ㄨ':'屋','zh_sym_ㄩ':'迂',
    'zh_sym_ㄚ':'啊','zh_sym_ㄛ':'喔','zh_sym_ㄜ':'鵝','zh_sym_ㄝ':'耶',
    'zh_sym_ㄞ':'哀','zh_sym_ㄟ':'誒','zh_sym_ㄠ':'熬','zh_sym_ㄡ':'歐',
    'zh_sym_ㄢ':'安','zh_sym_ㄣ':'恩','zh_sym_ㄤ':'昂','zh_sym_ㄥ':'鞥','zh_sym_ㄦ':'兒',
    'zh_word_ㄅ':'餅乾','zh_word_ㄆ':'蘋果','zh_word_ㄇ':'貓咪','zh_word_ㄈ':'飛機',
    'zh_word_ㄉ':'蛋糕','zh_word_ㄊ':'兔子','zh_word_ㄋ':'牛奶','zh_word_ㄌ':'梨子',
    'zh_word_ㄍ':'狗狗','zh_word_ㄎ':'恐龍','zh_word_ㄏ':'蝴蝶',
    'zh_word_ㄐ':'小雞','zh_word_ㄑ':'企鵝','zh_word_ㄒ':'西瓜',
    'zh_word_ㄓ':'小豬','zh_word_ㄔ':'蟲蟲','zh_word_ㄕ':'獅子','zh_word_ㄖ':'太陽',
    'zh_word_ㄗ':'嘴巴','zh_word_ㄘ':'草莓','zh_word_ㄙ':'雨傘',
    'zh_word_ㄧ':'鴨子','zh_word_ㄨ':'烏龜','zh_word_ㄩ':'小魚',
    'zh_tone_媽':'媽','zh_tone_麻':'麻','zh_tone_馬':'馬','zh_tone_罵':'罵',
    'zh_tone_貓':'貓','zh_tone_毛':'毛','zh_tone_卯':'卯','zh_tone_帽':'帽',
    'zh_tone_花':'花','zh_tone_滑':'滑','zh_tone_畫':'畫',
    'zh_tone_書':'書','zh_tone_叔':'叔','zh_tone_鼠':'鼠','zh_tone_樹':'樹',
    'zh_tone_飛':'飛','zh_tone_肥':'肥','zh_tone_匪':'匪','zh_tone_肺':'肺',
}

ap = argparse.ArgumentParser()
ap.add_argument('lines')
ap.add_argument('--voice', default='en-US-AvaMultilingualNeural')
ap.add_argument('--rate', default='-3%')
ap.add_argument('--pitch', default='+0Hz')
ap.add_argument('--all', action='store_true', help='regenerate every existing clip too')
ap.add_argument('--clips', default=str(pathlib.Path(__file__).resolve().parent.parent / 'clips.json'))
a = ap.parse_args()

clips = json.load(open(a.clips, encoding='utf-8'))
todo = []  # (key, text, voice)
if a.all:
    for k in clips:
        if k.startswith('ph_') or k.startswith('zh_'):
            continue
        todo.append((k, PHON[k[4:]] if k.startswith('snd_') and k[4:] in PHON else k, a.voice))
seen = {k for k, _, _ in todo}
for l, t in PHON_WORD.items():
    if a.all or 'ph_' + l not in clips:
        todo.append(('ph_' + l, t, a.voice))
seen = {k for k, _, _ in todo}
for zk, zt in ZH_CLIPS.items():
    if a.all or zk not in clips:
        seen.add(zk)
        todo.append((zk, zt, ZH_VOICE))

for line in open(a.lines, encoding='utf-8'):
    s = line.strip()
    if not s:
        continue
    # Whole-clause phrase clips (2..8 words) so clipPlan() plays smooth natural sentences instead of stitching word-by-word
    for clause in re.split(r'[.!?;]+', s):
        words = re.findall(r"[a-z0-9'\-]+", clause.lower().replace('’', "'"))
        if 2 <= len(words) <= 8:
            pk = ' '.join(words)
            if (a.all or pk not in clips) and pk not in seen:
                seen.add(pk)
                todo.append((pk, clause.strip(), a.voice))
    # Individual words
    for w in re.findall(r"[a-z0-9'\-]+", s.lower().replace('’', "'")):
        if (a.all or w not in clips) and w not in seen and not w.isdigit():
            seen.add(w)
            todo.append((w, w, a.voice))

print(len(todo), 'clips to make with', a.voice)
if not todo:
    sys.exit(0)

import edge_tts

async def one(key, text, voice, sem):
    async with sem:
        for attempt in range(4):
            path = None
            try:
                with tempfile.NamedTemporaryFile(suffix='.mp3', delete=False) as f:
                    path = f.name
                await edge_tts.Communicate(text, voice, rate=a.rate, pitch=a.pitch).save(path)
                data = open(path, 'rb').read()
                if len(data) > 500:
                    clips[key] = base64.b64encode(data).decode()
                    return
            except Exception as e:
                print('retry', key, e)
                await asyncio.sleep(1 + attempt)
            finally:
                if path and os.path.exists(path):
                    try:
                        os.unlink(path)
                    except OSError:
                        pass
        print('FAILED', key)

async def main():
    sem = asyncio.Semaphore(6)
    await asyncio.gather(*(one(k, t, v, sem) for k, t, v in todo))
    json.dump(clips, open(a.clips, 'w', encoding='utf-8'), separators=(',', ':'))
    print('saved', len(clips), 'clips')

asyncio.run(main())
