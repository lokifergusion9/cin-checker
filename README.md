# CIN and LLPIN checker

Paste a list of Indian company numbers (CIN) or LLP numbers (LLPIN), one per line, and see what each one means: valid or not and why, company or LLP, listed or unlisted, state, year and company type.

**Live page:** https://lokifergusion9.github.io/cin-checker/

| Laptop | Phone |
| --- | --- |
| <img src="docs/screenshots/laptop.png" width="560" alt="The page on a laptop: five example numbers in the box, the counts, and a card for each number. The unknown state code XX is marked Wrong."> | <img src="docs/screenshots/phone.png" width="240" alt="The results on a phone: each company number is split into six labelled parts, in two rows of three."> |

Both show the "Try an example" numbers.

## What it cannot tell you

"Valid format" means the number follows the rules. It does not prove that the company exists or is active. An LLPIN does not contain a state or year, so the page says so instead of guessing.

There is no official published list of CIN codes that we could find. Our sources, and the claims we could not confirm, are in [docs/RESEARCH.md](docs/RESEARCH.md).

## Run and test

- **Run:** download the repository and open `index.html` in a browser. Nothing to install.
- **Test:** open `tests.html`. Each test shows pass or fail.

## How AI was used

Built with Claude Code. A separate Claude Code session, called "the second Claude chat" below, helped plan the approach, reviewed the code (it found mistakes M2 and M4) and wrote the page (task T3). It also drafted most of the prompts. Lokesh approved them and passed them on.

- Chats: [ai-chats/](ai-chats/). _Copy of the planning session to add_

**Three decisions** (all seven, and who suggested what: [docs/DECISIONS.md](docs/DECISIONS.md))
- **Mark only the wrong part.** This was the second Claude chat's idea. A CIN is split into six labelled parts, and only the wrong one is red. If the length is wrong, it is not split, because we cannot tell which character is missing.
- **"Valid, see note" instead of "Check this".** Claude Code suggested "Check this". The second Claude chat suggested the other wording, because the number is still valid, and Lokesh approved it.
- **No CSV export.** It was not needed to judge the page. A one-line privacy note was added instead, after checking that it is true.

**What the AI got wrong** (details and fixes: [docs/AI_MISTAKES.md](docs/AI_MISTAKES.md))
- It copied a private email address into a saved chat. The script's own warning caught it before anything was published.
- It rejected correct numbers with ordinary text around them, such as `CIN No:` or a full stop. A second Claude chat caught it.
- It stopped showing the full number on company cards when it split them into parts. The second Claude chat caught it, and Lokesh passed it on.
- It gave an unhelpful message when a correct number had brackets, a bullet or a company name next to it. This was found on the live page, not by Claude Code.
- It pushed a saved chat that broke the site's deployment. Comparing the live files with the local ones caught it.

**About the saved chats:** a script copies each Claude Code session into the repository. Private details (email addresses, passwords, keys, account IDs, the computer's user name and a short list of private words) are replaced with labels such as `[email removed]`. The script finds them by pattern, so it sometimes labels harmless text too. Context that Claude Code adds by itself, such as system instructions, is left out. Nothing else is changed. The assignment PDF is not published, so the link to it in the saved chat does not open.

The planning session is added by hand. Personal content in it that has nothing to do with this project is labelled as removed.

## Planning documents

[Spec](docs/SPEC.md) · [Research](docs/RESEARCH.md) · [Design](docs/HLD.md) · [Tasks](docs/TASKS.md)
