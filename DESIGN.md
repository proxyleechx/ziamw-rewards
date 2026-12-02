# ZIAMW Rewards: vizuál

Teplý tmavý podklad, zaoblené tvary, jediný žltý akcent. Menej je viac: na úvodnej stránke je len ponuka, bonusy, tri kroky, kde ma nájdeš a otázky.

## Farby (`assets/style.css`, `:root`)
- Podklad `--bg`, karty `--card`, text `--ink` (krémová), tlmený `--muted` a `--soft`.
- Žltá `--sun` len na hlavnej akcii, podčiarknutí sumy a odrážkach. Žiadne ďalšie farebné plochy.
- Farby značiek len v ich logách (`.i-discord`, `.i-kick`, `.i-youtube`).
- Tmavý režim je predvolený, svetlý cez `html[data-theme="light"]`.

## Tvary a písmo
- Písmo Schibsted Grotesk. Karty majú zaoblenie 24 px, tlačidlá a štítky sú pilulky.
- Hlavné tlačidlo je `.play`, ostatné `.btn` sú neutrálne.
- Logá Discord, Kick, YouTube, Instagram, X sú v sprite na začiatku `<body>` (`#i-discord` …), z balíka simple-icons.

## Pohyb
- Pri načítaní sa dopočíta suma, dokreslí podčiarknutie a rozbehnú pruhy v poradí.
- Otázky sa otvárajú plynule cez JS (`assets/site.js`), prepínač témy je posuvný.
- `prefers-reduced-motion` všetko vypína.
