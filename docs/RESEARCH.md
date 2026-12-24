# RESEARCH: CIN and LLPIN format

Checked on 24 December 2026. Every link was opened, not only seen in search results.

**No official CIN specification was found.** mca.gov.in refused our requests (error 403), and one guide says MCA has never published one [S1]. So the codes below come from secondary guides. **UNVERIFIED** means one source only, sources that disagree, or our own reasoning.

## CIN: 21 characters, 6 parts [S1] [S2] [S3]

Example from the brief: `L 17110 MH 1973 PLC 019786`

| Position | Part | Allowed |
| --- | --- | --- |
| 1 | Listing status | L = listed, U = unlisted |
| 2-6 | Industry code | 5 digits |
| 7-8 | State code | 2 letters, table below |
| 9-12 | Year of incorporation | 4 digits |
| 13-15 | Company type | 3 letters, table below |
| 16-21 | Registration number | 6 digits |

- **Industry code:** check only that it is 5 digits. It records the activity declared at the time, sometimes under an older code list. Infosys's 85110 is not in today's list [S4].
- **State code:** strictly it names the Registrar of Companies (ROC), so some states have several [S2].
- **Year:** old years are real. `L99999MH1863PLC000002` belongs to Bombay Burmah, incorporated in 1863 [S5]. A future year is impossible. An earliest allowed year is UNVERIFIED; we propose 1850.
- **No check digit** is described in any source, so a mistyped digit can still look valid.

### Company types [S1] [S2] [S3]

| Code | Meaning | Code | Meaning |
| --- | --- | --- | --- |
| PTC | Private limited | SGC | State government company |
| PLC | Public limited | NPL | Not-for-profit (Section 8) |
| OPC | One person company | ULL | Public, unlimited liability |
| GOI | Central government company | ULT | Private, unlimited liability |
| FTC | Subsidiary of a foreign company | GAP | Public, limited by guarantee |
| FLC | **Sources disagree** | GAT | Private, limited by guarantee |

- **FLC, UNVERIFIED:** "public subsidiary of a foreign company" [S2], or "financial lease company" [S1] [S3]. The page should say the meaning is disputed.
- **GAP and GAT, UNVERIFIED wording:** "limited by guarantee" [S2], "guarantee and association" [S1], "general association" [S3].

### State codes [S1] [S2] [S3]

**In all three guides:** AN Andaman and Nicobar, AP Andhra Pradesh, AR Arunachal Pradesh, AS Assam, BR Bihar, CH Chandigarh, DD Daman and Diu, DL Delhi, DN Dadra and Nagar Haveli, GA Goa, GJ Gujarat, HP Himachal Pradesh, HR Haryana, JH Jharkhand, JK Jammu and Kashmir, KA Karnataka, KL Kerala, LD Lakshadweep, MH Maharashtra, ML Meghalaya, MN Manipur, MP Madhya Pradesh, MZ Mizoram, NL Nagaland, OR Odisha, PB Punjab, PY Puducherry, RJ Rajasthan, SK Sikkim, TG Telangana, TN Tamil Nadu, TR Tripura, UP Uttar Pradesh, WB West Bengal.

**Not in all three. Accept them, because rejecting a real CIN is the worse mistake:**

| Code | State | Source |
| --- | --- | --- |
| CT | Chhattisgarh | [S1] [S2] |
| CG | Chhattisgarh | [S3] only, UNVERIFIED |
| UR | Uttarakhand | [S1], and [S2] for older companies |
| UT | Uttarakhand | [S3], [S4], and [S2] for newer companies |
| TS | Telangana, newer | [S2] [S4] |
| PN | Maharashtra (Pune ROC) | [S2] [S4] |
| TZ | Tamil Nadu (Coimbatore ROC) | [S2] [S4] |
| OD | Odisha, newer | [S2] only, UNVERIFIED |
| LH | Ladakh | [S2] only, UNVERIFIED |
| DC, UW, MR, ME, WR | Delhi-II, Uttar Pradesh-II, Mumbai-II, Nagpur, Kolkata-II | Codes: [S2] only, UNVERIFIED |

The notification text (S.O. 4850(E), 23 October 2025) confirms new ROC offices such as Delhi-II, Noida, Navi Mumbai and Nagpur [S6]. We did not find the two-letter codes in it.

## LLPIN: 7 characters

- Three letters, a hyphen, four digits, such as AAA-0367 [S4b] [S7]. The hyphen is not counted in the 7.
- The letters run in sequence: AAA-0367 is from 2009, and LLPs from September 2026 start with ADC [S4b], UNVERIFIED (one source). We will not guess a year from this.

## What the number can NOT tell you

**From a CIN**
- Whether the company exists or is active. A made-up number can follow every rule.
- Its name, directors, address or finances.
- What it does today: the industry code may be out of date [S2] [S4].
- Whether this is still its CIN. It changes if the company lists or delists, changes type or moves state [S2].

**From an LLPIN**
- State, industry or year: "you have to look up the master record" [S8].
- Listing status and company type: these do not apply to an LLP [S3].
- Whether the LLP exists or is active.

So for an LLPIN we can say only: "this is an LLP, and the number is in the right format".

## Sources (none is official except the text quoted in S6)

- [S1] https://ofinlegal.com/tools-calculators/cin-llpin-lookup/
- [S2] https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
- [S3] https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/
- [S4] https://eazyreach.app/cin-number-search
- [S4b] https://eazyreach.app/llp-master-data
- [S5] https://www.tofler.in/bombay-burmah-trading-corporation-limited/company/L99999MH1863PLC000002
- [S6] https://taxguru.in/company-law/mca-establishes-rocs-companies-act-2013.html (copy of the MCA notification)
- [S7] https://www.indiafilings.com/llp-registration/registration-number
- [S8] https://corpintel.io/blog/llpin-cin-fcrn-identifier-differences

**To check by hand:** you can open mca.gov.in in your own browser. Most useful: real CINs with FLC, GAP, OD, LH, CG or DC.
