# PinkPantheress Fan Archive

An unofficial, interactive fan site in the Fancy That world: gingham, checkerboard, bows and a deep red, cobalt and cream palette.
Plain HTML, CSS and JavaScript. No build step, works on GitHub Pages.

## Pages
`index.html` home, `discography.html` (releases plus a Spotify album wall), `songs.html` (search, filters, lyric notebook, playlist),
`gallery.html`, `about.html`, `lore.html` (timeline, sample map, facts, palette), `play.html` (sticker studio, memory match, sample quiz, record spinner).

## Music
Songs play through Spotify's official embeds: the floating player in the corner and the album wall.
Signed in to Spotify in the browser you get full songs, otherwise 30-second previews. The player keeps going while you move between pages.
Spotify ids live in `js/data.js` (`SPOTIFY` and the `spotify` field on each track). A track with no id falls back to its album.

## Adding photos
Drop images in `assets/images/` and add a line to the `gallery` array in `js/data.js`.

## Notes
- `assets/album-art/to-hell-with-it.jpg` is the *to hell with it* cover, supplied by the site owner. Artwork belongs to its owners.
- Tracklists and sample credits follow public listings (Spotify, Wikipedia). No lyrics are reproduced.
- Not affiliated with PinkPantheress or her labels.

## Contributors
- [@Mikey-0000](https://github.com/Mikey-0000): creator and maintainer
