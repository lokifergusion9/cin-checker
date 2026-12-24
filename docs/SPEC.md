# SPEC: CIN / LLPIN checker

Source: `docs/assignment.pdf` (kept out of git). Deadline: **Saturday 26 December 2026, 11:59 pm IST**. Budget: about 3 hours.
Users: CAs, lawyers and business owners. Rows marked "ours" are not in the brief.

## Must have

### What the page does

| No. | Requirement | How we verify |
| --- | --- | --- |
| R1 | Paste a list of CINs and LLPINs, one per line, and get a result for each | Paste 5 mixed lines, see 5 results in the same order |
| R2 | Say if each one is valid and, if not, **exactly** what is wrong | Every row of the tricky table passes in the tests |
| R3 | Say company or LLP | The brief's two examples |
| R4 | Say listed or unlisted | L and U examples; an LLP says listing does not apply |
| R5 | Show the state | Test every code in RESEARCH.md |
| R6 | Show the year of incorporation | 1863, this year and next year |
| R7 | Show the company type in words | Test all 12 codes in RESEARCH.md |
| R8 | Never guess: say when a number cannot tell us something (ours) | An LLPIN says state and year are not in the number |

### Design (counts as much as the code)

| No. | Requirement | How we verify |
| --- | --- | --- |
| R9 | Clear and pleasant the first time, with no instructions | Someone who has not seen it gets a result without help |
| R10 | Good layout, typography, spacing and colour; ready for filesure.in | Review next to filesure.in |
| R11 | Works on a phone as well as a laptop | 375px and 1280px: no sideways page scroll |
| R12 | Good empty, wrong and very long input states | Nothing pasted; all wrong; 1,000 lines; one 5,000-character line |

### What to send

| No. | Requirement | How we verify |
| --- | --- | --- |
| R13 | Live page that opens for anyone without signing in | Open in a private window and on a phone |
| R14 | **Public** GitHub repository with all code pushed (private today) | Open while signed out; compare with the local commit |
| R15 | **Every** AI chat, **unedited**, in the repo with a link to the folder | Compare `ai-chats/` with the list of sessions, including the separate planning session; see decision 1 |
| R16 | Video, 10 minutes or less, with screen, face and voice | Watch it once; check the length |
| R17 | Video shows the page working, one design decision, a code walk-through, and one AI mistake and how it was caught | Tick off all four while watching |
| R18 | Everything sent from the "Send your work" tab before the deadline | Confirmation on the site |

Without the AI chats and the video, the project is not reviewed.

### What they judge

| No. | Judging point | How we verify |
| --- | --- | --- |
| R19 | Does it work? They will paste tricky numbers | R2 tests, then the same list on the live page |
| R20 | Is it well designed? | R9 to R12 |
| R21 | How do you prompt? Clear asks, context, steering the AI when it is wrong | Real entries in DECISIONS.md and AI_MISTAKES.md |
| R22 | Do you understand it? Explain it simply, and change it live in the next round | Explain each file aloud; make one small change unaided |

## Nice to have (ours, in this order)

| No. | Idea | How we would verify |
| --- | --- | --- |
| N1 | CIN split into labelled parts, wrong part highlighted | Wrong state: only that part is marked |
| N2 | "Try an example" button | One click fills the box |
| N3 | Summary counts | Counts match the rows |
| N4 | "Invalid only" filter | Shows only invalid rows |
| N5 | CSV export: skipped (D7) | Opens correctly in Excel |
| N6 | Note that nothing leaves the browser | Network tab shows no request after loading |

Not planned: checking that a company exists. That needs MCA data.

## Result words

- **Valid format**: the number follows the rules. It does **not** prove the company exists.
- **Valid, see note**: follows the rules, but something is worth checking.
- **Invalid**: breaks a rule. We list every problem found, not only the first.

## Tricky inputs

"Brief" is `L17110MH1973PLC019786`. Other numbers are variations made for testing.

| No. | Input | Expected result |
| --- | --- | --- |
| 1 | Brief | Valid: company, listed, Maharashtra, 1973, public |
| 2 | `AAA-1234` | Valid: LLP; listing not applicable; state and year not in the number |
| 3 | `l17110mh1973plc019786` | Valid; read as capitals |
| 4 | Brief with spaces around or inside it | Valid; spaces ignored |
| 5 | `AAA1234` or `aaa 1234` | Valid, note: normally written AAA-1234 |
| 6 | Brief without its last digit | Invalid: 20 characters, a CIN has 21 |
| 7 | Brief with an extra digit | Invalid: 22 characters, a CIN has 21 |
| 8 | `X17110MH1973PLC019786` | Invalid: first letter must be L or U |
| 9 | `L1711OMH1973PLC019786` (letter O) | Invalid: industry code has the letter O; did you mean zero? Not corrected for them |
| 10 | `L17110XX1973PLC019786` | Invalid: XX is not a state code we know |
| 11 | `L17110MH2027PLC019786` | Invalid: 2027 is in the future (uses today's date) |
| 12 | `L17110MH1973ABC019786` | Invalid: ABC is not a company type we know |
| 13 | `L17110MH1973PLC01978A` | Invalid: registration number must be 6 digits |
| 14 | `X17110XX2027ABC019786` | Invalid, with all four problems listed |
| 15 | `L99999MH1863PLC000002` | Valid: a real company from 1863 |
| 16 | `U72900TG2015PTC043210`, then with `TS` | Both valid: Telangana |
| 17 | `U72900PN2015PTC043210` | Valid: Maharashtra (Pune ROC) |
| 18 | `L17110MH1973PTC019786` | Valid with a note: a listed private company is unusual |
| 19 | `AA-1234`, `AAAA-1234`, `AAA-123` | Invalid LLPIN: needs 3 letters and 4 digits |
| 20 | `AAA–1234` (long dash from Word) | Valid; dash read as a hyphen |
| 21 | Invisible characters copied from a PDF or web page | Valid; ignored |
| 22 | `CIN: L17110MH1973PLC019786` | Valid; label ignored |
| 23 | Two numbers on one line | Invalid: more than one number; put each on its own line |
| 24 | The same number twice | Both shown; the second is marked as a repeat |
| 25 | Blank lines between numbers | Ignored |
| 26 | `F01234` | Invalid: looks like a foreign company number (FCRN), not a CIN |
| 27 | `hello`, `12345`, an emoji, `<b>x</b>` | Invalid: not a CIN or LLPIN; shown as plain text |
| 28 | A 5,000-character line | Invalid; text shortened on screen, layout intact |
| 29 | 1,000 lines | All checked; page stays usable |
| 30 | Nothing, or only spaces | Friendly empty state, not an error |
| 31 | Pasted from Excel: commas, semicolons, tabs or quotes around a number | Valid; ignored |
| 32 | `CIN L17110MH1973PLC019786` | Valid; label ignored without a colon |
| 33 | `CIN No: L17110MH1973PLC019786` | Valid; label ignored |
| 34 | `L17110MH1973PLC019786.` | Valid; full stop ignored |
| 35 | `1. L17110MH1973PLC019786` | Valid; list number ignored |
| 36 | `LLPIN AAA-1234` | Valid; label ignored |
| 37 | `L17110-MH-1973-PLC-019786` | Valid; hyphens ignored like spaces |
| 38 | Three numbers on one line | Invalid: more than one number, not "two" |
| 39 | Brackets around a number: `(…)`, `[…]`, `{…}`, `CIN (…)` | Valid; ignored |
| 40 | A bullet before a number: `•`, `*`, `-` | Valid; ignored |
| 41 | A company name before or after one number | Invalid: says there is other text, and shows it |
| 42 | A company name next to a mistyped number | Invalid: shows the other text, and says what is wrong with the number |
| 43 | Dots or slashes: `L17110.MH.1973.PLC.019786`, `AAA/1234` | Invalid: names the dot or slash. Not removed for them |
| 44 | A look-alike letter, such as a Cyrillic M | Invalid: says which character, by position. Not corrected for them |

## Decisions on 24 December 2026

1. **Unedited chats.** Labels stay for private details only, and the README explains this. Lokesh will ask FileSure by email.
2. **Unknown state or type codes** are Invalid, worded "not a code we know".
3. **Other chats.** A separate Claude Code session was used for planning and prompts. Lokesh adds a copy at T13, with unrelated personal content labelled as removed (R15).

**Still open:** the PDF stops at "Do you understand what you built?". Is there anything below it on the page?
