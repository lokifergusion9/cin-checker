// Tests for validator.js. Open tests.html to run them.
// The numbers in the names (#1, #2...) are the rows of the tricky inputs in docs/SPEC.md.
// Rows 24, 25 and 28 to 30 are about the page, so they are checked there.

const TODAY = new Date(2026, 11, 24); // fixed, so the year tests never go out of date
const BRIEF = "L17110MH1973PLC019786";
const BRIEF_FACTS = "Listed, Maharashtra, 1973, Public limited";
const LLP_FACTS = "Not applicable, Not in the number, Not in the number, Not applicable";
const LLPIN_RULE = "An LLPIN has 3 letters and 4 digits, like AAA-1234.";
const HYPHEN_NOTE = "An LLPIN is normally written with a hyphen, like AAA-1234.";
const UNKNOWN = "This is not a CIN or LLPIN.";
const MORE_THAN_ONE = "There is more than one number here. Put each one on its own line.";

const results = []; // one { name, passed, details } per test

function check(name, actual, expected) {
  const got = JSON.stringify(actual);
  const wanted = JSON.stringify(expected);
  results.push({ name, passed: got === wanted, details: `expected ${wanted}, got ${got}` });
}

// Puts the four facts on one line. "?" means the page will say "Can't tell".
function factsOf(result) {
  const { listed, state, year, type } = result.facts;
  return [listed, state, year, type].map((fact) => fact || "?").join(", ");
}

function checkValid(name, input, facts) {
  const result = checkLine(input, TODAY);
  check(name, [result.status, factsOf(result), result.problems], ["valid", facts, []]);
}

function checkNote(name, input, facts, note) {
  const result = checkLine(input, TODAY);
  check(name, [result.status, factsOf(result), result.notes], ["note", facts, [note]]);
}

// Checks the exact messages, and which parts of a CIN are marked as wrong.
function checkInvalid(name, input, problems, wrongParts = []) {
  const result = checkLine(input, TODAY);
  const marked = result.parts.filter((part) => !part.ok).map((part) => part.name);
  check(name, [result.status, result.problems, marked], ["invalid", problems, wrongParts]);
}

// --- Correct numbers ---

checkValid("#1 CIN from the brief", BRIEF, BRIEF_FACTS);
checkValid("#2 LLPIN from the brief", "AAA-1234", LLP_FACTS);
check("Company or LLP", [checkLine(BRIEF, TODAY).kind, checkLine("AAA-1234", TODAY).kind], ["company", "llp"]);
check("CIN is split into six parts",
  checkLine(BRIEF, TODAY).parts.map((part) => part.text), ["L", "17110", "MH", "1973", "PLC", "019786"]);
checkValid("#15 Real company from 1863", "L99999MH1863PLC000002", "Listed, Maharashtra, 1863, Public limited");
checkValid("#16 Telangana, TG", "U72900TG2015PTC043210", "Unlisted, Telangana, 2015, Private limited");
checkValid("#16 Telangana, TS", "U72900TS2015PTC043210", "Unlisted, Telangana, 2015, Private limited");
checkValid("#17 Pune ROC", "U72900PN2015PTC043210", "Unlisted, Maharashtra (Pune ROC), 2015, Private limited");

// --- Correct numbers, untidy text ---

checkValid("#3 Small letters", BRIEF.toLowerCase(), BRIEF_FACTS);
checkValid("#4 Spaces around", `  ${BRIEF}  `, BRIEF_FACTS);
checkValid("#4 Spaces inside", "L17110 MH 1973 PLC 019786", BRIEF_FACTS);
checkValid("#20 Long dash from Word", "AAA\u20131234", LLP_FACTS);
checkValid("#21 Invisible characters", "\uFEFFL17110MH1973\u200BPLC019786", BRIEF_FACTS);
checkValid("#22 Label with a colon", `CIN: ${BRIEF}`, BRIEF_FACTS);
checkValid("#31 Excel: quotes and comma", `"${BRIEF}",`, BRIEF_FACTS);
checkValid("#31 Excel: tabs", `\t${BRIEF}\t`, BRIEF_FACTS);
checkValid("#31 Excel: semicolon, single quotes", "'AAA-1234';", LLP_FACTS);
checkValid("#32 Label without a colon", `CIN ${BRIEF}`, BRIEF_FACTS);
checkValid("#33 Label with No", `CIN No: ${BRIEF}`, BRIEF_FACTS);
checkValid("#34 Full stop at the end", `${BRIEF}.`, BRIEF_FACTS);
checkValid("#35 List number", `1. ${BRIEF}`, BRIEF_FACTS);
checkValid("#36 LLPIN label", "LLPIN AAA-1234", LLP_FACTS);
checkValid("#37 CIN with hyphens", "L17110-MH-1973-PLC-019786", BRIEF_FACTS);
for (const [open, close] of ["()", "[]", "{}"]) {
  checkValid(`#39 Inside ${open}${close}`, `${open}${BRIEF}${close}`, BRIEF_FACTS);
}
checkValid("#39 LLPIN in brackets", "(AAA-1234)", LLP_FACTS);
checkValid("#39 Label inside brackets", `(CIN: ${BRIEF})`, BRIEF_FACTS);
checkValid("#39 Label before brackets", `CIN (${BRIEF})`, BRIEF_FACTS);
checkValid("#39 Label touching brackets", `CIN(${BRIEF})`, BRIEF_FACTS);
checkValid("List number in brackets", `[1] ${BRIEF}`, BRIEF_FACTS);
checkValid("List number and label", `1) CIN: ${BRIEF}`, BRIEF_FACTS);
for (const bullet of ["•", "◦", "‣", "▪", "●", "○", "·", "\uF0B7", "*", "-", "–"]) {
  checkValid(`#40 Bullet ${bullet}`, `${bullet} ${BRIEF}`, BRIEF_FACTS);
}
checkValid("#40 Bullet before an LLPIN", "• AAA-1234", LLP_FACTS);
checkValid("LLPIN that starts with CIN keeps its letters", "CIN-1234", LLP_FACTS);

// --- Correct format, with a note ---

checkNote("#5 LLPIN without a hyphen", "AAA1234", LLP_FACTS, HYPHEN_NOTE);
checkNote("#5 LLPIN with a space", "aaa 1234", LLP_FACTS, HYPHEN_NOTE);
checkNote("#18 Listed private company", "L17110MH1973PTC019786", "Listed, Maharashtra, 1973, Private limited",
  "It is unusual for this type of company to be listed. Worth checking.");
checkNote("FLC: sources disagree", "U17110MH1973FLC019786", "Unlisted, Maharashtra, 1973, FLC (meaning disputed)",
  "Guides disagree on FLC: a public subsidiary of a foreign company, or a financial lease company.");

// --- Wrong CINs: the exact message, and the part that is marked ---

checkInvalid("#6 One digit missing", "L17110MH1973PLC01978", ["This has 20 characters. A CIN has 21."]);
checkInvalid("#7 One digit extra", "L17110MH1973PLC0197861", ["This has 22 characters. A CIN has 21."]);
checkInvalid("#8 First letter", "X17110MH1973PLC019786",
  ["Starts with X. A CIN starts with L (listed) or U (unlisted)."], ["Listing"]);
checkInvalid("#9 Letter O for zero", "L1711OMH1973PLC019786",
  ["The industry code must be 5 digits, but it has the letter O. Did you mean zero?"], ["Industry"]);
checkInvalid("#10 Unknown state", "L17110XX1973PLC019786", ["XX is not a state code we know."], ["State"]);
checkInvalid("#11 Future year", "L17110MH2027PLC019786", ["2027 is in the future."], ["Year"]);
checkInvalid("Year too early", "L17110MH1849PLC019786", ["1849 is too early for an Indian company."], ["Year"]);
checkInvalid("#12 Unknown company type", "L17110MH1973ABC019786", ["ABC is not a company type we know."], ["Type"]);
checkInvalid("#13 Registration number", "L17110MH1973PLC01978A",
  ['The registration number must be 6 digits. This has "01978A".'], ["Registration"]);
checkInvalid("#14 Four problems at once", "X17110XX2027ABC019786", [
  "Starts with X. A CIN starts with L (listed) or U (unlisted).",
  "XX is not a state code we know.",
  "2027 is in the future.",
  "ABC is not a company type we know.",
], ["Listing", "State", "Year", "Type"]);
check("A wrong part has no fact", factsOf(checkLine("X17110XX2027ABC019786", TODAY)), "?, ?, ?, ?");

// --- Wrong LLPINs and other text ---

checkInvalid("#19 Two letters", "AA-1234", [LLPIN_RULE]);
checkInvalid("#19 Four letters", "AAAA-1234", [LLPIN_RULE]);
checkInvalid("#19 Three digits", "AAA-123", [LLPIN_RULE]);
checkInvalid("#23 Two numbers on one line", `${BRIEF} AAA-1234`, [MORE_THAN_ONE]);
checkInvalid("#38 Three numbers on one line", `${BRIEF}, AAA-1234, BBB-5678`, [MORE_THAN_ONE]);
checkInvalid("Two CINs with spaces inside", "L17110 MH 1973 PLC 019786 U72900 TG 2015 PTC 043210", [MORE_THAN_ONE]);
checkInvalid("#26 Foreign company number", "F01234", ["This looks like a foreign company number (FCRN), not a CIN."]);
for (const text of ["hello", "12345", "😀", "<b>x</b>", "this is a long sentence"]) {
  checkInvalid(`#27 Not a number we check: ${text}`, text, [UNKNOWN]);
}

// --- Other text next to one number: say so, and show that text ---

function checkOtherText(name, input, otherText, numberProblems = [], wrongParts = []) {
  const problem = `There is other text next to the number: "${otherText}". Put only the number on this line.`;
  checkInvalid(name, input, [problem, ...numberProblems], wrongParts);
}
checkOtherText("#41 Company name before", `Example Traders Ltd ${BRIEF}`, "Example Traders Ltd");
checkOtherText("#41 Company name after a tab", `${BRIEF}\tExample Traders Ltd`, "Example Traders Ltd");
checkOtherText("#41 Name before an LLPIN", "Example LLP AAA-1234", "Example LLP");
checkOtherText("Text on both sides", `Example Ltd, ${BRIEF}, Mumbai`, "Example Ltd … Mumbai");
checkOtherText("Name, number in brackets", `Example Ltd (${BRIEF})`, "Example Ltd");
checkOtherText("Name, CIN with spaces inside", "Example Ltd L17110 MH 1973 PLC 019786", "Example Ltd");
checkOtherText("Name, CIN in small letters", `Example Ltd ${BRIEF.toLowerCase()}`, "Example Ltd");
checkOtherText("Long text is cut at 60 characters", `${BRIEF} ${"z".repeat(5000)}`, `${"z".repeat(60)}…`);
checkInvalid("Name but no complete number", "Example Traders Ltd", [UNKNOWN]);

check("The number is shown without the other text",
  checkLine(`Example Ltd ${BRIEF}`, TODAY).number, BRIEF);

// --- Other text next to a mistyped number: both problems are listed ---

checkOtherText("#42 Name, one digit missing", "Example Ltd L17110MH1973PLC01978", "Example Ltd",
  ["This has 20 characters. A CIN has 21."]);
checkOtherText("#42 Name, letter O", "L1711OMH1973PLC019786 Example Ltd", "Example Ltd",
  ["The industry code must be 5 digits, but it has the letter O. Did you mean zero?"], ["Industry"]);
checkOtherText("#42 Name, unknown state", "Example Ltd L17110XX1973PLC019786", "Example Ltd",
  ["XX is not a state code we know."], ["State"]);
checkOtherText("#42 Name, short LLPIN", "Example LLP AAA-123", "Example LLP", [LLPIN_RULE]);
checkOtherText("Name, slash in an LLPIN", "Example LLP AAA/1234", "Example LLP", [wrongCharacter("/")]);
checkInvalid("Two mistyped numbers", "L17110MH1973PLC01978, AAA-123", [MORE_THAN_ONE]);
checkInvalid("Hyphens, two digits missing", "L17110-MH-1973-PLC-0197", ["This has 19 characters. A CIN has 21."]);

// --- Characters that cannot be in a number: say which one ---

function wrongCharacter(character) {
  return `"${character}" cannot be in a CIN or LLPIN. Use only letters, digits and hyphens.`;
}
function lookAlike(position, letter) {
  return `Character ${position} looks like "${letter}", but it is a different character. Type ${letter} again.`;
}
checkInvalid("#43 Dots in a CIN", "L17110.MH.1973.PLC.019786", [wrongCharacter(".")]);
checkInvalid("#43 Slashes in a CIN", "L17110/MH/1973/PLC/019786", [wrongCharacter("/")]);
checkInvalid("#43 Dot in an LLPIN", "AAA.1234", [wrongCharacter(".")]);
checkInvalid("#43 Slash in an LLPIN", "AAA/1234", [wrongCharacter("/")]);
checkInvalid("Dots and slashes", "L17110.MH/1973.PLC/019786", [wrongCharacter("."), wrongCharacter("/")]);
checkInvalid("Dots, and a digit missing", "L17110.MH.1973.PLC.01978",
  [wrongCharacter("."), "This has 20 characters. A CIN has 21."]);
checkInvalid("#44 Cyrillic M in a CIN", "L17110\u041CH1973PLC019786", [lookAlike(7, "M")]);
checkInvalid("#44 Small Cyrillic a in an LLPIN", "a\u0430a-1234", [lookAlike(2, "A")]);
checkInvalid("#44 Greek H in a CIN", "L17110M\u03971973PLC019786", [lookAlike(8, "H")]);
checkInvalid("Wide digit 1", "L\uFF117110MH1973PLC019786", [lookAlike(2, "1")]);
for (const text of ["and/or", "3.14", "example.com/about", "Привет"]) {
  checkInvalid(`Not close to a number: ${text}`, text, [UNKNOWN]);
}

check("Blank line is skipped", [checkLine("", TODAY), checkLine("  \t", TODAY)], [null, null]);

// --- Year limits ---

check("This year is allowed", checkLine("L17110MH2026PLC019786", TODAY).status, "valid");
check("1850 is allowed", checkLine("L17110MH1850PLC019786", TODAY).status, "valid");

// --- Every code in docs/RESEARCH.md ---
// Typed out again here, so a change or typo in validator.js makes a test fail.

const EXPECTED_STATES = {
  "Andaman and Nicobar Islands": "AN", "Andhra Pradesh": "AP", "Arunachal Pradesh": "AR", "Assam": "AS",
  "Bihar": "BR", "Chandigarh": "CH", "Chhattisgarh": "CG CT", "Dadra and Nagar Haveli": "DN",
  "Daman and Diu": "DD", "Delhi": "DL DC", "Goa": "GA", "Gujarat": "GJ", "Haryana": "HR",
  "Himachal Pradesh": "HP", "Jammu and Kashmir": "JK", "Jharkhand": "JH", "Karnataka": "KA", "Kerala": "KL",
  "Ladakh": "LH", "Lakshadweep": "LD", "Madhya Pradesh": "MP", "Maharashtra": "MH PN MR ME", "Manipur": "MN",
  "Meghalaya": "ML", "Mizoram": "MZ", "Nagaland": "NL", "Odisha": "OR OD", "Puducherry": "PY", "Punjab": "PB",
  "Rajasthan": "RJ", "Sikkim": "SK", "Tamil Nadu": "TN TZ", "Telangana": "TG TS", "Tripura": "TR",
  "Uttar Pradesh": "UP UW", "Uttarakhand": "UR UT", "West Bengal": "WB WR",
};
let stateCount = 0;
for (const [state, codes] of Object.entries(EXPECTED_STATES)) {
  for (const code of codes.split(" ")) {
    stateCount += 1;
    const result = checkLine(`U72900${code}2015PTC043210`, TODAY);
    // Codes for one office also name it, like "Maharashtra (Pune ROC)".
    const name = String(result.facts.state).replace(/ \(.+ ROC\)$/, "");
    check(`State ${code}`, [result.status, name], ["valid", state]);
  }
}
check("No extra state codes", Object.keys(STATES).length, stateCount);

const EXPECTED_TYPES = {
  PTC: "Private limited", PLC: "Public limited", OPC: "One person company",
  GOI: "Central government company", SGC: "State government company", NPL: "Not-for-profit (Section 8)",
  FTC: "Subsidiary of a foreign company", FLC: "FLC (meaning disputed)",
  ULL: "Public, unlimited liability", ULT: "Private, unlimited liability",
  GAP: "Public, limited by guarantee", GAT: "Private, limited by guarantee",
};
for (const [code, name] of Object.entries(EXPECTED_TYPES)) {
  check(`Company type ${code}`, checkLine(`U72900MH2015${code}043210`, TODAY).facts.type, name);
}
check("No extra company types", Object.keys(COMPANY_TYPES).length, Object.keys(EXPECTED_TYPES).length);
