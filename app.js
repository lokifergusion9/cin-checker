// Reads the box, asks validator.js about each line and draws the results.
// Pasted text is only ever shown with textContent, so it can never run as HTML.

const BADGES = {
  valid: { icon: "✓", word: "Valid format" },
  note: { icon: "!", word: "Valid, see note" },
  invalid: { icon: "✕", word: "Invalid" },
};
const KIND_WORDS = { company: "Company", llp: "LLP" };
const LLP_FACTS = "Listing and company type do not apply to an LLP. State and year are not in the number.";
const LONGEST_SHOWN = 60; // characters of a pasted line shown on a card
// Two valid numbers, one with a note, one wrong state and one that is too short.
const EXAMPLE = [
  "L17110MH1973PLC019786",
  "AAA-1234",
  "L17110MH1973PTC019786",
  "L17110XX1973PLC019786",
  "L17110MH1973PLC01978",
].join("\n");

const box = document.getElementById("numbers");
const message = document.getElementById("message");
const list = document.getElementById("results");
const resultsTitle = document.getElementById("results-title");
const exampleButton = document.getElementById("example");
const filter = document.getElementById("filter");
const invalidOnly = document.getElementById("invalid-only");
const startMessage = message.textContent; // what the page says before any check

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

// Cuts very long text for display only. The check always uses the whole line.
function shorten(text) {
  const characters = [...text]; // splits by character, so an emoji is never cut in half
  if (characters.length <= LONGEST_SHOWN) return text;
  return `${characters.slice(0, LONGEST_SHOWN).join("")}…`;
}

// The top line of a card: badge, company or LLP, and the line number.
function cardTop(row) {
  const top = element("div", "", "top");
  const badge = element("span", "", "badge");
  const icon = element("span", BADGES[row.status].icon);
  icon.setAttribute("aria-hidden", "true"); // screen readers read only the word
  badge.append(icon, ` ${BADGES[row.status].word}`);
  top.append(badge);
  if (row.kind !== "unknown") top.append(element("span", KIND_WORDS[row.kind], "kind"));
  top.append(element("span", `Line ${row.line}`, "line"));
  return top;
}

// The CIN split into six labelled parts. Only a wrong part is marked.
function partList(row) {
  // The year explains itself. The number does not say what the other two parts mean.
  const meanings = { Listing: row.facts.listed, State: row.facts.state, Type: row.facts.type };
  const labels = { Year: "Incorporated" };
  const parts = element("dl", "", "parts");
  for (const part of row.parts) {
    const cell = element("div", "", part.ok ? "part" : "part wrong");
    const meaning = part.ok ? meanings[part.name] : "Wrong";
    cell.append(element("dt", labels[part.name] || part.name), element("dd", part.text, "code"));
    if (meaning) cell.append(element("dd", meaning, "meaning"));
    parts.append(cell);
  }
  return parts;
}

function card(row) {
  const item = element("li", "", `card ${row.status}`);
  item.append(cardTop(row));
  // An LLPIN, a CIN of the wrong length and a line we do not recognise have no parts,
  // so the number comes first. A line we do not recognise is shown as it was pasted.
  if (row.parts.length === 0) {
    const text = row.kind === "unknown" ? row.input.trim() : row.number;
    item.append(element("p", shorten(text), "code"));
  }
  for (const text of row.problems) item.append(element("p", text, "problem"));
  for (const text of row.notes) item.append(element("p", text));
  if (row.parts.length > 0) item.append(partList(row));
  if (row.kind === "llp" && row.status !== "invalid") item.append(element("p", LLP_FACTS, "small"));
  return item;
}

function countStatus(rows, status) {
  return rows.filter((row) => row.status === status).length;
}

function countsLine(rows) {
  return `${rows.length} checked: ${countStatus(rows, "valid")} valid, ` +
    `${countStatus(rows, "note")} to review, ${countStatus(rows, "invalid")} invalid`;
}

function showResults() {
  const rows = checkList(box.value, new Date());
  list.textContent = "";
  for (const row of rows) list.append(card(row));
  message.textContent = rows.length === 0 ? "Paste at least one number first." : countsLine(rows);
  resetFilter(countStatus(rows, "invalid") > 0);
  resultsTitle.hidden = rows.length === 0;
  if (rows.length > 0) goToResults();
}

// Old results no longer match the box once its text changes.
function clearResults() {
  if (message.textContent === startMessage) return; // nothing to clear
  list.textContent = "";
  resultsTitle.hidden = true;
  resetFilter(false);
  message.textContent = startMessage;
}

// Every check starts with all cards showing. The filter is offered only if it is useful.
function resetFilter(isUseful) {
  filter.hidden = !isUseful;
  invalidOnly.checked = false;
  applyFilter();
}

// style.css hides the other cards.
function applyFilter() {
  list.classList.toggle("invalid-only", invalidOnly.checked);
}

function showExample() {
  box.value = EXAMPLE;
  updateExampleButton();
  showResults();
}

// Hidden while the box has text, so the example never replaces someone's list.
function updateExampleButton() {
  exampleButton.hidden = box.value !== "";
}

// Brings the results into view, and takes keyboard and screen reader users there.
function goToResults() {
  resultsTitle.focus({ preventScroll: true });
  resultsTitle.scrollIntoView({ block: "start" });
}

document.getElementById("check").addEventListener("click", showResults);
exampleButton.addEventListener("click", showExample);
invalidOnly.addEventListener("change", applyFilter);
box.addEventListener("input", clearResults);
box.addEventListener("input", updateExampleButton);
// A browser can put old text back in the box when the page is reopened.
window.addEventListener("pageshow", updateExampleButton);
// The pasted text is in the box only after the paste event, so wait one tick.
box.addEventListener("paste", () => setTimeout(showResults, 0));
