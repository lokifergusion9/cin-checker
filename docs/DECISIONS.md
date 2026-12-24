# Decisions

Real decisions only, newest first. Copy the template for each one.

<!--
## D1: short title (date)
- Question:
- Options:
- Chosen, and by whom:
- Why:
-->

## D4: take the style from FileSure's careers page (24 December 2026)
- **Question:** the page looked plain. What should it look like?
- **Who suggested what:** Lokesh asked for FileSure's style. His filesure.in screenshot did not reach Claude, so Claude used the FileSure careers page shown in the brief.
- **Chosen:** white header, light grey page, rounded white cards and purple buttons. No logo and no outside fonts. Claude suggested a darker purple (`#7e4794`) so white text is easy to read.

## D3: move to the results, and make cards shorter (24 December 2026)
- **Question:** most results were below the screen, and phone cards were very tall.
- **Who suggested what:** Lokesh and a second Claude chat, which reviewed screenshots, found both problems. Claude suggested a shorter paste box, moving to the results after a check, and putting meanings under the parts instead of in a separate list. Lokesh approved, as long as listing, state, year and type stay easy to read at 375px.
- **Result:** a valid company card at 375px went from about 234px to 152px. Claude's first version was still 227px, so it was tightened.

## D2: the badge for a number with a note (24 December 2026)
- **Question:** what should the badge say when a number is valid but has a note?
- **Options:** "Valid format, with a note" (before), "Check this" (Claude's suggestion), "Valid, see note" (Lokesh's).
- **Chosen by Lokesh:** "Valid, see note".
- **Why:** a number with a note is still valid, and "Check this" hides that. Every badge has an icon and a word, so it does not depend on colour.

## D1: split the CIN and mark only the wrong part (24 December 2026)
- **Question:** how do we show exactly what is wrong?
- **Who suggested what:** splitting the CIN into labelled parts with the wrong one highlighted was in Lokesh's first planning message, and he put it first. Claude suggested quiet colours for correct parts, the word "Wrong" on the wrong one, and not splitting a CIN of the wrong length.
- **Why:** the error stands out at once. With the wrong length we cannot tell which character is missing, so marking a part would be a guess.
