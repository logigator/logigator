# Screenshots

Generates the images the product shows, by driving a real editor: `window.__logigator`
(the [automation API](../../docs/automation.md)) puts the circuit, camera, tool,
simulation, selection, tabs and inspection windows where a shot needs them, and
Playwright handles the rest — the chrome the API deliberately does not model
(menus, dialogs) and the gestures a shot is _of_ (the scissor marquee).

One run is one **target**, and a target owns what is specific to the images it
produces: its shot list, the colour schemes it runs, the window it frames, where
a capture lands and what it is called. Five exist:

- **`docs`** — the in-editor documentation's screenshots
  (`logigator-docs/src/pages/<lang>/images/`), dark and single-themed. Every
  language gets its own sub-directory; a board shot carries no interface text
  and comes out byte-identical in all of them, so only the English capture of it
  is written and the others fall back to that one.
- **`web`** — the features page's tour figures
  (`logigator-web/src/assets/tour/`), four languages × two colour schemes,
  English still the fallback — per scheme now.
- **`hero`** — the home page's hero board (`logigator-web/src/assets/`): the
  `hero-marquee` circuit running, as a still and as its animated loop, in both
  colour schemes. See [The hero board](#the-hero-board).
- **`examples`** — the previews of the seed account's examples
  (`logigator-api/examples/`), both colour schemes, beside the documents they
  show. See [The examples](#the-examples).
- **`install`** — the browser's install dialog (`logigator-editor/public/`): two of
  the documentation's shots, English and dark. Run it as `yarn capture install ../..`.

**Every image a target writes is lossless WebP**, animated for the
step-throughs. It is the targets' only output format; `lib/webp.ts` is the only
encoder they go through. The one exception is the site's social card, which is
not a target at all — see [The social card](#the-social-card).

## Setup and running

A standalone package with its own `yarn.lock` and `.yarnrc.yml`, so a root
`yarn install` neither sees nor installs it:

```bash
cd logigator-editor/tools/screenshots && yarn install   # once
```

That also fetches a Chromium build into Playwright's shared browser cache.

The tool is TypeScript that Node runs as it is — its own modules are stripped
of their types on load, so they keep to syntax that can be erased, and relative
imports name their `.ts`. Nothing is built; the type checker is a separate step:

```bash
yarn typecheck   # from logigator-editor/tools/screenshots
```

It checks the shots against the editor's own automation facade
(`src/app/automation/automation-api.model.ts`) and translation keys, and the
cloud fixtures against the contract's schemas, so a renamed call, a reworded key
or a new required field is an error before it is a failed run. The repo source
the tool loads at run time — core's origin codec, the contract's schemas — is
written for the bundler rather than for Node, so `lib/runtime.ts` resolves its
aliases and compiles it with TypeScript's `transpileModule` on load.

```bash
yarn start:editor:prod --define "AUTOMATION_API=true" --no-watch   # the editor to shoot
cd logigator-editor/tools/screenshots
yarn capture docs ../../../logigator-docs
```

`yarn capture` is `node run.ts`, run from the tool's own directory, which is
what relative paths on its command line resolve against.

The second argument is **the consuming package's own root**, not a scratch
directory: the captures land where the app imports them from and the run then
rewrites that package's import map in place, so the trees the images are shot
into are the trees that are committed. There is no copying-over step and no
out-dir to keep — a run against `/tmp` produces a complete set of pictures
nothing references. `docs` writes `logigator-docs/`, `web` writes
`logigator-web/`.

Shoot against the **production** configuration, not `yarn start:editor`: every
developer switch in `src/define.d.ts` defaults to off there, so the Debug menu
and the red grid borders stay out of every shot — and so does any switch added
later. `AUTOMATION_API` is the one that has to come back on, because the script
drives the editor through it; forgetting it is safe, since `Editor.open()`
probes for the facade and aborts rather than producing wrong shots. No source
edit is needed for any of this.

`--no-watch` keeps the dev server from rebuilding while a run is going. The
`docs` target writes into `logigator-docs`, which the editor imports, so a
watching server picks up each capture, rebuilds and reloads the page under the
next shot, which then fails with "Execution context was destroyed".

Nothing outside the directory you name is touched.

### Options

```
<target>          required, first positional: a folder under targets/
<out-dir>         required, second positional: the tree the captures land in
--only <shots>    capture just these shots (comma separated)
--lang <codes>    languages to capture (default: every language the origin speaks)
--theme <schemes> colour schemes to capture (default: what the target declares)
--base <url>      where the editor is served (default: what the target declares)
--no-baseline     write every pass instead of falling back to the first one
--headed          run the browser headed
```

Keep `en` in `--lang` whenever you can: it is the baseline each colour scheme is
compared against, and without it every capture is written, including the ones
that only duplicate an English picture. `--base` also takes an HTTPS development
instance — certificate errors are ignored.

Shots run as a [listr2](https://listr2.kilic.dev) task list grouped by colour
scheme and language, each line naming the step it is on. A failing shot is marked
and the run carries on; the exit code is 1 if any failed, and no registry is
written. Piped output drops to one line per event.

### What each target needs running

`docs` shoots the editor by itself. `web` shoots the site, whose features page
sits beside the editor at the same origin, so it wants the dev compose stack
(`docker compose up proxy editor web`) and an editor built with the automation
API on. The `web` target's media arrives with the features page itself — its
shot list is empty until then, and a run says so rather than writing an empty
registry.

## What a shot is

`targets/<name>/shots.ts` is the shot list. Each entry names the image it
produces and a `run(editor)` that stages the editor and returns what to capture:

```ts
{
  name: 'negated-gate',
  async run(ed) {
    await ed.load('negated-gate');
    return { clip: await ed.contentClip({ pad: 1.5 }) };
  }
}
```

Every shot gets its own browser context with the theme, language and preferences
pinned before the first paint, so nothing depends on run order. The language and
the colour scheme travel as the origin-wide `preferences` cookie — the one
mechanism every app on the origin reads them from, whose codec core owns and
`lib/origin.ts` loads rather than restates.

Nothing in a shot spells an interface label out: menus, dialog tabs and buttons
are named by translation key, which `lib/i18n.ts` resolves out of the editor's
own `src/i18n/<lang>.ts`. A reworded label moves the shot with it, and a key
that no longer exists fails the type check, and by name at run time, instead of
timing out on a missing element.
Clips likewise come from element boxes rather than from markup added for the
tool, and every grid ↔ CSS-px conversion goes through the camera's own mapping.

### Animated shots

The animated images are step-throughs, not motion capture: two settled states of
one scene, a tick or a switch apart. A shot captures frames into memory with
`editor.snap()` and returns them; the runner encodes an animation instead of a
still:

```ts
const frames = [await ed.snap({ clip })];
await ed.setInput(lever.id, true);
await ed.runUntilSettled();
frames.push(await ed.snap({ clip }));
return { frames }; // → one animated WebP, 1200 ms per frame
```

Every frame must use the same clip; `delay` overrides the frame time. The shots
that just flip a switch share `switchedFrames()`.

### Cloud shots

`account-menu`, `open-cloud`, `upload-to-cloud` and `share-component` run
against `lib/cloud-api.ts` — fixed projects, components, dates and one share
link, served by intercepting `/api/**` and setting the `isAuthenticated` cookie.
The share link's host is whatever `--base` points at.

## Editing the circuits

`circuits/*.json` are ordinary editor exports, shared by every target. To change
a scene,
open its file in the editor (**File → Open → From File**), redraw it, and export
it back over the same name (**File → Export to file**) — do not hand-edit the
coordinates, they are delta-encoded.

A v1 file embeds a frozen copy of every custom component in its circuit, which
is also how the custom-component shots get their masters: `library.edit`
restores the embedded copy into the browser library and opens it in its own tab,
filling the palette's _User Components_.

## Framing and encoding

Everything is captured at `deviceScaleFactor: 2` — "200% zoom", so both the DOM
chrome and the PixiJS canvas come out at 2×. Playwright clips are always CSS px;
the renderer applies the scale. Close-up board shots pin the camera to
`BOARD_ZOOM` so a gate is the same size on every page; a shot sharing its frame
with chrome that sets its own size goes further up the zoom ladder.

`context.viewport` sizes the window per shot, and shots whose subject spans it
use `NARROW_VIEWPORT`. Framing is measured rather than assumed, so most of it
follows a longer language on its own. The exception is the tool bar: it is laid
out `flex-wrap`, so a viewport fitting the English bar can silently fold another
language's in two — the shots that frame the chrome call
`requireSingleRowToolBar()` and fail instead, and the fix is a wider
`NARROW_VIEWPORT`.

Stills and step-throughs alike are **lossless WebP** through sharp. Lossless,
because the editor draws anti-aliased text and hairlines over flat ground, which
is the case lossy WebP handles worst — measured on the tracked captures, the
whole tree came out 1.89× smaller than the quantized PNGs and GIFs it replaced.
libwebp is deterministic, so re-capturing an unchanged shot produces identical
bytes and leaves the tracked image alone. Captures themselves repeat to within a
handful of antialiased border pixels.

A long loop can name a keyframe interval (`keyframes` on what a shot returns).
sharp's animated encoder offers no such setting and stores every frame as a
change to the one before, so a browser showing a frame it skipped to decodes
the loop from its start. For such a loop `lib/webp.ts` writes the container
itself: every Nth frame whole, the rest as the rectangle that changed with its
unchanged pixels transparent and blended over the frame before — each frame
still encoded by sharp. It decodes what it wrote and compares every frame
before handing it back. The step-throughs name no interval and keep sharp's own
encoder, and with it their tracked bytes.

## The hero board

```bash
yarn capture hero ../../../logigator-web
```

Two files per colour scheme, which the home page names in its stylesheet:
`hero-board-<scheme>.webp`, the still, and `hero-board-animated-<scheme>.webp`,
the loop. The page shows the loop, and the still instead under
`prefers-reduced-motion`; the social card is cut from the dark still. Both
cover the same region, the still being the loop's first frame. A page coming
back from the background skips to where the loop is by the clock, and Chromium
decodes every frame between the last whole one and that one, about 5 ms each
whatever their size. So every twelfth frame is stored whole — see
[Framing and encoding](#framing-and-encoding) — which bounds that stall at
about 60 ms; every sixteenth was 90 ms, every eighth 40 ms at a third more
bytes. The target writes no registry — its names are fixed.

Neither is a screenshot. The frames come out of the editor's own image export
(`editor.renderImage`, over the automation API's `renderImage`), with the
simulation's state in them, whatever the window and the camera. They cover
only what the page shows: the matrices, the board right of them, and the board
left of them as far as centres the matrices in the right half of a frame,
which is what a narrow page zooms onto, less that frame's first
`HIDDEN_COLUMNS`, which lie under the opaque part of a wide page's scrim at
every width. The page sizes the board by its width in columns
(`--hero-columns`), so a change to either is a change to both. The region is
computed from where the matrices are (`getBounds`), so a redrawn circuit moves
it along.

The shot boots the simulation, runs one lap to fill the RAM, and then takes one
frame per displayed frame for a lap — 128 frames at 125 ms — always at the same
point of the circuit's cycle: just past a frame boundary, where the matrices'
clock fires and the display still holds the finished frame. Only what moves
once a column moves changes on screen, so the loop reads as a circuit at work
rather than as flicker.

To change the circuit, edit `circuits/hero-marquee.json` as any other scene —
open it in the editor, redraw, export it back over the same name — and run the
target again, then the social card, which is cut from the dark still. The
clock's speed is read off the circuit. How many pulses draw one displayed
frame, how many frames make a lap and where in the cycle the display holds
still are not in the file, so they are constants at the top of
`targets/hero/shots.ts`; the shots check the display is not redrawing at the
sampling point and that a lap comes back to its first frame, and fail naming
the constant to update rather than writing a torn or jumping loop.

## The examples

```bash
yarn capture examples ../../../logigator-api
```

The site's examples are documents in the API's seed account, and
`logigator-api/examples/` is where they are checked in: `examples.json` names
each one by slug, its document is `<slug>.json`, and this target writes its
preview beside it as `<slug>-light.webp` and `<slug>-dark.webp`. The API's
`db:seed-examples` uploads that pair with the document, so a seeded example has
its preview without anyone signing in as the account and opening it.

One shot per slug the manifest names, read when the target loads, so a new
example needs no edit here. Each imports the document exactly as the seed will
store it and renders it through the automation API's `renderPreviews` — the
`BoardSnapshotService` path a cloud save uploads by, square and transparent, not
the image export. A preview has no interface text, so English is the only pass,
and the names are fixed, so there is no registry.

To change an example, open its `<slug>.json` in the editor, edit it, export it
back over the same file, run this target, then the seed. The seed rewrites a
preview only along with its document, so a run that re-rendered unchanged
documents — after a change to how the board draws — is seeded with
`--previews`.

## The social card

`social-card.ts` composes `logigator-web/public/assets/social-card.png`, the
`og:image` of every site page that has no card of its own and of the editor. It
drives no editor: the card is the home page's hero in the dark scheme, so it
composes the hero render the site already ships
(`logigator-web/src/assets/hero-board-dark.webp`) under the same scrim, with the
wordmark and the line on the left and the API share card's chrome — the green
top edge, the domain, the ground.

```bash
yarn social-card   # from logigator-editor/tools/screenshots
```

It passes the website's package root, which is the one argument
`social-card.ts` takes. Everything a later adjustment
touches is a named constant at the top of the file: `HEADLINE` (the line, broken
by hand, with the accented words marked), `BOARD_SCALE` (the board's size,
pinned top-right as the page pins it), `SCRIM`, `WORDMARK` and `DOMAIN`. A
re-shot hero is
a re-run away from a matching card.

It is PNG, not WebP: link unfurlers rather than browsers read an `og:image`,
several of them read no WebP, and nothing negotiates a format with them. The
type is the API card's own TTFs, found through its `fonts.conf`, since sharp's
fontconfig substitutes a missing face silently.

## Running in a container

Point the script at a browser and give it software rendering:

```bash
LOGIGATOR_SHOTS_BROWSER=/usr/local/bin/pw-chromium \
LOGIGATOR_SHOTS_BROWSER_ARGS="--no-sandbox --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader" \
yarn capture docs ../../../logigator-docs
```

Software-rendered canvas output can differ subtly from a GPU machine's, so
generate the images from one consistent environment.
