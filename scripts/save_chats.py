#!/usr/bin/env python3
"""Save this project's Claude Code sessions as Markdown in ai-chats/.

    python3 scripts/save_chats.py          save everything
    python3 scripts/save_chats.py --hook   same, run by the Stop hook

One file per session, NNN-YYYY-MM-DD-topic.md. Text is copied verbatim. Left
out: context that Claude Code injects (system prompt, reminders, skill bodies)
and its bookkeeping records. A file keeps its name once it has been created,
and stays even after Claude Code deletes the old transcript.

Private details are replaced with a label such as [email removed]: keys,
passwords, email addresses, Claude account IDs, the computer's user name, and
any line of the uncommitted file .private-words. Nothing else is changed.
Detection goes by pattern and cannot see inside images, so still look before
you publish.

Needs Python 3.9+ on macOS or Linux, and no packages.
"""
import base64
import fcntl
import getpass
import json
import os
import re
import sys
import time
import unicodedata
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "ai-chats"
SESSION_MARK = "<!-- claude-session: %s -->"
FILE_NAME = re.compile(r"(\d{3,})-(\d{4}-\d\d-\d\d)-.+\.md$")

# --- reading transcripts ----------------------------------------------------


def transcript_dir():
    base = Path(os.environ.get("CLAUDE_CONFIG_DIR") or Path.home() / ".claude")
    return base / "projects" / re.sub(r"[^a-zA-Z0-9]", "-", str(ROOT))


def read_records(path):
    """Records in file order, without repeats. The last line may be half written."""
    records, seen = [], set()
    with open(path, encoding="utf-8", errors="replace") as f:
        for line in f:
            try:
                rec = json.loads(line)
            except ValueError:
                continue
            if not isinstance(rec, dict) or (rec.get("uuid") and rec["uuid"] in seen):
                continue
            seen.add(rec.get("uuid"))
            records.append(rec)
    return records


def blocks_of(content):
    if isinstance(content, str):
        return [{"type": "text", "text": content}]
    return content if isinstance(content, list) else []


def is_reminder(block):
    """True only if the whole block is one injected reminder."""
    text = block.get("text")
    if block.get("type") != "text" or not isinstance(text, str):
        return False
    text = text.strip()
    return (text.startswith("<system-reminder>") and text.endswith("</system-reminder>")
            and text.count("<system-reminder>") == 1)


def queued_prompt(rec):
    """A message sent while Claude was working is stored as an attachment."""
    att = rec.get("attachment") or {}
    if rec.get("type") == "attachment" and att.get("type") == "queued_command" and not att.get("isMeta"):
        return att
    return None


def prompt_blocks(rec):
    """Blocks of a prompt, or [] if the record is not one."""
    att = queued_prompt(rec)
    if att:
        return blocks_of(att.get("prompt"))
    if rec.get("type") != "user" or rec.get("isMeta") or rec.get("isCompactSummary"):
        return []
    return [b for b in blocks_of(rec.get("message", {}).get("content"))
            if b.get("type") != "tool_result" and not is_reminder(b)]


def sender(rec):
    att = queued_prompt(rec) or {}
    kind = (att.get("origin") or rec.get("origin") or {}).get("kind")
    if att.get("commandMode") == "task-notification":
        kind = "task-notification"
    if rec.get("isSidechain"):
        return "Prompt to subagent"
    return "Prompt" if kind in (None, "human") else "Automatic message (%s)" % kind


# --- writing Markdown -------------------------------------------------------


def fence(text, lang="text"):
    """A code fence longer than any run of backticks inside the text."""
    longest = max((len(run) for run in re.findall(r"`+", text)), default=0)
    ticks = "`" * max(3, longest + 1)
    return "%s%s\n%s\n%s\n" % (ticks, lang, text, ticks)


def as_json(value):
    return json.dumps(value, ensure_ascii=False, indent=2)


def when(stamp):
    return datetime.fromisoformat(stamp.replace("Z", "+00:00")).astimezone()


class Session:
    def __init__(self, path):
        self.path = path
        self.id = path.stem
        self.records = read_records(path)
        prompts = [r for r in self.records if prompt_blocks(r) and sender(r) == "Prompt"]
        self.prompts = len(prompts)
        stamps = [r["timestamp"] for r in prompts if r.get("timestamp")]
        self.start = when(min(stamps)) if stamps else None

    def topic(self):
        for kind, key in (("custom-title", "customTitle"), ("ai-title", "aiTitle")):
            titles = [r[key] for r in self.records if r.get("type") == kind and r.get(key)]
            if titles:
                return titles[-1]
        for rec in self.records:
            for block in prompt_blocks(rec):
                text = re.sub(r"<[^>]+>", " ", block.get("text") or "")
                if text.strip():
                    return " ".join(text.split()[:8])
        return "untitled"

    def add_missing_reply(self, reply):
        """The Stop hook can run before the last reply is in the transcript."""
        deadline = time.time() + 3
        while reply:
            texts = [b.get("text") or "" for r in self.records if r.get("type") == "assistant"
                     for b in blocks_of(r.get("message", {}).get("content"))]
            if any(reply.strip() in t for t in texts[-20:]):
                return
            if time.time() > deadline:
                self.records.append({"type": "assistant", "message": {"content": reply}})
                return
            time.sleep(0.2)
            self.records = read_records(self.path)

    def markdown(self, stem):
        self.stem, self.media = stem, 0
        title = " ".join(self.topic().split())
        head = [
            SESSION_MARK % self.id,
            "# " + title,
            "",
            "- Session: `%s`" % self.id,
            "- Started: %s" % self.start.strftime("%Y-%m-%d %H:%M %z"),
            "- Prompts: %d" % self.prompts,
            "",
        ]
        parts = ["\n".join(head)]
        parts += self.render(self.records)
        agents = [(p, read_records(p)) for p in (self.path.parent / self.id).glob("subagents/**/agent-*.jsonl")]
        agents.sort(key=lambda a: (next((r["timestamp"] for r in a[1] if r.get("timestamp")), ""), a[0].name))
        for path, records in agents:
            parts.append("---\n\n# Subagent `%s`\n" % path.stem)
            parts += self.render(records)
        return "\n".join(parts)

    def render(self, records):
        parts, tools = [], {}

        def heading(text, rec):
            stamp = rec.get("timestamp")
            parts.append("## %s%s\n" % (text, when(stamp).strftime(" · %Y-%m-%d %H:%M:%S") if stamp else ""))

        for rec in records:
            kind = rec.get("type")
            message = rec.get("message") or {}
            blocks = prompt_blocks(rec)
            if blocks:
                heading(sender(rec), rec)
                parts += [self.block(b, fenced=True) for b in blocks]
            if kind == "user" and rec.get("isCompactSummary"):
                heading("Summary of the earlier conversation (written by Claude)", rec)
                parts += [self.block(b, fenced=True) for b in blocks_of(message.get("content"))]
            elif kind == "user":
                for b in blocks_of(message.get("content")):
                    if b.get("type") == "tool_result":
                        name = tools.get(b.get("tool_use_id"), "unknown tool")
                        heading("Result: %s%s" % (name, " (error)" if b.get("is_error") else ""), rec)
                        parts += [self.block(x, fenced=True) for x in blocks_of(b.get("content"))] or ["(empty)\n"]
                        parts += self.full_output(rec)
            elif kind == "assistant":
                for b in blocks_of(message.get("content")):
                    if b.get("type") == "tool_use":
                        tools[b.get("id")] = b.get("name")
                        heading("Tool call: %s" % b.get("name"), rec)
                        parts += self.tool_input(b.get("input"))
                    elif b.get("type") == "thinking":
                        if b.get("thinking"):
                            heading("Thinking", rec)
                            parts.append(fence(b["thinking"]))
                    elif b.get("type") != "redacted_thinking":
                        heading("Reply", rec)
                        parts.append(self.block(b, fenced=False))
            elif kind == "system" and rec.get("subtype") == "local_command":
                heading("Local command", rec)
                parts.append(fence(str(rec.get("content"))))
        return parts

    def tool_input(self, value):
        if not isinstance(value, dict):
            return [fence(as_json(value), "json")]
        out = []
        for key, item in value.items():
            text = fence(item) if isinstance(item, str) else fence(as_json(item), "json")
            out.append("**%s**\n\n%s" % (key, text))
        return out or ["(no input)\n"]

    def block(self, block, fenced):
        if block.get("type") == "text":
            text = block.get("text") or ""
            return fence(text) if fenced else text + "\n"
        source = block.get("source") or {}
        if source.get("type") == "base64" and source.get("data"):
            return self.save_media(source)
        return fence(as_json(block), "json")

    def save_media(self, source):
        """Images and PDFs cannot go into Markdown, so they are saved next to it."""
        self.media += 1
        kind = source.get("media_type") or "application/octet-stream"
        ext = re.sub(r"[^a-z0-9]", "", kind.split("/")[-1].split("+")[0].lower()) or "bin"
        rel = "files/%s-%d.%s" % (self.stem, self.media, ext)
        write_if_changed(OUT / rel, base64.b64decode(source["data"]))
        return "[%s](%s)\n" % (kind, rel)

    def full_output(self, rec):
        """Long results are cut in the transcript and kept whole in a side file."""
        result = rec.get("toolUseResult")
        saved = result.get("persistedOutputPath") if isinstance(result, dict) else None
        if not saved:
            return []
        path = Path(saved).resolve()
        if (self.path.parent / self.id).resolve() not in path.parents or not path.is_file():
            return ["Full output not found: `%s`\n" % saved]
        with open(path, encoding="utf-8", errors="replace", newline="") as f:
            return ["**Full output**\n\n" + fence(f.read())]


def write_if_changed(path, data):
    if path.exists() and path.read_bytes() == data:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(".%s.tmp" % path.name)
    temp.write_bytes(data)
    os.replace(temp, path)
    return True


# --- looking for secrets ----------------------------------------------------

SECRETS = [
    ("private key", re.compile(
        r"-----BEGIN [A-Z ]*PRIVATE KEY-----(?:[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----)?")),
    ("key", re.compile(
        r"\b(?:sk-[A-Za-z0-9_-]{20,}|[sr]k_(?:live|test)_[A-Za-z0-9]{16,}|(?:AKIA|ASIA)[A-Z0-9]{16}"
        r"|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|glpat-[A-Za-z0-9_-]{20,}"
        r"|AIza[A-Za-z0-9_-]{35}|xox[a-z]-[A-Za-z0-9-]{10,}|npm_[A-Za-z0-9]{36}|npg_[A-Za-z0-9]{10,}"
        r"|eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})")),
    ("key", re.compile(
        r"(?i)(?:api[_-]?key|secret(?:[_-]?key)?|access[_-]?key|auth[_-]?token|access[_-]?token|bearer)"
        r"[\"']?(?:\s*[:=]\s*|\s+)[\"']?((?=[A-Za-z_./+-]*\d)[A-Za-z0-9_./+=-]{16,})")),
    ("password", re.compile(r"(?i)\b[a-z][a-z0-9+.-]*://[^\s:/@\"'`]+:([^\s/@\"'`]+)@")),
    ("password", re.compile(
        r"(?i)(?:password|passwd|passphrase|pwd)[\"']?\s*[:=]\s*[\"']?([^\s\"'`,;(){}\[\]<>$\\|]{6,})")),
]
# git@host:path is an SSH remote, not a person's address.
EMAIL = re.compile(r"(?<![\w.+%-])(?!git@[\w.-]+:)[\w.+%-]+(?:@|%40)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b")


def find_secrets(text):
    """{value: kind}"""
    found = {}
    for kind, pattern in SECRETS + [("email", EMAIL)]:
        for m in pattern.finditer(text):
            found.setdefault(m.group(m.lastindex or 0), kind)
    return found


def private_words(sessions):
    """{word: kind} for details that no pattern can recognise."""
    words = {}
    for s in sessions:
        for rec in s.records:
            for part in (rec, rec.get("attachment")):
                for key in ("accountUuid", "organizationUuid"):
                    value = part.get(key) if isinstance(part, dict) else None
                    if isinstance(value, str) and len(value) >= 32:
                        words[value] = words[value.split("-")[0]] = "account ID"
    for name in (getpass.getuser(), Path.home().name):
        if len(name) >= 4 and name not in ("root", "user", "admin", "runner"):
            words[name] = "user"
    extra = ROOT / ".private-words"
    if extra.exists():
        for line in extra.read_text(encoding="utf-8").splitlines():
            if line.strip():
                words[line.strip()] = "private"
    return words


def redact(text, words):
    # A password can be an ordinary word, so it is replaced elsewhere only if it
    # looks like one. The pattern below still removes it next to its label.
    everywhere = {v: k for v, k in find_secrets(text).items()
                  if k != "password" or (len(v) >= 8 and re.search(r"\d", v) and re.search(r"[A-Za-z]", v))}
    for value in sorted(everywhere, key=len, reverse=True):
        text = text.replace(value, "[%s removed]" % everywhere[value])
    for kind, pattern in SECRETS + [("email", EMAIL)]:
        def label(m, kind=kind):
            start, end = (x - m.start() for x in m.span(m.lastindex or 0))
            return m.group()[:start] + "[%s removed]" % kind + m.group()[end:]
        text = pattern.sub(label, text)
    for word in sorted(words, key=len, reverse=True):
        text = re.sub(re.escape(word), "[%s removed]" % words[word], text, flags=re.I)
    return text


def count_removed(text):
    """Removed keys, passwords and emails, by kind. User names are too common to report."""
    kinds = re.findall(r"\[(private key|key|password|email|account ID|private) removed\]", text)
    return {k: kinds.count(k) for k in dict.fromkeys(kinds)}


# --- putting it together ----------------------------------------------------


def saved_files():
    """{session id: path} for the files already in ai-chats/."""
    files = {}
    for path in sorted(OUT.glob("*.md")):
        if FILE_NAME.match(path.name):
            with open(path, encoding="utf-8", errors="replace") as f:
                m = re.match(r"<!-- claude-session: (\S+) -->", f.readline())
            if m:
                files[m.group(1)] = path
    return files


def slug(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:60].strip("-") or "untitled"


def write_index():
    rows = []
    paths = [p for p in OUT.glob("*.md") if FILE_NAME.match(p.name)]
    for path in sorted(paths, key=lambda p: int(p.name.split("-")[0])):
        text = path.read_bytes().decode("utf-8", "replace")
        number, date = FILE_NAME.match(path.name).groups()
        title = re.search(r"^# (.*)$", text, re.M)
        prompts = re.search(r"^- Prompts: (\d+)$", text, re.M)
        topic = re.sub(r"([\\|\[\]<>`*_])", r"\\\1", title.group(1) if title else path.stem)
        rows.append("| %s | %s | [%s](%s) | %s | %s |" % (
            number, date, topic, path.name, prompts.group(1) if prompts else "?", sum(count_removed(text).values()) or "-"))
    lines = [
        "# AI chats", "",
        "Claude Code sessions for this project, one file each, copied verbatim",
        "except for private details, which are replaced with a label.",
        "`scripts/save_chats.py` writes these files and this index after every reply,",
        "so edits made here by hand are lost.", "",
        "**Removed** counts the labels for keys, passwords, email addresses, account IDs",
        "and private words. Images are not checked, so look before you publish.", "",
        "| No. | Date | Topic | Prompts | Removed |", "| --- | --- | --- | --- | --- |",
    ] + rows
    write_if_changed(OUT / "README.md", ("\n".join(lines) + "\n").encode("utf-8"))


def save(source, hook):
    """Write all sessions. Returns (files written, warnings about removed details)."""
    OUT.mkdir(exist_ok=True)
    lock = os.open(str(OUT), os.O_RDONLY)  # two sessions can stop at the same time
    fcntl.flock(lock, fcntl.LOCK_EX)
    known = saved_files()
    sessions = [s for s in map(Session, source.glob("*.jsonl")) if s.start]
    sessions.sort(key=lambda s: (s.start, s.id))
    words = private_words(sessions)
    last = max((int(p.name.split("-")[0]) for p in known.values()), default=0)
    written, warnings = [], []
    for s in sessions:
        if s.id == hook.get("session_id"):
            s.add_missing_reply(hook.get("last_assistant_message"))
        path = known.get(s.id)
        if not path:
            last += 1
            path = OUT / ("%03d-%s-%s.md" % (last, s.start.strftime("%Y-%m-%d"), slug(redact(s.topic(), words))))
        before = path.read_bytes().decode("utf-8", "replace") if path.exists() else ""
        data = redact(s.markdown(path.stem), words).encode("utf-8", "backslashreplace")
        if write_if_changed(path, data):
            written.append(path)
        # The hook reports only what is new; a run by hand reports all of it.
        old = count_removed(before) if hook else {}
        for kind, n in count_removed(data.decode("utf-8")).items():
            if n > old.get(kind, 0):
                warnings.append("%s: %s, %d removed" % (path.relative_to(ROOT), kind, n - old.get(kind, 0)))
    write_index()
    return written, warnings


def main():
    if sys.argv[1:] not in ([], ["--hook"]):
        print(__doc__)
        return 1
    if not sys.argv[1:]:
        source = transcript_dir()
        if not source.is_dir():
            print("No transcripts found in %s" % source, file=sys.stderr)
            return 1
        written, warnings = save(source, {})
        print("Saved %d changed file(s) in ai-chats/" % len(written))
        for path in written:
            print("  " + path.name)
        if warnings:
            print("\nWARNING: private details were found and replaced with labels:")
            print("\n".join("  " + w for w in warnings))
        return 0
    # As a hook: never block Claude, and tell the user through systemMessage.
    try:
        hook = json.load(sys.stdin)
        _, warnings = save(Path(hook["transcript_path"]).expanduser().parent, hook)
        text = "save_chats: private details were found and removed from the saved chat\n" + "\n".join(warnings) if warnings else ""
    except Exception as err:
        text = "save_chats could not save this chat: %s: %s" % (type(err).__name__, err)
    if text:
        print(json.dumps({"systemMessage": text}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
