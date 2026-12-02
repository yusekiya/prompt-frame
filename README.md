# prompt-frame

A Claude Code mod that draws a colored frame around your own past prompts in the transcript, so they stand apart from Claude's replies at a glance.

Only prompts you sent (typed at the prompt, or through Remote Control) are framed. Background task notifications and messages from other agents or sessions keep their usual look.

## Install

At the prompt of a terminal session:

```
/plugin install prompt-frame --marketplace yusekiya/prompt-frame
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```
claude plugin install prompt-frame --marketplace yusekiya/prompt-frame
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `yusekiya/prompt-frame`, then Add plugin.

## Usage

The frame is on by default: `single` style, `professionalBlue` color.

| Command | |
| --- | --- |
| `/prompt-frame` | Show the current style and color |
| `/prompt-frame single` | Square thin lines (default) |
| `/prompt-frame round` | Rounded thin lines |
| `/prompt-frame bold` | Square heavy lines |
| `/prompt-frame dashed` | Dashed lines |
| `/prompt-frame quote` | A bar on the left side only |
| `/prompt-frame off` | No frame |
| `/prompt-frame color <value>` | Frame color: a theme key (`professionalBlue`, `suggestion`, `permission`, `success`, `warning`, `error`, `planMode`, `ide`, `bashBorder`, `claude`, `subtle`, `inactive`), `#rrggbb`, `rgb(r,g,b)`, `ansi256(n)` or `ansi:<name>` |

A theme key follows the current theme; a raw color stays the same in every theme. Both settings are also rows in `/config`, and choices made with the command are saved there, so they carry over to later sessions.

## Limitations

- The frame does not take the prompt row's background color; the area between the frame and the row keeps the terminal's own background.
- Rows of slash commands you typed may not be framed.

## Requirements

Claude Code with mods support (tested on v2.1.332, terminal).

## License

[MIT](LICENSE)
