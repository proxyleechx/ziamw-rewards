# ZIAMW Rewards: vizuál

Svet: závodná časomiera a prenosová grafika. Stránka sama hovorí o „pretekoch“, tak vyzerá ako ich tabuľa.

## Farby (`assets/style.css`, `:root`)
- Asfalt `#000` (svetlý režim: betón `#f1f0ec`), panely `--card`.
- Signálna žltá `--sun #ffc21a`: vždy ako celá plocha (pás „Ako začať“, VIP karta, 1. miesto, bežiaci pás), text na nej `#0a0a0a`.
- Farby značiek len na ich vlastných plochách: Discord `#5865f2`, Kick `#53fc18`, YouTube `#ff0033`.
- Zelená a červená len pre stav: online, posun v poradí.
- Tmavý režim je predvolený, svetlý cez `html[data-theme="light"]`.

## Písmo
- Nadpisy, čísla, tlačidlá: Barlow Condensed, kurzíva 900, verzálky.
- Text: Schibsted Grotesk.

## Tvary
- Ostré rohy (`--r: 4px`), žiadne zaoblené karty ani tiene.
- Tlačidlá a štítky sú šikmé tabule (`skewX(var(--skew))`), pri najazdení sa posunú doprava.
- Šachovnica (`--check`) značí štart a cieľ: vrch časomiery, hranica platených miest.
- Kód ZIAMW je evidenčné číslo (`.code`).
- Logá Discord, Kick, YouTube, Instagram, X sú v sprite na začiatku `<body>` (`#i-discord` …), z balíka simple-icons.

## Pohyb
- Pri načítaní: dopočítanie sumy a rozbeh pruhov v časomiere.
- Ostatné len ako odozva na akciu alebo pri prvom zobrazení sekcie. `prefers-reduced-motion` všetko vypína.
