# Settings

## Theme and language {#theme-and-language}

Theme and language are in the account menu, opened from the account button at the right end of the title bar. In the touch layout it is the avatar at the top left.

![The account menu with theme and language.](./images/account-menu.webp)

Theme switches between Light and Dark. Dark is the default. Language offers English, Deutsch, Français and Español. Both apply immediately, and both are shared with the Logigator website: changing the language in the editor changes it on the site too, and the other way round.

## Editor settings {#editor-settings}

Editor Settings in the Edit menu opens the settings of the editor itself. In the touch layout the entry is in the project menu, which opens when you tap the project name. A change applies immediately.

![The Editor Settings dialog.](./images/editor-settings.webp)

| Setting                    | Default | What it does                                                                                                                                                                       |
| -------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Show Grid                  | on      | Draws the dot grid. Components snap to the grid either way.                                                                                                                        |
| Auto-start simulation      | on      | Starts the circuit running as soon as you enter [simulation](docs:simulation). Off, it waits paused at tick 0.                                                                     |
| Highlight conflicts        | on      | During [simulation](docs:simulation#conflicting-signals), draws a wire in orange when the outputs driving it disagree, or when an SR flip-flop was clocked with S and R both at 1. |
| Drag selection in Pan mode | on      | A drag with the Pan tool that starts inside the selection moves the selection. Off, every drag pans.                                                                               |
| FPS Counter                | off     | Shows frames per second in the corner of the board.                                                                                                                                |
| Show onboarding tips       | on      | Shows a tip the first time you meet something new in the editor. See [Getting started](docs:getting-started#tutorial-and-tips).                                                    |

These six settings, your keyboard shortcuts and the minimap's state are stored in this browser only. A different browser or device starts with the defaults, and clearing the site data resets them.

## See also {#see-also}

- [Getting started](docs:getting-started): the tutorial and tips
- [Simulation](docs:simulation): where Auto-start simulation and Highlight conflicts apply
- [Cloud and sharing](docs:cloud): signing in and your account
