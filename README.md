# Matilda's Big Adventure

A tap-to-explore storybook game for one six-year-old. Phaser, TypeScript and Vite, to be wrapped with Capacitor for Android.

## Where things are

- `src/assets/art/` holds every drawing as a separate SVG. To replace one, overwrite the file and keep its viewBox.
- `src/characters/` holds Matilda and Isaac. `*Poses.ts` files are the animations, `Matilda.ts` and `Isaac.ts` assemble the parts.
- `src/art/artLoader.ts` finds the SVGs, draws them at screen resolution and adds the pale outline.
- `tools/art/` holds the scripts that drew the SVGs. `npm run art matilda` redraws only that set. It overwrites hand edits in that set.

## Commands

- `npm install`, then `npm run dev` and open `/characters.html` for the character test page.
- `npm run build:characters` makes that page as one offline HTML file in `dist-characters/`.
- `node tools/poses.mjs out.png matilda walk:0.1,0.3` photographs exact animation moments (needs `npm run dev` and Playwright).

## Stages

1. Character designs: ready for review
2. Living room with simple scenery
3. Isaac's help, hints and the hoover
4. Finished living room art, sound, home screen, saving
5. Kitchen and garden
6. Signed APK
