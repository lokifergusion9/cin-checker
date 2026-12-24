# Decisions

Real decisions only, newest first. Copy the template for each one.

"The second Claude chat" is a separate chat that Lokesh used for planning and review. It drafted most of the prompts. Lokesh approved them and passed them on to Claude Code.

<!--
## D1: short title (date)
- Question:
- Options:
- Chosen, and by whom:
- Why:
-->

## D7: privacy note yes, CSV export no (24 December 2026)
- **Question:** which of the two "if time" extras should we build?
- **Who suggested what:** Claude suggested skipping the CSV export and adding only the privacy note.
- **Chosen by Lokesh:** the same, as long as the note is true. Claude checked: the code has nothing that sends or stores text, and Chrome made no requests after loading while all 37 inputs were checked.

## D6: the full number on every card (24 December 2026)
- **Question:** company cards split into parts did not show the whole number, so you could not tell which number a card was for, or copy it.
- **Who suggested what:** the second Claude chat spotted the problem and suggested showing the number on every card. Lokesh approved it and passed it on.
- **Chosen:** the full number on every card. It comes first, as in D5.
- **Cost:** a valid company card at 375px is about 181px tall, up from 152px (D3).

## D5: number first on cards without parts (24 December 2026)
- **Question:** on LLP and wrong-length cards, the message came before the number it was about.
- **Who suggested what:** the second Claude chat suggested it. Lokesh approved it and passed it on.
- **Chosen:** show the number first, then the message. Claude Code did the same for lines that are not recognised, so all cards without parts match.

## D4: take the style from FileSure's careers page (24 December 2026)
- **Question:** the page looked plain. What should it look like?
- **Who suggested what:** the second Claude chat spotted that the page looked plain. Lokesh asked for FileSure's style. His filesure.in screenshot did not reach Claude, so Claude used the FileSure careers page shown in the brief.
- **Chosen:** white header, light grey page, rounded white cards and purple buttons. No logo and no outside fonts. Claude suggested a darker purple (`#7e4794`) so white text is easy to read.

## D3: move to the results, and make cards shorter (24 December 2026)
- **Question:** most results were below the screen, and phone cards were very tall.
- **Who suggested what:** the second Claude chat, which reviewed screenshots, spotted both problems. Claude suggested a shorter paste box, moving to the results after a check, and putting meanings under the parts instead of in a separate list. Lokesh approved, as long as listing, state, year and type stay easy to read at 375px.
- **Result:** a valid company card at 375px went from about 234px to 152px. Claude's first version was still 227px, so it was tightened.

## D2: the badge for a number with a note (24 December 2026)
- **Question:** what should the badge say when a number is valid but has a note?
- **Who spotted the problem:** the second Claude chat, which said the three results were not clear at a glance.
- **Options:** "Valid format, with a note" (before), "Check this" (Claude's suggestion), "Valid, see note" (the second Claude chat's).
- **Chosen:** "Valid, see note". Lokesh approved it and passed it on.
- **Why:** a number with a note is still valid, and "Check this" hides that. Every badge has an icon and a word, so it does not depend on colour.

## D1: split the CIN and mark only the wrong part (24 December 2026)
- **Question:** how do we show exactly what is wrong?
- **Who suggested what:** the second Claude chat spotted that the live page still showed the CIN as one long string. Splitting it into labelled parts with the wrong one highlighted was also its idea. It was in the first planning message, which Lokesh approved and passed on. Claude Code suggested quiet colours for correct parts, the word "Wrong" on the wrong one, and not splitting a CIN of the wrong length.
- **Why:** the error stands out at once. With the wrong length we cannot tell which character is missing, so marking a part would be a guess.
