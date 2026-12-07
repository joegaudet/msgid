# msgid-skills

Installs the msgid skill for coding agents.

```bash
npm i -D msgid-skills && npx msgid-skills
```

It writes this file into `.claude/`:

| File                    | What it is                                                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `skills/msgid/SKILL.md` | How to plug an i18n system into the Workbench libraries, build catalogs, and add strings to a component package. |

Run the command again after an upgrade to get the new text. `--dry-run` lists what it writes.

Guide: **https://ember-workbench.dev/msgid/** · MIT
