# Matilda's Big Adventure

A tap-to-explore storybook game for one six-year-old. Phaser, TypeScript and Vite, to be wrapped with Capacitor for Android.

## Where things are

- `src/assets/art/` holds every drawing as a separate SVG. To replace one, overwrite the file and keep its viewBox.
- `src/rooms/livingRoom.ts` is the living room: furniture, tap areas, reactions, toys and puzzles, all as data. `types.ts` explains every field.
- `src/reactions/index.ts` is the library of reactions a room can use.
- `src/input/` turns taps into intents ("go here", "use this"). `src/player/` moves Matilda. Neither knows about the other.
- `src/game/` runs a room (`RoomScene`), tracks the toys (`Puzzles`) and draws the row of toys (`HudScene`).
- `src/characters/` holds Matilda, Isaac and Annabelle. `*Poses.ts` files are the animations. `Matilda.ts` assembles the cat. `Isaac.ts` and `Annabelle.ts` are measurements and parts for the shared `Person.ts`.
- `src/game/Friends.ts` is Isaac and Annabelle: asking for help, games, hints and picture bubbles. `Helper.ts` walks them about, `Hoover.ts` is the hoover.
- `src/reactions/helps.ts` lists what a helper can do, and Annabelle's games. An object's `help` and `needs` in the room file say who can help with it.
- `src/core/script.ts` runs the little step-by-step sequences that everything above is written in.
- `tools/art/` holds the scripts that drew the SVGs. `npm run art living_room` redraws only that set. It overwrites hand edits in that set.

## Commands

- `npm install`, then `npm run dev`. The game is at `/`, the character test page at `/characters.html`. Add `?seed=3` to get the same toy layout every time.
- `npm run build:web` makes the game as one offline HTML file in `dist-web/`.
- `npm run typecheck`

With `npm run dev` running and Playwright installed:

- `node tools/play-test.mjs 1 2 3` plays the game at high speed with three toy layouts, including random and repeated tapping, helpers, hints and the hoover. Add `--part=puzzles` or `--part=taps` to run half of it.
- `node tools/room-shots.mjs out.png 3 960 vase@1,2.5` photographs places and reactions. `"isaac>cupboard@1"`, `hint@1`, `hoover@1` and `bedtime@2` work too.
- `node tools/poses.mjs out.png matilda walk:0.1,0.3` photographs exact animation moments.
- `node tools/check-web.mjs outdir` checks the built page with the network off (after `npm run build:web`).

## Stages

1. Character designs: approved
2. Living room with simple scenery: approved
3. Isaac's help and hints, Annabelle as playmate and second helper, and the hoover: ready for review
4. Finished living room art, sound, home screen, saving
5. Kitchen and garden
6. Signed APK
