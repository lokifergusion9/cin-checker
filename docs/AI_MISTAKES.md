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

## M1: my Gmail address was copied into the saved chat (24 December 2026)
- **What the AI did:** to learn the transcript format, Claude printed raw records from this session. They contained my Gmail address and Claude account IDs. The new script then copied that output, word for word, into `ai-chats/`.
- **How it was caught, and by whom:** the script's own warning flagged an email address on its first run. Claude told me it was mine and that nothing was committed yet. I told it to fix this before the repo goes public.
- **What was wrong:** private details were in a file meant for a public repo.
- **The fix:** the script now replaces private details with labels. Claude then searched the files to be committed for 9 private values and found none.
- **Where to see it:** `ai-chats/001-2026-12-24-save-chats-py-transcript-exporter.md` and commit `7bc0c01`.
