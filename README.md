
# J-Popcon Lower Third Template

Dette er en lower-third http-template til CasparCG, designet for J-Popcon. 

## Installation

1. Klon dette repository til din lokale maskine.
2. Naviger til projektmappen og installer dependencies:

```bash
npm install
```

3. Byg projektet med webpack:

```bash
npm run build
```

4. Kopier de genererede filer fra `dist/` mappen til CasparCG's template-mappe (som specificeret i din `casparcg.config`).

## Brug

Gør brug af din favorit CasparCG client, dog anbefales det at bruge [SuperConductor](https://github.com/SuperFlyTV/SuperConductor).

Template dataen skal være i JSON format og følge denne struktur:

```json
{
    "title": "Navn på person",
    "subtitle": "Rolle eller beskrivelse",
}
```

Til SuperConductor er der specificeret GDD, så denne data let kan sættes i interfacet. Derudover, kan man i tilfælde af flere lower-thirds i streg vælge kun at sætte 'Send stop() on stop' for den sidste template, da denne template er specialt designet til at kunne opdatere sig selv uden at skulle stoppe hele animationen.

## Udvikling

For at starte en udviklingsserver med hot-reloading, kør:

```bash
npm start
```

## Licens

Selve templaten er licenseret under AGPL v3.0 License. Se [LICENSE](LICENSE) for mere information.

Billeder er designet af [Stickymaelk](https://www.instagram.com/stickymaelk/) for J-Popkai, disse kan også blive fundet i presse kit'et på [J-Popcon's hjemmeside](https://j-popcon.dk/pages/press/).

Fonten der anvendes er 'Fira Sans' af Carrois Apostrophe, som er open source, kan findes på [Google Fonts](https://fonts.google.com/specimen/Fira+Sans) og er licenseret under [SIL Open Font License, Version 1.1](https://openfontlicense.org/open-font-license-official-text/).

Derudover gøres det brug af [GSAP](https://gsap.com/) til animationer, som er licenseret under [Standard License](https://gsap.com/community/standard-license/).
