# Changelog

All notable changes to Logigator are recorded here. The most recent release is
listed first.

## [Unreleased]

### ✨ Added

- **📴 The editor without an internet connection.** Once you've opened it, you can
  keep building and simulating offline. Local projects are all there; cloud projects
  need a connection.
- **The editor as an app.** Install it with File → Install App and open it from your
  desktop or home screen, in browsers that support it.
- When a cloud project can't be saved, you can now export it as a file or copy it to
  your local projects, so your work isn't lost.

## [2.4.1] - 2026-12-23

### 🐛 Fixed

- Files ending in .lgix can now be picked on iPads and iPhones when you open a
  project from a file.
- Dragging on the board no longer jumps back at random when you let go in Chrome
  or Brave on a Mac.

## [2.4.0] - 2026-12-22

### ✨ Added

- If a cloud project or component was changed in another tab or on another device,
  saving now lets you keep your version as a copy, reload or overwrite.
- Help → Start Tutorial starts the tutorial whenever you like, on phones from the
  project menu. Show Tips Again now only brings back the tips.
- The first time you add a negation bubble to a port, a tip explains what it does.
- Tapping a port of a custom component with the Wire tool now tells you that these
  ports can't have negation bubbles.
- **Unsaved circuits can be restored.** If the tab closes or crashes before you
  save, the editor offers your unsaved work the next time you open it.
- When a new version of Logigator is out, the editor tells you and offers to
  reload, saving your work first if you like.

### 🔄 Changed

- The website's menu on phones is easier to use, with larger links, a button that
  opens the editor and direct links to community projects and components.
- The website's header now has a button that opens the editor. My Projects and
  My Components moved to the account menu, and the editor's account menu has them
  too.
- The editor's settings moved out of the account menu into a dialog of their own,
  with each setting explained. Open it with Edit → Editor Settings, or from the
  project menu on phones.
- The bug report form in the editor now asks what you did and what went wrong, and
  you can leave an email address if you'd like an answer.
- User Components is always in the component list. While you have none, a button
  there creates your first one.
- The component settings show two lines of a long description, with a button for the
  rest, so they cover less of the board on tablets.
- The text of a label opens for editing as soon as you place it. The settings shown
  while placing no longer offer a text for all new labels.
- When a project can't be saved in the browser, the error message now offers to
  export it as a file, so your work isn't lost.
- The editor now asks your browser to keep projects saved in it, and explains what
  may have happened when one is missing.

### 🐛 Fixed

- Cloud projects and components that contain two versions of the same component can
  be saved and uploaded again.
- The simulation now also starts on older computers whose processor used to be too
  old for it.
- After you edit the name, symbol or description of a cloud component, saving it no
  longer claims that it was changed somewhere else.
- Holding down Ctrl+S or the shortcut that starts the simulation no longer repeats
  it, and the save dialog no longer opens several times.
- The editor no longer asks for a bug report when a browser extension causes the
  error.
- iPads with a current version of Safari are no longer told that their browser is
  not supported.
- Importing a file that can't be opened now says why: it isn't a Logigator file,
  it is damaged, or it was made with a newer version.
- Adding a shared circuit to your library while signed out now shows a hint with a
  button to sign in, instead of an error.
- Opening another project while pasted parts are still floating no longer leaves you
  with a board that doesn't respond.
- The Edit menu can no longer change a circuit while it is being simulated, which
  could make the simulation fail.
- Saving in the browser no longer fails until you reload the page when the browser
  has closed its storage in the background.
- Editing a component that you uploaded in another tab now opens it from the
  cloud, and one that no longer exists disappears from the list.
- The simulation no longer fails to start after a brief connection problem, and a
  message says so if the simulator can't be loaded.
- The board no longer freezes for good when the browser takes its graphics away,
  for example after a long time in the background.
- Messages in the corner of the screen now appear in front of an open dialog instead
  of behind it.

## [2.3.1] - 2026-12-15

### 🔄 Changed

- The editor and the website load faster on your first visit and after an update,
  with about a fifth less code to download.
- Signing in with Google or linking a Google account now lets you pick which
  account to use every time, instead of taking the one you're signed in to.

### 🐛 Fixed

- The reason field in the Report dialog no longer looks squashed before you pick a
  reason.

## [2.3.0] - 2026-11-30

The **whole website is rebuilt** to match the editor, with the documentation
now right on the site. In the editor, wires show conflicting signals as they
happen, and a gamepad, a keyboard and a terminal let your circuits take input
and print text while they run.

### ✨ Added

- **🌐 A rebuilt logigator.com.** A fresh home page and redesigned pages
  throughout, the documentation and the changelog right on the site, and every
  example reworked with five new ones, so each built-in component appears in at
  least one.
- **🟠 Conflict highlighting.** During simulation, a wire whose outputs disagree
  now turns orange, so a short circuit shows itself the moment it happens. The
  wire still counts as 1 as long as at least one output on it is 1. It is on by
  default, a tip explains it the first time, and the "Highlight conflicts"
  setting turns it off.
- **🎮 Gamepad, keyboard and terminal.** Play a circuit on an on-screen
  controller, with your own keys or a real gamepad, two players at once. Type
  into it live or paste a whole text, and watch it print to a terminal while
  the simulation runs.
- **🔗 Share pages.** A shared link opens a page showing the circuit, its author
  and its stars, ready to open in the editor or save as your own copy. Pasted
  into a chat, it unfurls as a card with your circuit, and you can embed it in
  other pages.
- **🔒 Private projects and components.** Besides "Anyone with the link" and
  "Everyone", "Only you" keeps a document to yourself. Its link stays the same
  whichever you pick, so you can hand it out again later.
- **More to discover in the community.** Browse by trending, now the default,
  search as you type, and find a bio, a website and links on a member's profile,
  along with the stars their work has collected. A published project or
  component with nothing on it stays out of the listings. Names and descriptions
  in another language translate with one click, and every example reads in your
  language.
- A Report button on shared projects and components, for anything illegal,
  hateful or spam. Every report is read by a person.
- **Descriptions with formatting.** Bold, lists, links and more in descriptions
  and bios, edited right in place. Every built-in component's description in
  the editor uses it too.
- **A live view of RAM.** Tap a running RAM to watch its contents in a hex view
  that follows the address being read.
- **Help where you need it.** Windows and dialogs carry a help button that opens
  the right section, every setting explains itself beside its switch, and the
  rewritten documentation has a reference for every component and a page for
  phones and tablets.
- **A button that stays on while you hold it.** The button that sends a single
  pulse is now called the Pulse button.
- **Lossless WebP image export**, where your browser supports it. WebP is only
  offered where your browser can write it.
- Sign Up next to Log In in the editor's account menu.
- A notice when your browser is older than the editor is tested with.

### 🔄 Changed

- **Components closer to real parts.** A new clock puts out a square wave, on
  for as long as it was off, so one cycle takes twice its Delay. A new RAM
  shows the addressed word right away. The pulse and reading on the clock stay
  available as options. A new demultiplexer takes its select lines first, and a
  new encoder says whether any input is on. Circuits saved before keep working
  as they did.
- **⚡ Large circuits open faster and pan smoothly.** Parts of the board you
  can't see are no longer prepared up front, so big circuits appear sooner and
  keep up with your screen while you pan, even zoomed out.
- **Large circuits save faster and take far less space**, in the cloud and in
  your browser.
- **One speed control.** A single button picks every frame, a fixed speed of up
  to 10 MHz, or as fast as possible, and lists the frequency each clock on the
  board runs at.
- **Smooth zooming.** The mouse wheel and the trackpad zoom smoothly at the
  pointer, and the middle mouse button pans the board as well as the right.
- **A palette grouped by function**: logic gates, inputs, outputs, adders and
  selectors, memory and timing. Categories you fold stay folded.
- A component you are placing is centred on the pointer.
- Text components hold up to 1,000 characters, twice as many as before.
- A ROM can have up to 12 address inputs, for 4,096 words instead of 2,048.
- The switch for tips sits with the other editor settings, and turning it off
  ends a running tutorial.
- An account whose email address isn't confirmed within 90 days is deleted.
- **A tidier What's New.** Each release in the editor's What's New dialog now
  opens with its version and a date written out in your language.

### 🗑️ Removed

- The links to the old editor in the Help menu and the bug report dialog. The
  old editor retires with this release.
- The download page for the old desktop app.

### 🐛 Fixed

- A negated input on an LED or segment display now inverts what it shows, and
  plugs and tunnels no longer take an inversion that had no effect.
- Undoing or redoing a port inversion shows the change right away.
- A text label can be selected by clicking its text, and image exports include
  all of it.
- A newly placed or pasted input or output plug becomes the last port of its
  kind instead of the first.
- The first Back after opening the editor leaves it instead of staying on the
  same page.
- Copying, pasting or simulating a very large circuit no longer fails.
- Edit contents works on a ROM you are about to place, and what you enter is
  placed with it.
- Components, and projects uploaded from your browser, get a preview picture
  instead of a placeholder.
- A tip that comes up while another is showing waits its turn instead of being
  skipped.
- An LED Matrix inside a custom component now lights up in the component's
  watch.
- Editor links with added parameters, such as the ones Facebook or a campaign
  appends, open the shared or saved circuit instead of failing to load.

### 🔒 Security

- Changing your email address asks for your password, and a new password signs
  you out on your other devices.
- Asking for a password reset no longer reveals whether an address has an
  account.

## [2.2.0] - 2026-09-17

### ✨ Added

- **Selections you can add to.** Hold Ctrl — ⌘ on a Mac — and a click adds the
  component or wire under the pointer to the selection, or takes it back out,
  while a selection box adds what it covers to what you already had. Rebind the
  key in the shortcut settings, beside Cut Wires at Selection Edge.
- **Selection inside the Wire Tool.** A tap that hits neither a port nor a
  crossing now selects the smallest element under the pointer, so you can
  delete, copy or nudge it in place.
- **Selection moves with the Pan tool.** Dragging the current selection moves it
  instead of panning the board; a press anywhere else pans as before. The new
  "Drag selection in Pan mode" setting turns this back off.

### 🐛 Fixed

- A double click with the Wire Tool takes back the tap it repeats, so a double
  click on a port draws the wire you were reaching for and leaves no stray
  negation bubble behind.
- Clicking the empty space inside your selection's outline no longer clears it.
- Long menus and their submenus scroll instead of running off the bottom of the
  window on a short screen.
- On Apple platforms in Chromium-based browsers, ⌘ is recognized where Ctrl was
  shown before.

## [2.1.3] - 2026-09-16

### 🐛 Fixed

- Starting a simulation no longer fails when a component's number setting holds a
  decimal value, such as a clock delay of 1.9, or one larger than the simulation
  accepts. Such a circuit loads with the value rounded and capped, and saves back
  as a whole number.
- Placing a custom component now keeps the direction and the options you set for
  it in the settings panel, instead of always dropping it facing the same way and
  discarding them.
- A component you are about to place can be turned before you drop it: press R or
  Shift+R, or use the rotate buttons in the tool bar. A placement you are already
  dragging turns too, and the next component of that type starts in the direction
  you turned this one.

## [2.1.2] - 2026-09-10

### 🐛 Fixed

- Rotating a phone or tablet no longer crashes the editor.
- Repairing wires while a simulation is running no longer crashes the editor. The
  simulation is stopped first.
- A share link to a custom component now opens it the way your own components
  open: named in the title bar, and ready to be cloned into your components.
- Coming back with the browser's back button no longer leaves menus, dropdowns
  and tutorial hints stuck.
- Links inside the editor's help and changelog now jump to the right heading in
  every language.
- Where two port tips meet, tapping with the wire tool now inverts the port on
  the side you tapped instead of the one facing it.
- The editor stays usable when a move or a paste cannot be completed.

## [2.1.1] - 2026-08-31

### 🐛 Fixed

- The editor now opens in the language and theme you use everywhere else on
  Logigator, and switching either one inside the editor changes it across the
  whole site.
- On a first visit, the editor picks its language from every language your
  browser asks for, instead of only the first one.

## [2.1.0] - 2026-08-06

### ✨ Added

- **One-step updates for outdated components.** Bring every placed instance of
  an outdated custom component up to date at once, from the settings panel. The
  palette marks components whose placed instances are behind.
- **A look inside shared components.** Open the custom components embedded in a
  shared circuit, read-only. Nothing is added to your library.

### 🔄 Changed

- Paste no longer needs a selection on phones and tablets, and pasted elements land
  under the cursor instead of where they were copied from.
- The Ports panel now leads the side bar while a custom component is being edited.

### 🐛 Fixed

- Clicking a switch or button while the simulation was still starting up crashed
  the simulation.
- Opening another project while a simulation was running crashed the simulation.
- Clicking inside a floating paste but between its components cancelled the paste
  instead of grabbing it.
- Tooltips and popovers near the edge of the screen pointed their arrow past what
  they were anchored to.

## [2.0.0] - 2026-08-04

Logigator has been **completely rebuilt** — an upgraded renderer, a far more
efficient rendering pipeline, a modern interface, and a wave of new
features. Everything you relied on is still here, now faster, sturdier, and
easier to use, with some big new capabilities on top.

### ✨ Added

- **📱 Full phone and tablet support.** The editor is now fully responsive and
  touch-friendly, with multi-touch pan and zoom — build circuits anywhere, not
  just at a desk.
- **⛔ Negated inputs and outputs.** Invert a signal right at a component's port
  — no separate NOT gate to place and wire — for cleaner, more compact circuits.
- **💾 Local saves without an account.** Keep projects and custom components on
  your own device and pick them up again any time. When you're ready, upload
  them to the cloud with one click and Logigator brings along every custom
  component they depend on.
- **♾️ An infinite canvas in every direction.** Build outward from the origin
  wherever you like — left, right, up, down. The previous editor only had
  positive coordinates, so the origin was a hard wall nothing could be placed
  past; now the canvas simply grows with your circuit.
- **🧩 Self-contained projects.** Every project now carries its own copy of the
  custom components it uses, so it always opens, renders, and simulates — even
  offline or with the original component gone. A missing component can be
  restored to your library in one step.
- **🗺️ Minimap.** A live overview of your whole circuit lets you find your way
  around large designs at a glance.
- **Rotation for whole selections** — components and wires together — in 90°
  steps, clockwise or counter-clockwise; a colliding placement stays floating
  until you drop it somewhere valid.
- **Arrow-key moves** for selections, one grid unit per press.
- **Clear collision feedback** — components and wires turn red while a placement,
  drag, or rotation would overlap something, so invalid positions are obvious at
  a glance.
- **A new file format, with compressed `.lgix` files.** Files from earlier
  versions still open and are upgraded as they load.
- **Project and component management in the editor** — rename and delete your
  saved projects and custom components straight from the open dialog and
  library, instead of heading to the account center on the website.
- **Fork attribution** — a copied circuit remembers where it came from, even
  after a download and re-upload, so the original creator stays credited.
- A **hands-on tutorial** that has you place and wire real components. It moves
  on as soon as you finish a step, runs on its own board so your work stays
  untouched, and works on desktop and touch.
- **Just-in-time hints** that fire the first time you reach a relevant situation
  (wiring, simulating, pasting, and more), each linking into the documentation.
- **In-editor bug reporting** that attaches the details needed to track a
  problem down, so you only have to describe what happened.
- This **What's New** page, reachable any time from **Help → What's New**, with a
  short summary that opens automatically the first time you load a new release.

### 🔄 Changed

- **⚡ A rebuilt foundation.** The rendering pipeline, simulation engine, and
  collision system were all rebuilt from the ground up: GPU-accelerated
  graphics keep large circuits smooth, a new simulation core drives the logic,
  and a more robust collision system makes editing far more stable and less
  bug-prone.
- Refreshed, consistent interface across menus, dialogs, panels, and toasts, with
  a redesigned side-bar workbench.
- **Instant switching between light and dark themes** — no page reload, where
  the previous editor applied the change only after reloading.
- **A grid that marks where things connect** — grid dots now sit exactly on the
  points that wires, port tips, and junctions terminate on, so wires run through
  the dots instead of between them.
- A **simpler, unified tool set**: one wire tool draws wires and, with a tap,
  joins, splits or negates connections; exact selection is part of the select
  tool; and panning has a tool of its own.
- **Component updates on your terms.** When a newer version of a custom
  component is available, the editor flags it and lets you update placed
  instances when you choose, instead of every copy changing the moment the
  component is edited.
- **Restructured in-app documentation**, in sections that link to each other,
  shown as a window on desktop and full screen on phones.

[Unreleased]: https://github.com/logigator/logigator/compare/v2.4.1...HEAD
[2.4.1]: https://github.com/logigator/logigator/compare/v2.4.0...v2.4.1
[2.4.0]: https://github.com/logigator/logigator/compare/v2.3.1...v2.4.0
[2.3.1]: https://github.com/logigator/logigator/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/logigator/logigator/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/logigator/logigator/compare/v2.1.3...v2.2.0
[2.1.3]: https://github.com/logigator/logigator/compare/v2.1.2...v2.1.3
[2.1.2]: https://github.com/logigator/logigator/compare/v2.1.1...v2.1.2
[2.1.1]: https://github.com/logigator/logigator/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/logigator/logigator/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/logigator/logigator/releases/tag/v2.0.0
