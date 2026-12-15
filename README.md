# make-fun-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kristinwinfredgi705-ship-it/make-fun-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kristinwinfredgi705-ship-it/make-fun-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** — a spot-the-difference game of six hand-drawn scenes.
Every picture is painted twice by code on a canvas, but the twin quietly
hides a few changes: a colour swapped, a flag gone, a cat turned around,
a lantern shrunk. Click either panel where they disagree; finds ring
both pictures, numbered in the order you found them, quick finds build
a combo with a swift bonus, misses cost a few seconds, and three hints
per scene pulse around a hiding place. Every dealt difference is
guaranteed visible — the mutation table only ever lands on a painting
that actually differs — and the hit circle is generous, crediting the
nearest change. Scenes climb from 5 differences at Harbor Dawn to 10 in
Clocktower Square, with star ratings, a shuffle deal for replays, a
pause key, synthesised chimes, and a keyboard lens (arrows + Enter)
alongside the mouse. No dependencies, no network — it plays offline
from its own files.

## Run it

Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts   # then open http://localhost:8123
```

The hand-in program copies `game/` and `screenshots/` to the output
directory and writes the dossier (Node 22.18+):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entered on [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400).
