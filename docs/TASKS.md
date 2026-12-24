# TASKS

Status: `[ ]` to do, `[x]` done. One at a time, in order. Times include your review. Must-haves total **3 h 15 min**; T8 and T9 are extra.

| Done | Task | Files | Covers | Done when | Time |
| --- | --- | --- | --- | --- | --- |
| [x] | **T1 Rules:** clean the text, recognise CIN and LLPIN, check every part | `validator.js` | R2-R8 | The brief's two examples give the right result | 30 min |
| [x] | **T2 Tests:** tricky inputs 1-23, 26, 27 and 31-37, plus every code | `validator.test.js`, `tests.html` | R2-R8, R19 | All pass, and a rule broken on purpose makes one fail | 20 min |
| [x] | **T3 Page:** paste box, button, result cards, facts, repeats | `index.html`, `app.js`, `style.css` | R1-R8 | 5 mixed lines give 5 correct cards; inputs 24 and 25 work | 25 min |
| [x] | **T4 Go live early:** check for private details, make the repo public, turn on GitHub Pages | repo settings | R13, R14 | Page opens in a private window | 10 min |
| [x] | **T5 Design:** labelled parts with the wrong one marked (N1), type, spacing, colour | `style.css`, `app.js` | R9, R10, R20, N1 | You have compared it with filesure.in and are happy | 30 min |
| [x] | **T6 Hard states and phone:** empty, wrong, very long, 375px | `style.css`, `app.js` | R11, R12, R20 | Inputs 28-30 work; no sideways scroll at 375px and 1280px | 15 min |
| [ ] | **T7 Final test:** all 37 inputs on the live page, and one new person tries it | fixes only | R2, R9, R19 | All 37 match SPEC.md | 15 min |
| [x] | **T8 Extras:** example button, then counts, then invalid-only filter | `index.html`, `app.js`, `style.css` | N2-N4 | Each works at 375px | 20 min |
| [x] | **T9 If time:** privacy note. CSV export skipped (D7) | `index.html` | N6 | No network requests after loading | 15 min |
| [x] | **T10 README and logs:** live link, screenshots, real decisions and AI mistakes | `README.md`, `docs/` | R14, R21 | No placeholders left | 10 min |
| [ ] | **T11 Understand it:** explain each file aloud, make one small change yourself | none | R22 | Done without help | 10 min |
| [ ] | **T12 Video:** page, one design decision, code, one AI mistake | none | R16, R17 | Under 10 minutes, all four shown, link opens signed out | 20 min |
| [ ] | **T13 AI chats:** save this chat, add a copy of the separate planning session, link the folder | `ai-chats/`, `README.md` | R15, R21 | Every session is there, checked for private details, and pushed | 5 min |
| [ ] | **T14 Send:** submit from the "Send your work" tab | none | R18 | Confirmation seen before **Saturday 26 December, 11:59 pm IST** | 5 min |

**If time runs short:** drop T9, then T8. Never drop T12 or T13: without them the project is not reviewed.

## Notes for the next session

Next task: **T11**. The only README gap is the planning session copy (T13). **T7** is still open. Work is on `main`. A push updates the live page.

**T7 so far** (24 December 2026)
- Done: all 37 inputs match SPEC.md on the live page, in Chrome on a Mac at 375px and 1280px. No code changed.
- Done: Lokesh tried it on their own phone, before T8 was added. The results were right and nothing was awkward.
- Not done: one new person tries the page. Nobody was available on 24 December. Tick T7 after someone has.

**T6 results** (Chrome on a Mac, 375px and 1280px)
- 1,000 lines: about 65 ms from click to drawn, and about 205 ms with the processor slowed 4 times to imitate a phone. Clearing them takes about 6 ms, or 22 ms slowed.

**Worth fixing later**
- Three numbers on one line still says "There are two numbers here".
- A number next to other words, such as a company name from the next Excel column, is Invalid. We kept this strict on purpose; Lokesh has not confirmed it.
- `app.js` has its own sentence for LLP facts, while `validator.js` also returns them. They must be changed together.
- `tests.html` covers `validator.js` only. Repeats, blank lines and the page itself were checked in Chrome by hand-written scripts that are not in the repo.

**Not checked yet**
- On a real phone: 1,000 lines, and the T8 extras. So far only in Chrome on a Mac at 375px wide.
- The design next to filesure.in: the screenshot never reached Claude, so the style comes from the careers page in the brief.
- Codes marked UNVERIFIED in RESEARCH.md. Real CINs with FLC, GAP, OD, LH, CG or DC on the MCA site would settle them.

**Waiting for Lokesh**
- What is below "Do you understand what you built?" on the brief page (open in SPEC.md)?
- The email to FileSure about labels in the saved chats.
- The copy of the planning session (T13).

**Before every push that includes `ai-chats/`:** check the files for private details, including other people's. `.private-words` exists only on Lokesh's Mac, so the script must run there.
