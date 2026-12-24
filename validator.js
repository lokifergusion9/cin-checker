// The rules for CINs and LLPINs. Text goes in, a result object comes out.
// This file never touches the page. Sources for every code: docs/RESEARCH.md

const STATES = {
  AN: "Andaman and Nicobar Islands", AP: "Andhra Pradesh", AR: "Arunachal Pradesh",
  AS: "Assam", BR: "Bihar", CH: "Chandigarh", CG: "Chhattisgarh", CT: "Chhattisgarh",
  DD: "Daman and Diu", DL: "Delhi", DN: "Dadra and Nagar Haveli", GA: "Goa",
  GJ: "Gujarat", HP: "Himachal Pradesh", HR: "Haryana", JH: "Jharkhand",
  JK: "Jammu and Kashmir", KA: "Karnataka", KL: "Kerala", LD: "Lakshadweep",
  LH: "Ladakh", MH: "Maharashtra", ML: "Meghalaya", MN: "Manipur",
  MP: "Madhya Pradesh", MZ: "Mizoram", NL: "Nagaland", OD: "Odisha", OR: "Odisha",
  PB: "Punjab", PY: "Puducherry", RJ: "Rajasthan", SK: "Sikkim", TG: "Telangana",
  TN: "Tamil Nadu", TR: "Tripura", TS: "Telangana", UP: "Uttar Pradesh",
  UR: "Uttarakhand", UT: "Uttarakhand", WB: "West Bengal",
  // Some states have more than one Registrar of Companies (ROC), each with a code.
  PN: "Maharashtra (Pune ROC)", TZ: "Tamil Nadu (Coimbatore ROC)",
  DC: "Delhi (Delhi-II ROC)", UW: "Uttar Pradesh (Uttar Pradesh-II ROC)",
  MR: "Maharashtra (Mumbai-II ROC)", ME: "Maharashtra (Nagpur ROC)",
  WR: "West Bengal (Kolkata-II ROC)",
};

const COMPANY_TYPES = {
  PTC: "Private limited",
  PLC: "Public limited",
  OPC: "One person company",
  GOI: "Central government company",
  SGC: "State government company",
  NPL: "Not-for-profit (Section 8)",
  FTC: "Subsidiary of a foreign company",
  FLC: "FLC (meaning disputed)",
  ULL: "Public, unlimited liability",
  ULT: "Private, unlimited liability",
  GAP: "Public, limited by guarantee",
  GAT: "Private, limited by guarantee",
};

// Our own cut-off, not an official one. Real CINs go back to at least 1863.
const EARLIEST_YEAR = 1850;

// Capital letters from the Cyrillic and Greek alphabets that look like English ones.
const LOOK_ALIKES = {
  "\u0410": "A", "\u0412": "B", "\u0421": "C", "\u0415": "E", "\u041D": "H", "\u0406": "I", "\u0408": "J",
  "\u041A": "K", "\u041C": "M", "\u041E": "O", "\u0420": "P", "\u0405": "S", "\u0422": "T", "\u0425": "X",
  "\u0391": "A", "\u0392": "B", "\u0395": "E", "\u0396": "Z", "\u0397": "H", "\u0399": "I", "\u039A": "K",
  "\u039C": "M", "\u039D": "N", "\u039F": "O", "\u03A1": "P", "\u03A4": "T", "\u03A5": "Y", "\u03A7": "X",
};

// Longer pasted text is cut on screen. The check always uses the whole line.
const LONGEST_SHOWN = 60;

const NOT_APPLICABLE = "Not applicable";
const NOT_IN_NUMBER = "Not in the number";

// Checks one pasted line. Returns null for a blank line.
// "today" is passed in so that tests can fix the date.
function checkLine(input, today) {
  const text = cleanText(input);
  if (text === "") return null;

  const found = findNumbers(text);
  if (found.length > 1) {
    return unknownResult(input, text, "There is more than one number here. Put each one on its own line.");
  }
  if (found.length === 1) {
    const otherText = text.split(found[0]).map(trimSeparators).filter((side) => side !== "").join(" … ");
    if (otherText !== "") return otherTextResult(input, found[0], otherText, today);
  }

  const number = text.replace(/\s/g, "").toUpperCase();
  const withoutHyphen = number.replace(/-/g, "");

  const wrongCharacters = characterProblems(number);
  if (wrongCharacters.length > 0 && isCloseToNumber(number)) {
    const plain = plainText(number);
    return makeResult(input, number, isCloseToCin(plain) ? "company" : "llp", {
      problems: [...wrongCharacters, ...checkLine(plain, today).problems],
    });
  }

  if (/^F\d{5}$/.test(number)) {
    return unknownResult(input, number, "This looks like a foreign company number (FCRN), not a CIN.");
  }
  if (/^[A-Z]{3}-?\d{4}$/.test(number)) {
    return validLlpin(input, number);
  }
  if (/^[A-Z]{2}[A-Z0-9]{3,7}$/.test(withoutHyphen) && /\d/.test(withoutHyphen)) {
    return makeResult(input, number, "llp", {
      facts: llpFacts(),
      problems: ["An LLPIN has 3 letters and 4 digits, like AAA-1234."],
    });
  }
  if (/^[A-Z0-9]{18,24}$/.test(withoutHyphen) && /\d/.test(withoutHyphen)) {
    return checkCin(input, withoutHyphen, today);
  }
  return unknownResult(input, number, "This is not a CIN or LLPIN.");
}

// Removes what copying from Word, Excel, PDFs and web pages adds.
function cleanText(input) {
  const text = input
    .replace(/[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, "") // invisible characters
    .replace(/[\u2010-\u2015\u2212]/g, "-"); // long dashes
  // Trim after each step: quotes and brackets can be outside the label or inside it.
  const withoutListNumber = trimSeparators(removeListNumber(trimSeparators(text)));
  return trimSeparators(removeLabel(withoutListNumber));
}

// Removes a list number like "1.", "1)" or "[1]".
function removeListNumber(text) {
  return text.replace(/^\d{1,4}[.)\]]\s*/, "");
}

// Removes a label like "CIN", "CIN No:" or "LLPIN".
// Letters must follow the label, because "CIN 1234" could itself be an LLPIN.
function removeLabel(text) {
  return text.replace(/^(CIN|LLPIN)(\s*(NO|NUMBER))?[\s:.(\[-]+(?=.*[A-Z])/i, "");
}

// Removes spaces, punctuation, quotes, brackets, hyphens and bullets from both ends.
// \uF0B7 is the bullet that Word uses.
function trimSeparators(text) {
  return text
    .replace(/^[\s,;.:"'“”‘’()[\]{}*•◦‣▪●○·\uF0B7-]+/, "")
    .replace(/[\s,;.:"'“”‘’()[\]{}*•◦‣▪●○·\uF0B7-]+$/, "");
}

// Finds the complete numbers in a line, whether or not their codes are right.
// If there are none, finds words that look like a mistyped number.
function findNumbers(text) {
  // A CIN can have spaces or hyphens between its parts.
  const cin = "[A-Z][\\s-]*\\d{5}[\\s-]*[A-Z]{2}[\\s-]*\\d{4}[\\s-]*[A-Z]{3}[\\s-]*\\d{6}";
  const llpin = "[A-Z]{3}-?\\d{4}";
  // No letter, digit or hyphen may touch the number, or it is only part of something longer.
  const complete = new RegExp(`(^|[^\\w-])(${cin}|${llpin})(?![\\w-])`, "gi");
  const numbers = [...text.matchAll(complete)].map((match) => match[2]);
  if (numbers.length > 0) return numbers;
  return text.split(/[\s,;|]+/).map(trimSeparators).filter(isCloseToNumber);
}

// The English letter or digit that a character looks like, or the character itself.
function plainCharacter(character) {
  return LOOK_ALIKES[character] || character.normalize("NFKC"); // NFKC turns a wide "１" into "1"
}

// Used only to recognise a mistyped number and find its other problems. We never show it.
function plainText(text) {
  return [...text.toUpperCase()].map(plainCharacter).join("").replace(/[^A-Z0-9]/g, "");
}

function isCloseToCin(plain) {
  const digits = plain.replace(/\D/g, "");
  return plain.length >= 18 && plain.length <= 24 && digits.length >= 10;
}

// An LLPIN is short, so other words can look like one. We need a character in the middle, as in AAA/1234.
function isCloseToNumber(text) {
  const characters = [...text.toUpperCase()].map(plainCharacter).join("");
  return isCloseToCin(plainText(text)) || /^[A-Z]{2,4}[^A-Z0-9]\d{3,5}$/.test(characters);
}

// Says which characters cannot be in a CIN or LLPIN. We suggest a fix but never make it.
function characterProblems(number) {
  const problems = [...number].map((character, index) => {
    if (/[A-Z0-9-]/.test(character)) return null;
    const plain = plainCharacter(character);
    if (/^[A-Z0-9]$/.test(plain)) {
      return `Character ${index + 1} looks like "${plain}", but it is a different character. Type ${plain} again.`;
    }
    return `"${character}" cannot be in a CIN or LLPIN. Use only letters, digits and hyphens.`;
  });
  return [...new Set(problems)].filter((problem) => problem !== null); // each message once
}

function shorten(text) {
  const characters = [...text]; // splits by character, so an emoji is never cut in half
  if (characters.length <= LONGEST_SHOWN) return text;
  return `${characters.slice(0, LONGEST_SHOWN).join("")}…`;
}

function validLlpin(input, number) {
  const notes = number.includes("-") ? [] : ["An LLPIN is normally written with a hyphen, like AAA-1234."];
  return makeResult(input, number, "llp", { facts: llpFacts(), notes });
}

function checkCin(input, number, today) {
  // With the wrong length we cannot tell which character is missing or extra,
  // so we do not split the number or point at a part.
  if (number.length !== 21) {
    return makeResult(input, number, "company", {
      problems: [`This has ${number.length} characters. A CIN has 21.`],
    });
  }

  const listing = number.slice(0, 1);
  const industry = number.slice(1, 6);
  const state = number.slice(6, 8);
  const year = number.slice(8, 12);
  const type = number.slice(12, 15);
  const registration = number.slice(15);

  // Each check returns a message, or null if the part is right.
  const checks = [
    { name: "Listing", text: listing, problem: listingProblem(listing) },
    { name: "Industry", text: industry, problem: digitsProblem("industry code", industry) },
    { name: "State", text: state, problem: STATES[state] ? null : `${state} is not a state code we know.` },
    { name: "Year", text: year, problem: yearProblem(year, today) },
    { name: "Type", text: type, problem: COMPANY_TYPES[type] ? null : `${type} is not a company type we know.` },
    { name: "Registration", text: registration, problem: digitsProblem("registration number", registration) },
  ];

  return makeResult(input, number, "company", {
    parts: checks.map((check) => ({ name: check.name, text: check.text, ok: check.problem === null })),
    facts: {
      listed: { L: "Listed", U: "Unlisted" }[listing] || null,
      state: STATES[state] || null,
      year: yearProblem(year, today) ? null : year,
      type: COMPANY_TYPES[type] || null,
    },
    problems: checks.map((check) => check.problem).filter((problem) => problem !== null),
    notes: cinNotes(listing, type),
  });
}

function listingProblem(letter) {
  if (letter === "L" || letter === "U") return null;
  return `Starts with ${letter}. A CIN starts with L (listed) or U (unlisted).`;
}

// For parts that must be all digits. We suggest a fix but never make it.
function digitsProblem(name, text) {
  if (/^\d+$/.test(text)) return null;
  if (/^[\dO]+$/.test(text)) {
    return `The ${name} must be ${text.length} digits, but it has the letter O. Did you mean zero?`;
  }
  return `The ${name} must be ${text.length} digits. This has "${text}".`;
}

function yearProblem(text, today) {
  const problem = digitsProblem("year", text);
  if (problem) return problem;
  if (Number(text) > today.getFullYear()) return `${text} is in the future.`;
  if (Number(text) < EARLIEST_YEAR) return `${text} is too early for an Indian company.`;
  return null;
}

// Things worth checking that do not make the number invalid.
function cinNotes(listing, type) {
  const notes = [];
  if (listing === "L" && (type === "PTC" || type === "OPC")) {
    notes.push("It is unusual for this type of company to be listed. Worth checking.");
  }
  if (type === "FLC") {
    notes.push("Guides disagree on FLC: a public subsidiary of a foreign company, or a financial lease company.");
  }
  return notes;
}

function llpFacts() {
  return { listed: NOT_APPLICABLE, state: NOT_IN_NUMBER, year: NOT_IN_NUMBER, type: NOT_APPLICABLE };
}

// One number with other text beside it. The number's own problems are listed too.
function otherTextResult(input, number, otherText, today) {
  const result = checkLine(number, today);
  const problem = `There is other text next to the number: "${shorten(otherText)}". Put only the number on this line.`;
  return { ...result, input, status: "invalid", problems: [problem, ...result.problems] };
}

function unknownResult(input, number, problem) {
  return makeResult(input, number, "unknown", { problems: [problem] });
}

// Builds the result object described in docs/HLD.md. A null fact means "can't tell".
function makeResult(input, number, kind, details) {
  const { parts = [], problems = [], notes = [] } = details;
  const facts = details.facts || { listed: null, state: null, year: null, type: null };
  let status = "valid";
  if (notes.length > 0) status = "note";
  if (problems.length > 0) status = "invalid";
  return { input, number, kind, status, parts, facts, problems, notes };
}
