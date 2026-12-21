# Site data

| File | What it drives |
|---|---|
| `content.ts` | Profile, navigation, research directions and **all publications** (Publications page, homepage, CV page, research map) |
| `research-map.json` | Homepage research map: hub text, 6 processes, 6 fields |
| `projects.json` | Projects page |
| `cv.json` | CV page |
| `places.json` | About page "Places & Perspectives" map |

Notes marked pending (`null` fields, `missing`, `todo`, placeholder boxes) show only on the local
preview (`npm run dev`). They are left out of the published build.

## Research map

The map on the homepage (`src/components/ResearchMap.astro`) has one hub in the middle
("Computational materials science"). The research fields sit on a ring around it. Each field has
one coloured **strand** for every physical process at work in it. Two fields that share a process
are joined by a thin dashed **inner link**. Methods (DFT, molecular dynamics, machine learning)
appear only in the hub's hover line and panel. Nothing is drawn by hand.

- `research-map.json`: hub text, processes (name, colour, one sentence) and fields (name, one
  sentence, **which processes they use**). The field → process tags draw the strands and links.
- Papers come from `content.ts`. Tag a paper with `mapFields: [...]` and `mapProcesses: [...]`.
  A strand gets thicker with every paper tagged with both its field and its process.

### Change what a field shows

Edit the field's `processes` list in `research-map.json`. New strands and inner links appear
automatically. The order of `fields` sets their place on the ring, clockwise from the top.

| Kind | ids |
|---|---|
| Fields | `hydrogen-storage`, `batteries`, `co2-conversion`, `hydrogen-production`, `quantum-photonic`, `raman-thermometry` |
| Processes | `binding`, `conduction`, `redox`, `excitation`, `phase`, `vibration` |

Direct links: `/#hydrogen-storage` (a field), `/#binding` (a process),
`/#batteries--conduction` (one strand, `field--process`) and `/#research-core` (the hub).

## Check it

```bash
npm run build      # fails on malformed JSON; warns "[research map] … unknown …" on a mistyped id
npm run dev        # local preview, with pending notes visible
```

Only add verified facts: title, journal, year, DOI and authorship for papers. The field →
process tags were confirmed by Hind on 2026-12-21. Self-healing is not a research topic.
