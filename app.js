// Reads the box, asks validator.js about each line and draws the results.
// Pasted text is only ever shown with textContent, so it can never run as HTML.

const STATUS_WORDS = { valid: "Valid format", note: "Valid format, with a note", invalid: "Invalid" };
const KIND_WORDS = { company: "Company", llp: "LLP" };

const box = document.getElementById("numbers");
const message = document.getElementById("message");
const list = document.getElementById("results");

// One row for each line that is not blank, keeping its line number.
function checkList(text, today) {
  const rows = [];
  const firstSeen = new Map(); // number without hyphen -> line where it first appeared
  text.split(/\r\n|\r|\n/).forEach((line, index) => {
    const result = checkLine(line, today);
    if (result === null) return;
    const row = { line: index + 1, ...result };
    if (row.kind !== "unknown") markRepeat(row, firstSeen);
    rows.push(row);
  });
  return rows;
}

function markRepeat(row, firstSeen) {
  const key = row.number.replace(/-/g, "");
  if (!firstSeen.has(key)) {
    firstSeen.set(key, row.line);
    return;
  }
  row.notes = [...row.notes, `Same number as line ${firstSeen.get(key)}.`];
  if (row.status === "valid") row.status = "note";
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function factList(row) {
  const facts = [
    ["Kind", KIND_WORDS[row.kind]],
    ["Listing", row.facts.listed],
    ["State", row.facts.state],
    ["Year", row.facts.year],
    ["Type", row.facts.type],
  ];
  const dl = document.createElement("dl");
  for (const [name, value] of facts) {
    const pair = document.createElement("div");
    pair.append(element("dt", name), element("dd", value || "Can't tell"));
    dl.append(pair);
  }
  return dl;
}

function card(row) {
  const item = document.createElement("li");
  item.className = `card ${row.status}`;
  // A line we do not recognise is shown as it was pasted.
  const shown = row.kind === "unknown" ? row.input.trim() : row.number;
  item.append(
    element("p", `Line ${row.line}: ${STATUS_WORDS[row.status]}`, "status"),
    element("p", shown, "number")
  );
  for (const text of [...row.problems, ...row.notes]) item.append(element("p", text));
  if (row.kind !== "unknown") item.append(factList(row));
  return item;
}

function showResults() {
  const rows = checkList(box.value, new Date());
  list.textContent = "";
  for (const row of rows) list.append(card(row));
  message.textContent = rows.length === 0 ? "Paste at least one number first." : "";
}

document.getElementById("check").addEventListener("click", showResults);
// The pasted text is in the box only after the paste event, so wait one tick.
box.addEventListener("paste", () => setTimeout(showResults, 0));
