# Pelican on a Bike

A one-button high-wire game for Day 5 of Advent of AI Slop. A pelican on a red bicycle circles the wire above a seaside pier. [Play the game](https://bkotrys.github.io/advent-of-slop-05-pelican-on-a-bike/).

Press **Space** or tap the arena just before a red knot. Each knot is worth 10 points. Catch the fish overhead for another 25. A full lap earns 50 points and speeds up the ride. Each retry starts faster than the previous ride. Press **P** to pause. Reloading resets the pace and keeps your best score.

## How it was made

Codex used GPT-6.2-Astra to build the game in TypeScript and Canvas 2D. The built-in image generator illustrated the pier and rider. All sound effects are synthesized with the Web Audio API. The session through play-testing and the share-image capture recorded 3,250,634 tokens, including 3,154,688 cached input tokens and 24,868 output tokens.

## Sources

- The build, publishing workflow, and Advent badge come from the [Advent of AI Slop template](https://github.com/QuesmaOrg/advent-of-slop-template).
- The locally bundled typefaces are [Young Serif](https://fontsource.org/fonts/young-serif), [DM Serif Text](https://fontsource.org/fonts/dm-serif-text), and [Barlow Condensed](https://fontsource.org/fonts/barlow-condensed).
- Original game illustrations are the [seaside pier](./src/art/pier.webp) and [pelican cyclist](./src/art/pelican.webp). The [share image](./public/preview.png) is a screenshot of the game.

<details>
<summary>Artwork prompts</summary>

**Seaside pier**

Wide panoramic scenic backdrop for a 1930s seaside circus arcade game. Landscape illustration, ideally 2.6:1. Full bleed masterful vintage travel poster lithograph on warmly weathered butter yellow and pale apricot paper, navy and muted petrol teal ink, warm ochre, a few vermilion accents, wood engraving hatching, grain, beautiful imperfect ink stippling. Flat graphic shapes and nuanced engraved details, sunlit seaside fairground. Composition is essential: upper and middle LEFT HALF very light spacious cream-peach sky with almost no detail, usable as a title area; a big faded orange setting sun in the upper RIGHT quarter, horizontally hatched clouds over its face; distant ocean horizon low at 70 percent height; at lower RIGHT an intricately engraved seaside pier with a small Ferris wheel, striped big top, pier buildings, flags and trestles, diminishing into sea mist. Silhouetted boardwalk crowd and tiny tents across the very bottom edge. Some teal scalloped surf, screenprinted water texture. Slightly darker foreground pilings. More scenery at the right, light open sky at left. No large foreground characters, no bird, no bicycle, NO high wire or rope, no text, no letters, no logos, no decorative border. Evocative, joyful, a collectible antique European seaside amusement poster.

**Pelican cyclist**

Single isolated character sprite for a beautifully illustrated vintage seaside circus game. A very recognizable white pelican, with a wonderfully oversized long ochre and orange pouched beak, beady intent eye, small red-and-cream striped circus cap, and a flowing brick-red scarf, balancing on and pedaling a fine vermilion old-fashioned bicycle with TWO equally sized thin dark spoked wheels and elegant diamond frame. Side view facing RIGHT, beak extended right, both wheels exactly in profile and touching the same invisible baseline, full bicycle and entire bird contained with small margin all around. One jaunty wing stretches back for balance, wing tips charcoal navy, yellow orange webbed feet on pedals. Bird is riding the bike with no human anatomy. Heroic and funny silhouette, delicate authentic 1930s lithograph / wood-engraving poster art, a hand-drawn dark navy ink outline, subtle hatching and cream feather interior, slightly misregistered colored inks, warm light. No words or text, no hoop, no ground or shadow, no backdrop, no wire, no others. Transparent background including the empty spaces between wheel spokes and bike frame. A clean cutout to composite over a scenic poster.

</details>

## Run locally

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm build` to type-check and produce the static site in `dist/`. Pushing to `main` publishes it through GitHub Actions.
