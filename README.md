# renkler (Colors)

A Claude Code mod for the terminal: your own prompts sit on a gold band with white text, and inline `code` in replies is drawn in turquoise. Customizable btw. (Don't know if it works on Windows, the only reason this was created is because i couldn't change colors on claude code when i ran it on kitty~fish terminals.)

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install renkler --marketplace yitabhaha/claude-renkler
```

Answer `y` to add the marketplace, then pick a scope (user scope is first; press Enter).

From a shell:

```
claude plugin install renkler --marketplace yitabhaha/claude-renkler
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `yitabhaha/claude-renkler`, then Add plugin.

## Colors

Edit the constants at the top of `hooks/register.tsx`:

- `PROMPT_BACKGROUND`: prompt band color (default `#8B6508`)
- `PROMPT_TEXT`: prompt text color (default `#FFFFFF`)
- `INLINE_CODE`: inline code color (default `#40E0D0`)

## I have no further info yet, if anyone sees any issue, ask claude, it build this...

"i had no idea claude can create something different and also give me the choice to share it with other ppl, smh."
