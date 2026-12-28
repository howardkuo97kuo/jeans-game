# Jean's Game

A letters and numbers game for a young child, built as a single web page.

- `block-pals.html` is the whole game. Open it through a web server (for example `python -m http.server`) so it can load `clips.json`.
- `clips.json` holds the voice clips (base64 audio) played by the game. Without it the game falls back to the device's own voice.
- `recorder/` is a small local tool for recording the 26 letter sounds with your own voice. Run `python recorder/server.py`, then open http://localhost:8766.

Activities: finding letters and numbers, big and small letters, letter sounds, building words, sight words, counting, which group has more or fewer, adding, taking away, multiplying (groups, arrays, times tables, skip counting), counting to 100, and tracing.

Every activity has three levels (easy, normal, challenge). Three first-try answers in a row move up a level inside a round; two misses in a row move down one. Tracing goes from a thick guide, to a thinner guide with fewer dots, to tracing from memory. On the top level a gentle timer bar runs (it can be turned off in the grown-ups settings; nothing bad happens when it runs out), and long streaks or speedy rounds earn a bonus sticker.

Pictures are original inline SVG drawings: about 80 of them, three or more for each letter (shown after a right answer and in the letter sound questions), plus sticker pages for pets, zoo animals, fruit and vehicles. Progress is saved in the browser. A grown-ups area (hold the corner gear for 2.5 seconds) has progress charts and settings.

The characters are original designs. Voice clips were generated with Microsoft's Edge text-to-speech.

Also: shapes and colours, and colour patterns (the Shapes card on the home screen); a daily goal ring on the home screen and a weekly report in the grown-ups area; and install-to-home-screen with offline play (`manifest.json`, `sw.js`, `icon.svg`; needs the game to be served over https or localhost).

Princess theme: an original princess (brown hair, gold tiara, red and gold gown) guides the game, with a sunset castle, roses and butterflies behind it and a princess sticker page. The letter and number blocks are still her friends. New: Time (read the clock, find the clock), Animals (names, sounds, where they live), and a Multiply menu (groups, adding up fast, rows and columns, times tables, sharing equally).

Voice tooling: lines the game could not say from `clips.json` are listed in `recorder/missing-lines.txt` (the grown-ups settings can also copy the live list). `python recorder/make_clips.py recorder/missing-lines.txt --voice <the voice used for the existing clips>` makes clips for the missing words so everything sounds like one voice (needs `pip install edge-tts` and internet).
Princess extras: stars from every round unlock six gowns in the Gowns wardrobe; reaching the daily goal gives a daily gift sticker; the home screen has a "Jean picks for you" card that suggests the next activity.

## Princess art
`art/princess.png` is the original character artwork (background removed); `art/princess-head.png` is a head crop. The other files in `art/` are SVG redraws of the same character in different poses and gowns, generated from `princessSVG()` in `block-pals.html`.

## Block art
Letter and number blocks are pastel characters (card, big colored glyph, big eyes, arms, feet). `art/blocks.js` is the readable source of `blockSVG()` and `digitSVG()`; the same code is inlined in `block-pals.html`. Counting stacks still use cubes.

## Grown-ups features (extras.js)
Everything below lives in `extras.js` and in NEW save fields. The save key `blockpals.v1` and every old field are untouched; the first time a v1 or v2 save is opened a raw copy is kept in `blockpals.v1.v1backup` / `blockpals.v1.v2backup`.
- **Dashboard** (hold the gear, Progress tab): play time today and over 14 days, accuracy per subject (all time and last 7 days), weak spots with a "practice these" button. Play time and per-subject days count from the day this version is installed.
- **Daily time limit** (Settings): 15 to 60 minutes. A round in progress can be finished; the next one waits until tomorrow. "+10 minutes today" in Settings. The existing break reminder still works.
- **Players** (Settings): several players, each with their own progress. Player 1 is always the original save (`blockpals.v1`); others use `blockpals.v1.p2`, `.p3` ... and the list is in `blockpals.profiles` (only written once a second player exists). With two or more players the start screen shows who is playing.
- **Backup** (Settings): copy a backup code or download a file, import it on another device. Importing keeps a safety copy of what was on the device (`blockpals.prebackup.*`, last 3).
- **Offline / home screen**: `sw.js` precaches the game; Settings shows whether offline mode is ready. PNG icons are in `art/` for iPhone and Android.
- **Daily quests**: three small quests a day (shown on the home screen). Finishing all three gives a surprise chest.
- **Sound and animation**: richer chimes (rising with a streak), star showers on streaks and round ends, Jean dances on the result screen. "Calm mode" in Settings turns the showers off.
- **Chinese + English** (Settings, Language): menus and picture names also show Chinese; tapping a Chinese word reads it with the device's own Chinese voice. New activity "Word Match" (picture or Chinese to the English word, about 110 words) and about 30 more "Finish the Sentence" questions. New spoken words are listed in `recorder/missing-lines.txt`; run the Make voice clips action with `all` set to false to add them.
