# What the AI got wrong

Real mistakes only, newest first. Copy the template for each one.

<!--
## M1: short title (date)
- What the AI did:
- How it was caught, and by whom:
- What was wrong:
- The fix:
- Where to see it (chat file or commit):
-->

## M5: a correct number with text around it got an unhelpful message (24 December 2026)
- **What the AI did:** Claude's rules handled commas, quotes and labels around a number, but not brackets, bullets or a company name. All of these said only "This is not a CIN or LLPIN." Three numbers on a line said "There are two numbers here."
- **How it was caught, and by whom:** on the live page, not by Claude Code. Claude Code already knew about two of them: in T5 it listed the company name and the three numbers in TASKS.md under "Worth fixing later", then did not fix them or raise them again. It had not noticed brackets or bullets.
- **What was wrong:** the brief asks the page to say exactly what is wrong, and these messages did not. It is the same kind of gap as M2: Claude tested the untidy text it had thought of.
- **The fix:** brackets and bullets are ignored. Other text next to one number is shown in the message. The message for several numbers now says "more than one number". These are tricky inputs 23 and 38 to 41. A second fix lists what is wrong with a mistyped number next to other text, and names a dot, slash or look-alike letter (inputs 42 to 44).
- **Where to see it:** `trimSeparators` and `findNumbers` in `validator.js`; the rules before the fix are in commit `2336408`.

## M4: company cards lost their full number (24 December 2026)
- **What the AI did:** in T5, Claude split each CIN into six parts and stopped showing the whole number on those cards. Before T5, every card had it.
- **How it was caught, and by whom:** not by Claude, although it looked at screenshots of these cards in T5, T6 and T8. The second Claude chat spotted the problem, and I passed it on before T8 was pushed.
- **What was wrong:** you could not tell at a glance which number a card was for, or copy it.
- **The fix:** every card now starts with its number (decision D6). Claude then checked 1,051 cards at each screen width.
- **Where to see it:** `card` in `app.js`; it went missing in commit `731c2d1` and came back in `0231cf9`.

## M3: a saved chat stopped the site from updating (24 December 2026)
- **What the AI did:** Claude pushed T6 together with the saved chat, which contained its own test script. It did not consider that GitHub Pages also processes the chat files.
- **How it was caught, and by whom:** by Claude, right after the push. It compared the live files with the local ones, saw that two were still old, and read the build log.
- **What was wrong:** GitHub Pages runs Markdown files through a tool called Jekyll, which read `{{` in the chat as template code and stopped. The old page stayed up, without the T6 changes.
- **The fix:** an empty `.nojekyll` file turns Jekyll off. The site is plain HTML and does not need it.
- **Where to see it:** the failed push is commit `6a99795`; the fix is `79d6bde`.

## M2: correct numbers were rejected because of the text around them (24 December 2026)
- **What the AI did:** Claude finished T1 and reported that all its test inputs matched the spec. The only label it had tried was `CIN:` or `LLPIN:` with a colon.
- **How it was caught, and by whom:** not by me alone. A second Claude chat, which I use to plan and review this project, ran `validator.js` on extra inputs and found these five. I passed them to Claude in VS Code as lines to run before T2: `CIN L17110MH1973PLC019786`, `CIN No: L17110MH1973PLC019786`, `L17110MH1973PLC019786.`, `1. L17110MH1973PLC019786` and `LLPIN AAA-1234`.
- **What was wrong:** all five came back Invalid, though each contains one correct number. The first one said "This has 24 characters", because the label was counted as part of the CIN.
- **The fix:** the cleaning step now also ignores labels without a colon, "No", list numbers and full stops. The five lines are tricky inputs 32 to 36.
- **Where to see it:** `removeLabel` in `validator.js`; the code before the fix is in commit `e659853`.

## M1: my Gmail address was copied into the saved chat (24 December 2026)
- **What the AI did:** to learn the transcript format, Claude printed raw records from this session. They contained my Gmail address and Claude account IDs. The new script then copied that output, word for word, into `ai-chats/`.
- **How it was caught, and by whom:** the script's own warning flagged an email address on its first run. Claude told me it was mine and that nothing was committed yet. I told it to fix this before the repo goes public.
- **What was wrong:** private details were in a file meant for a public repo.
- **The fix:** the script now replaces private details with labels. Claude then searched the files to be committed for 9 private values and found none.
- **Where to see it:** `ai-chats/001-2026-12-24-save-chats-py-transcript-exporter.md` and commit `7bc0c01`.
