# black-friday-deals

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/quick-kestrel-50/black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/quick-kestrel-50/black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**DEAL OR NO DEAL — a Black Friday 2026 deal finder that calls the bluff.** 49 real deals from Amazon, Walmart, Best Buy and Target, every price read from a retailer listing or a deals roundup that names the store on Black Friday itself, 27 Nov 2026 — and every deal gets a verdict: NEW LOW, REAL DEAL, GOOD or OK, with the evidence in one line.

## What it does

- **The table** (`#/`): all 49 deals on one dense screen — product, store, sale price, usual price, discount %, dollars saved, verdict — with live search, category / store / verdict / minimum-discount filters, and sorting by biggest % off, most dollars saved, lowest or highest price.
- **Biggest cuts** (`#/biggest`): all 49 deals ranked by discount, biggest first.
- **Deal pages** (`#/deal/<id>`): the verdict and its evidence, the full price facts, when the price was checked and where it was read, the store link, and more deals in the same category.
- **How checked** (`#/how`): the method — what was read, when, and what each verdict means — plus the warnings (prices move; a big % off a price nobody paid is not a deal).
- Real data, visibly sourced: 49 deals, 44% average discount, $8,726 total savings, 8 record-low prices. Nothing is invented; nothing is a placeholder.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Plain static files, no build step, no network requests. `main.ts` hands the site in the way the kit's starter does (copies `app/` and `screenshots/` to `/output` and writes `dossier.json`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=quick-kestrel-50-3419&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
