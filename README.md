# Same sky

A locked storybook with three small games and a 3D cake. Free GitHub Pages needs a public repository, so this one holds **no names, stories or photos in readable form**: they live encrypted in `public/vault/`.

## Editing the story
1. `npm install`
2. First time on a new computer: put the phrase in `content/phrase.txt`, then `npm run unpack`.
3. Edit `content/story.json`. Replace every `TODO`. Put photos in `content/photos/` and use their file names. `{her}` and `{him}` become the names.
4. `npm run dev` to look at it (run `npm run pack` after each change).
5. Once only: in GitHub, open Settings > Pages and set Source to GitHub Actions.
6. `npm run release`, then commit and push. The site publishes itself. It refuses while any `TODO` is left.

`content/` never leaves your computer unencrypted. **Keep your own backup of it and of the phrase.** Without the phrase nothing can be recovered. Use at least four words, because anyone can download the encrypted files and try guesses.

A `hint` in the story is shown to everyone before unlocking.

## Adding a memory later
Add an entry to `"extras"` in `content/story.json`, then do step 6. It becomes a new star:

    { "kind": "story", "title": "Momos in the rain", "photo": "momo.jpg", "caption": "worth it", "text": ["What happened."], "hidden": "The punchline.", "reveal": "flip", "tap": "Turn it over" }

`reveal` is `flip`, `pull` or `open`. `photo` and `hidden` are optional.

## Checking
`npm run build && npm test` plays the whole book on a phone and a laptop screen. Add `?flat` to the address to see the version without 3D.
