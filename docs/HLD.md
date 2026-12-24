# HLD: how the page works

## Files

| File | Job |
| --- | --- |
| `index.html` | The page: heading, paste box, buttons, empty results area |
| `style.css` | All styling, phone first |
| `validator.js` | The rules. Text in, result object out. Never touches the page |
| `app.js` | Reads the box, calls the validator, draws the results |
| `validator.test.js` | The tricky inputs from SPEC.md as tests |
| `tests.html` | Opens in any browser and shows each test as pass or fail (nothing to install) |

**Data flow:** paste → `app.js` splits into lines → `checkLine(text, today)` for each → list of results → drawn on the page. `today` is passed in so tests can fix the date.

## Validation order

1. **Clean:** drop invisible characters, then commas, semicolons, full stops, tabs, quotes, brackets and bullets around the number (people paste from Excel and Word), a list number like `1.`, and a leading label like `CIN`, `CIN No:` or `LLPIN`. Turn long dashes into hyphens. Skip the line if nothing is left.
2. **More than one complete number on the line, or other text next to one?** Stop: Invalid. Show the other text, so the user knows what to remove, and list what is wrong with the number itself. If no number is complete, look for a word that is close to one.
3. **Remove spaces and use capitals**, then **decide the kind:**
   - Close to a CIN or LLPIN, but with a character that cannot be in one (a dot, a slash, a look-alike letter): name that character, then list any other problems.
   - `F` and 5 digits: foreign company number. Stop: Invalid.
   - 3 letters, optional hyphen, 4 digits: valid LLPIN.
   - 5 to 9 characters (hyphen not counted), starting with 2 letters and containing a digit: a mistyped LLPIN.
   - 18 to 24 letters and digits (hyphens ignored), with at least one digit: treat as a CIN.
   - Anything else: not a CIN or LLPIN. Stop: Invalid.
4. **CIN length:** if not 21, stop. We cannot tell which character is missing, so we do not split it or point at a part.
5. **CIN parts:** check all six and collect every problem.
6. **Notes:** listed private company (or OPC), disputed FLC meaning, LLPIN without its hyphen. `app.js` adds the repeat note, since it sees the whole list.

## Result object

```js
{
  input: "L17110XX1973PLC019786",  // as pasted
  number: "L17110XX1973PLC019786", // cleaned
  kind: "company",                 // "company", "llp" or "unknown"
  status: "invalid",               // "valid", "note" or "invalid"
  parts: [{ name: "State", text: "XX", ok: false }],  // six for a CIN, else empty
  facts: { listed: "Listed", state: null, year: "1973", type: "Public limited" },
  problems: ["XX is not a state code we know."],
  notes: []
}
```

A wrong part has the fact `null`, and the page marks that part "Wrong". For an LLPIN, listing and company type are "Not applicable", and state and year are "Not in the number"; the page says this in one line.

## Messages

| Case | Message |
| --- | --- |
| Length | This has 20 characters. A CIN has 21. |
| First letter | Starts with X. A CIN starts with L (listed) or U (unlisted). |
| Industry | The industry code must be 5 digits, but it has the letter O. Did you mean zero? |
| State | XX is not a state code we know. |
| Year | 2027 is in the future. / 1700 is too early for an Indian company. |
| Type | ABC is not a company type we know. |
| Registration | The registration number must be 6 digits. This has "01978A". |
| LLPIN | An LLPIN has 3 letters and 4 digits, like AAA-1234. |
| More than one | There is more than one number here. Put each one on its own line. |
| Other text | There is other text next to the number: "Example Ltd". Put only the number on this line. |
| Wrong character | "/" cannot be in a CIN or LLPIN. Use only letters, digits and hyphens. |
| Look-alike letter | Character 7 looks like "M", but it is a different character. Type M again. |
| Foreign company | This looks like a foreign company number (FCRN), not a CIN. |
| Unknown | This is not a CIN or LLPIN. |

## Design

- **Layout:** one column, 880px at most. Heading, one-line explanation, paste box, "Check numbers" and "Try an example". Results go below, one card per line.
- **Card:** a badge (icon and word: "Valid format", "Valid, see note" or "Invalid"), Company or LLP, and the line number. Then the full number in one piece, so it can be copied. Then any problems or notes, then the CIN in six labelled parts with the meaning under each. The industry code and registration number have no meaning line, because the number does not say more. A CIN of the wrong length is not split.
- **After a check:** the page moves to the results, and so does keyboard focus.
- **When the text changes:** old results are cleared, because they no longer match the box.
- **Example:** one click fills the box with five mixed numbers and checks them. The button is hidden while the box has text, so it never replaces someone's list.
- **Invalid only:** the checkbox appears only when something is invalid, and every check starts with it off, so no result is hidden by surprise.
- **Checking:** runs on the button and straight after a paste, not on every key, so nobody sees errors while typing.
- **Type:** system font; the number in a monospace font so 0 and O look different. Body 16px.
- **Colour:** white and light grey, dark text `#1f2937`, purple `#7e4794` for buttons. It is darker than the purple in the brief (about `#9f63b5`), which is slightly too light behind white text (4.3:1; 4.5:1 is the accessibility minimum). Green, amber and red are for status only, always with a word.
- **Phone, 375px:** the six parts sit in two rows of three, buttons at least 44px tall.
- **Empty:** the results area says what will appear and shows one sample number. Pressing "Check numbers" with an empty box says "Paste at least one number first."
- **Wrong:** say what is wrong, mark the part, keep the parts we could read.
- **Very long:** text over 60 characters is shortened on screen. 1,000 lines must stay usable; we measure this before adding anything clever.

## Ideas, in your order

| Idea | Decision |
| --- | --- |
| Labelled parts, wrong one marked (N1) | **Yes, first.** It answers "exactly what is wrong" at a glance. Correct parts stay in quiet tints and only the wrong part is red, so the error stands out |
| Example button (N2) | **Yes.** Helps a first-time visitor. Mixes valid and invalid numbers |
| Counts (N3) | **Yes.** One line: "12 checked: 9 valid, 1 to review, 2 invalid" |
| Invalid-only filter (N4) | **Yes.** Useful for long lists; a single checkbox |
| CSV export (N5) | **No.** Useful to CAs, but not needed to judge the page (D7) |
| Privacy note (N6) | **Yes.** One line, and true: there is no server and no outside font or script |
