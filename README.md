# TIDELEDGER — release a fish and tomorrow pays you interest

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/didinska21/tideledger-0012/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/didinska21/tideledger-0012/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A fishing game for the make.fun best fishing game bounty: **96 fish forms
(24 families × 4 morphs), 12 spots, 18 lures, 36 contracts, 24 gear and
32 tide-weather conditions** across a 7-day ledger. Every catch forces one
decision: **keep** it and sell for shells now (its family price dips
tomorrow), or **release** it for tide credit and its family rises +25%
tomorrow. Release early, harvest the interest late — bank 9,000 shells in
7 days or the tide wins.

## Play

Open `game/index.html` via any static server (no network), e.g.
`python3 -m http.server --directory game`.

- Hold `Space` / mouse — charge the cast; release to cast. Power chooses
  shallow / mid / deep water, and depth chooses the fish.
- Watch the ripples: nibbles are a lie, the big ring + bell is the true
  bite. Press `Space` in the window to hook.
- Reel by holding, ease off on **surges**, reel hard on **rests**, hold
  steady mid-tension through **dives**. Red tension strains the line;
  slack lets the fish run. Each temperament (calm, surger, diver, darter)
  fights in its own rhythm — read it, don't mash.
- `K` keep/sell · `L` release · `A`/`D` spot · `Q`/`E` lure ·
  `M` map of 12 spots · `B` harbour shop · `R` new ledger.

## The ledger system

- **96 fish forms** — 24 families (Cinder Koi, Moon Goby, Void Angler,
  Sunspill Marlin…) each in Dawn, Pearl, Ember and Abyss morphs, with its
  own body, pattern, depth, temperament, weight and market value.
- **12 spots, 32 tide-weather** — every spot favours an hour and a habitat;
  weather × tide changes the bite. The map stars what the hour favours.
- **18 lures, 24 gear** — 6 lure types × 3 materials bend rarity and depth;
  6 gear slots × 4 tiers change hook window, reel speed, line strain,
  day-worth bonus, night bites and tide-credit rate.
- **36 contracts** — land or release counts of a family for shell rewards,
  shown live in the tide ledger beside today's log and tomorrow's prices.
- **7 days, 9,000 shells** — each cast spends an hour (06:00–20:00). The
  ledger panel always shows what the day was worth.

## Layout

- `game/src/species.js` — 24 families × 4 morphs = 96 forms, catch roller
- `game/src/world.js` — 12 spots, 18 lures, 24 gear, 36 contracts, 32 conditions
- `game/src/main.js` — cast, bite reading, surge reel, keep/release economy
- `game/src/render.js` — procedural fish, harbour scenery, ledger, map, shop
- `game/src/input.js`, `game/src/audio.js`, `game/src/random.js` — input, WebAudio synth, seeded RNG
- `main.ts` — Node 22 hand-in: copies game + screenshots, writes dossier.json
- `screenshots/` — real renders of the game (`?shot=cover|map|shop|night`)

MIT licensed. Entered on
[make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200).
