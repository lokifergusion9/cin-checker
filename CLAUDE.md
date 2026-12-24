# Working rules

CIN and LLPIN checker. Plain HTML, CSS and JavaScript. No framework, build step or packages. Hosted on GitHub Pages.

Read first: `docs/SPEC.md` (what), `docs/HLD.md` (how), `docs/TASKS.md` (next). Codes come from `docs/RESEARCH.md`.

1. **One task at a time**, in TASKS.md order. Stop for review after each.
2. **Simple, readable code.** Clear names, short functions. Lokesh must be able to explain every line.
3. **Never guess a field.** If the number does not say it, the page says so. Do not add a code that is not in RESEARCH.md.
4. **Rules stay in `validator.js`**, away from the page. Every rule has a test. Run the tests before saying a task is done.
5. **Show pasted text with `textContent`**, never `innerHTML`.
6. **Ask before adding anything outside SPEC.md.**
7. **After each task:** run its done-check, update TASKS.md, then commit. No `Co-Authored-By` line. Push only when asked.
8. **DECISIONS.md and AI_MISTAKES.md:** add an entry only when it really happened. Never invent one.
9. **Private details** never go in the repo. Saved chats are written by `scripts/save_chats.py`; do not edit them by hand.
