# Matilda's Big Adventure

A tap-to-explore storybook game for one six-year-old. Phaser, TypeScript and Vite, to be wrapped with Capacitor for Android.

## Where things are

- `src/assets/art/` holds every drawing as a separate SVG. To replace one, overwrite the file and keep its viewBox.
- `src/assets/sound/` holds every sound as a separate MP3, `fx/` for effects and `music/` for tunes. To replace one, overwrite the file and keep its name. A tune should carry on for half a second past the point where it repeats (see `TUNE_LENGTH` in `src/audio/sound.ts`).
- `src/rooms/index.ts` lists the rooms, and the doorways on the home screen.
- `src/rooms/livingRoom.ts` is the living room: furniture, tap areas, reactions, toys and puzzles, all as data. `types.ts` explains every field.
- `src/reactions/index.ts` is the library of reactions a room can use.
- `src/input/` turns taps into intents ("go here", "use this"). `src/player/` moves Matilda. Neither knows about the other.
- `src/game/` runs a room (`RoomScene`), tracks the toys (`Puzzles`) and saves progress. `HudScene.ts` is always on top: the row of toys, the home and sound buttons, and the curtain between screens.
- `src/game/HomeScene.ts` is the home screen. `toyPlay.ts` says what each toy in the basket does, and how Matilda plays with it.
- `src/core/save.ts` remembers the basket, unfinished rooms and the sound setting, on the device only.
- `src/audio/sound.ts` plays everything.
- `src/characters/` holds Matilda, Isaac and Annabelle. `*Poses.ts` files are the animations. `Matilda.ts` assembles the cat. `Isaac.ts` and `Annabelle.ts` are measurements and parts for the shared `Person.ts`.
- `src/game/Friends.ts` is Isaac and Annabelle: asking for help, games, hints and picture bubbles. `Helper.ts` walks them about, `Hoover.ts` is the hoover.
- `src/reactions/helps.ts` lists what a helper can do, and Annabelle's games. An object's `help` and `needs` in the room file say who can help with it.
- `src/core/script.ts` runs the little step-by-step sequences that everything above is written in.
- `tools/art/` holds the scripts that drew the SVGs. `npm run art living_room` redraws only that set. It overwrites hand edits in that set.
- `tools/sound/` holds the scripts that made the sounds. `npm run sound meow purr` remakes only those, `npm run sound music` only the tunes. It needs ffmpeg. `node tools/sound/check.mjs` measures every file.

## Commands

- `npm install`, then `npm run dev`. The game is at `/`, the character test page at `/characters.html`. Add `?seed=3` to get the same toy layout every time, and `&room=living_room` to skip the home screen.
- `npm run build:web` makes the game as one offline HTML file in `dist-web/`.
- `npm run typecheck`

With `npm run dev` running and Playwright installed:

- `node tools/play-test.mjs 1 2 3` plays the game at high speed with three toy layouts, including random and repeated tapping, helpers, hints and the hoover. Add `--part=puzzles` or `--part=taps` to run half of it.
- `node tools/room-shots.mjs out.png 3 960 vase@1,2.5` photographs places and reactions. `"isaac>cupboard@1"`, `hint@1`, `hoover@1` and `bedtime@2` work too.
- `node tools/home-test.mjs` checks the home screen, buttons, saving, pausing and real sound output.
- `node tools/home-shots.mjs out.png 1280x800 look toy:mouse@2` photographs the home screen.
- `node tools/poses.mjs out.png matilda walk:0.1,0.3` photographs exact animation moments.
- `node tools/check-web.mjs outdir` checks the built page with the network off (after `npm run build:web`).

## Credits

The title is drawn from the Baloo 2 typeface (SIL Open Font License). Everything else is original.

## Stages

1. Character designs: approved
2. Living room with simple scenery: approved
3. Isaac's help and hints, Annabelle as playmate and second helper, and the hoover: approved
4. Finished living room art, sound, home screen, saving: ready for review
5. Kitchen and garden
6. Signed APK
