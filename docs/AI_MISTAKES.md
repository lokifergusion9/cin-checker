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
