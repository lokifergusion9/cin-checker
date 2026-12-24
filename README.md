# CIN and LLPIN checker

Paste a list of Indian company numbers (CIN) or LLP numbers (LLPIN), one per line, and see what each one means: valid or not and why, company or LLP, listed or unlisted, state, year and company type.

> Work in progress: the page is live. Next: a first-time visitor tries it, then the README and video.

**Live page:** https://lokifergusion9.github.io/cin-checker/

_Screenshots to add: laptop and phone_

## What it cannot tell you

"Valid format" means the number follows the rules. It does not prove that the company exists or is active. An LLPIN does not contain a state or year, so the page says so instead of guessing.

There is no official published list of CIN codes that we could find. Our sources, and the claims we could not confirm, are in [docs/RESEARCH.md](docs/RESEARCH.md).

## Run and test

- **Run:** download the repository and open `index.html` in a browser. Nothing to install.
- **Test:** open `tests.html`. Each test shows pass or fail.

## How AI was used

Built with Claude Code. A separate Claude Code session helped plan the approach and prompts, reviewed the code (it found mistake M2) and wrote the page (task T3).

- Chats: [ai-chats/](ai-chats/). _Copy of the planning session to add_
- Decisions: [docs/DECISIONS.md](docs/DECISIONS.md)
- What the AI got wrong: [docs/AI_MISTAKES.md](docs/AI_MISTAKES.md)

**About the saved chats:** a script copies each Claude Code session into the repository. Private details (email addresses, passwords, keys, account IDs, the computer's user name and a short list of private words) are replaced with labels such as `[email removed]`. The script finds them by pattern, so it sometimes labels harmless text too. Context that Claude Code adds by itself, such as system instructions, is left out. Nothing else is changed. The assignment PDF is not published, so the link to it in the saved chat does not open.

The planning session is added by hand. Personal content in it that has nothing to do with this project is labelled as removed.

## Planning documents

[Spec](docs/SPEC.md) · [Research](docs/RESEARCH.md) · [Design](docs/HLD.md) · [Tasks](docs/TASKS.md)
