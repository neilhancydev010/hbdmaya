# Same sky

A locked storybook told by a cat, with seven small games and a 3D cake. Free GitHub Pages needs a public repository, so this one holds **no names, stories or photos in readable form**: they live encrypted in `public/vault/`.

## Editing the story
1. `npm install`
2. First time on a new computer: put the phrase in `content/phrase.txt`, then `npm run unpack`.
3. Edit `content/story.json`. Anything starting with `TODO` counts as unfinished. Put photos in `content/photos/` and use their file names. `{her}`, `{him}` and `{cat}` become the names. Each page names a `scene` from `src/art/scenes.js`.
4. `npm run dev` to look at it (run `npm run pack` after each change).
5. Once only: in GitHub, open Settings > Pages and set Source to GitHub Actions. If the live page is ever blank, check this first: "Deploy from a branch" publishes the unbuilt code.
6. `npm run release`, then commit and push. The site publishes itself. It refuses while any `TODO` is left.

`content/` never leaves your computer unencrypted. **Keep your own backup of it and of the phrase.** Without the phrase nothing can be recovered. Use at least four words, because anyone can download the encrypted files and try guesses.

A `hint` in the story is shown to everyone before unlocking.

## Adding a memory later
Add an entry to `"extras"` in `content/story.json`, then do step 6. It appears on the shelf under "New ones":

    { "scene": "gallery", "pic": "moon", "title": "Momos in the rain", "photo": "momo.jpg", "caption": "worth it", "text": ["What happened."], "tap": "And then?", "hidden": "The punchline." }

`photo`, `tap` and `hidden` are optional. `pic` is any picture from `ART` in `src/art/scenes.js`. Use the `gallery` or `gallery2` scene for photos.

## Checking
`npm run build && npm test` plays the whole book on a phone and a laptop screen. Add `?flat` to the address to see the version without 3D.
