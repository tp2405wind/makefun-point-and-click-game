# Lanternlight — The Keeper's Last Night

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tp2405wind/makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tp2405wind/makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Mara's lighthouse has gone dark. By dawn, ships will be approaching the island's rocks. Search the keeper's things and bring the light back.

## Play

Serve `game/` with any static HTTP server. For example, run `python3 -m http.server 8080 --bind 127.0.0.1 --directory game` and open localhost on port 8080 in a desktop browser.

Click an object in the scene to investigate. Select an inventory item and then click where you want to use it. Click the item again or press **Esc** to clear the selection. **Esc** also closes the ending panel. Use **M** or the speaker button to toggle sound.

The four screenshots correspond to `?shot=start&seed=1`, `?shot=discover&seed=1`, `?shot=interact&seed=1`, and `?shot=end&seed=1`. Each state is playable.

## Build the dossier

With Node.js 22.18 or later, run `MAKEFUN_OUTPUT_DIR=./out node main.ts` into a fresh output directory. The command copies the static game and screenshots and writes `dossier.json`. It defaults to `/output` when the variable is unset.

---

<sub>Entered on [make.fun](https://make.fun/?ref=72qpa8b3&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
