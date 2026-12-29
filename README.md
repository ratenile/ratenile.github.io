# RateNile — AED→EGP rate comparison

Arabic-first remittance rate comparison for Egyptians in the Gulf. Static web app,
15-minute rate pipeline, Android wrapper later.

```
app/            static site (no build step)
  index.html    one screen: amount → EGP per provider
  sources.html  where the rates come from (the legal page)
  app.js        data load, ranking, rate alert, i18n (ar/en)
  styles.css    design system, RTL-native, dark/light
  data/rates.json   written every 15 minutes by the pipeline
fetcher/        Playwright fetchers + rates.json writer
.github/workflows/rates.yml   15-minute cron
```

## Run locally

```bash
cd app && python3 -m http.server 8080
```

## Refresh rates

```bash
cd fetcher && npm i && node fetch.mjs
```

Uses the system Chrome by default (`CHROME_PATH` to override) and `playwright-core`.
In CI it runs on the full `playwright` package with its own Chromium.

## Data contract (`app/data/rates.json`)

```json
{
  "schema": 1, "corridor": "AED-EGP", "generated_at": "ISO",
  "market": { "rate": 14.66, "source": "Wise mid-market", "at": "ISO", "history": [{"t": 0, "v": 0}] },
  "providers": [
    { "id": "alansari", "rate": 14.4718, "payout": ["bank","cash"],
      "source_url": "…", "source_ts": "ISO", "status": "live|stale|unavailable", "strikes": 0 }
  ]
}
```

Rules the pipeline enforces: a failed provider keeps its last good rate marked `stale`;
three consecutive failures drop it to `unavailable` (never a guessed number). The market
line is mid-market only and never appears in the ranking.

## Providers (v1)

| Provider | How | Status |
|---|---|---|
| Al Ansari Exchange | headless render, reads "1 AED = … EGP" | live |
| Al Fardan Exchange | on-site calculator (Transfer Rate) | live |
| Emirates Islamic | published FX board, SELL column inverted | live |
| LuLu Exchange | converter widget → private gateway | blocked from many IPs; retried with cooldown |
| Wise | public mid-market JSON + 7-day history | reference line only |

## Identity

No personal name, no work email, no employer reference anywhere in the code, copy or
assets. Ranking is mechanical (amount received). Not affiliated with any provider.

## Next

- Cloudflare Pages deploy (needs a host account/token).
- Capacitor 8 Android wrapper + APK in Actions.
- Add providers as their fetchers prove stable (Emirates Islamic, Remitly).

## Renaming the app

The name appears in exactly five places; nothing else hard-codes it:

1. `app/index.html` — `<title>`, `.brand-name`, the meta description, and the `aria-label` on the brand link
2. `app/sources.html` — `.brand-name` and `<title>`
3. `app/manifest.webmanifest` — `name`, `short_name`
4. `app/app.js` — `I18N.ar['app.name']`, `I18N.en['app.name']`, and the notification title in `checkAlert()`
5. `capacitor.config.json` — `appName`

Before locking a name: check the Play Store listing, the `.com`/`.ae`/`.app` domains, and the Instagram/X handles.
