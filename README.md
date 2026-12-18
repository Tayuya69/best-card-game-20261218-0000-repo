# REMPAH RAYA — Spice Market Card Duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Tayuya69/best-card-game-20261218-0000-repo/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Tayuya69/best-card-game-20261218-0000-repo/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A bright noon spice-market card duel in the archipelago: you versus rival
merchants across three market stalls. Built for the make.fun bounty
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

## How to play

- Serve `game/` with any static server (or `node serve.ts`) and open it in desktop Chrome. No network needed.
- You and a rival merchant each defend a champion (♥ 30 HP) across **3 market stalls**.
- Coins ◉ start at 1, grow +1 each round up to 8, and refill every turn. Click a card in your hand, then click a stall to play it.
- Cards attack the card opposite them, or the rival champion if that stall is empty. Most cards wait a turn — **Swift** attacks at once, **Guard** shields your champion, **Combo** rewards matching suits (Chili, Turmeric, Clove, Nutmeg), plus **Draw**, **Heal** and **Burn**.
- **Campaign:** beat a ladder of 6 rival merchants; after each win draft 1 of 3 cards into your deck and 1 of 3 relics. Lose and retry with your deck intact.
- Modes: Quick Duel, Campaign, Hard (+6 rival HP), Daily Seed. Full 24-card Codex with suit filter and keyword glossary.
- Keys: `1–5` pick card · `←/→` choose stall · `Enter` play · `A` attack · `E` end turn · `P` pause · `M` mute. Mouse works for everything too.

## Layout

- `game/index.html` + `game/style.css` + `game/src/*.js` — the game, split by job (cards, duel rules, AI, rendering, audio, main shell).
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the output dir and writes `dossier.json`.
- `screenshots/` — cover (mid-duel table), title, draft, Hall of Matches.
- `LICENSE` — MIT.
