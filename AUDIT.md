# Tarangini Packaging Private Limited

## Scope and acceptance criteria

I reviewed both pages of [the saved brief](Project-Brief.pdf) and every field of [the supplied data](filings.json). The [live page](https://careers.filesure.in/project) asked for the email link, so this audit relies on the saved copy. The company and every number are fictional. The source contains filing dates, with no separate event dates or underlying documents.

The brief estimates about three hours and expects AI use. Give a business owner a one-minute read, with enough detail for a CA or lawyer to verify it. Show annual events, changes in revenue and profit, and problems with the records alongside the decisions taken. Design carries equal weight to code. Reviewers check correctness and which problems were found, intuitive first use, typography, layout, space, colour, phone and laptop use, empty, invalid and long input, the quality of prompting and corrections, and whether the applicant can explain the work simply. Shortlisted applicants face a 30-minute screen-sharing call to explain and change the page live with AI.

## Reconciliation

The file parses as JSON with no repeated object keys. It has a company, a fiction notice and 19 rows, 18 distinct IDs, 8 forms, 10 accounts, 3 annual returns and 6 other events. All rows have a form, ID, parseable date and the fields needed for their form. ID gaps alone tell us nothing about coverage. No supplied amount is blank. The six null financial years are on events only.

Amounts and absolute changes below are in ₹ lakh, using the supplied units. Each change subtracts the immediately preceding FY. A dash means there is no basis for the calculation. Row numbers start at 1 in file order.

| FY | Accounts rows and IDs | Revenue | Profit | Δ revenue | Δ profit | Other rows and evidence |
|---|---|---:|---:|---:|---:|---|
| 2016–17 | 2 S1014 | 18.4 | −3.1 | — | — | 1 S1001 incorporation filed 11 Jul 2016, ₹1 lakh capital, Meera Joshi and Arvind Rao. 3 S1015 reports 2 shareholders. |
| 2017–18 | 4 S1042 | 96.4 | 4.1 | +78 | +7.2 | 5 S1043 reports 2 shareholders. First positive profit in this file. |
| 2018–19 | 7 and 8 S1081 | 214.7 | 18.2 | +118.3 | +14.1 | 6 S1077 share allotment filed 15 Feb 2019, 15,000 shares and ₹45 lakh raised. |
| 2019–20 | 10 S1129 | 198.3 | −22.6 | −16.4 | −40.8 | 15 S1190 repayment filed 30 Jun 2019. 9 S1102 registration filed 20 Jan 2020. Both say Sample Bank and ₹120 lakh. |
| 2020–21 | None | — | — | — | — | 11 S1130 Arvind Rao left and 12 S1131 Farah Khan joined, both filed 2 Dec 2020. |
| 2021–22 | 13 S1166 → 14 S1171 | 412.9 | 29.8 | — | — | Revised figures used. The return to profit is visible by this year. Its timing is unknown. |
| 2022–23 | 16 S1204 | 638 | 54 | +225.1 | +24.2 | 17 S1205 reports 5 shareholders. |
| 2023–24 | 18 S1239 | 8.91 | 0.77 | −629.09 | −53.23 | Both comparisons touching this year are suspect. |
| 2024–25 | 19 S1266 | 1,124.6 | 102.3 | +1,115.69 | +101.53 | Highest reported revenue and profit in this file. Last filing 30 Oct 2025. |

## Evidence, decisions and reader disclosures

1. **Mixed scales.** S1014 uses rupees. S1204 uses crores. The other eight accounts rows use lakhs. Convert to whole rupees before arithmetic, then divide by 100,000 for display. ₹1 crore = ₹100 lakh. Thus 6.38 and 0.54 crore become 638 and 54 lakh. Fields ending in _inr are rupees. Financing and capital stay separate from sales and earnings. Preserve negative profits as losses. Avoid percentage growth across zero, missing years and questionable bases.
2. **Two date formats and one duplicate.** S1081 says 29/10/2019 and 2019-10-29. 29 cannot be a month. Both mean 29 October 2019. All other fields match. Count one after strict date parsing. Show both rows, including their date strings. An ID alone is insufficient to merge conflicting data.
3. **Filing order and year.** Row 10 comes before rows 11–12 despite its later date, and row 15 is years out of sequence. Neither array order nor ID defines the timeline. Respect explicit FY for accounts and returns. S1129 was filed 12 Jan 2021 for 2019–20, later in the calendar than the usual October pattern. It does not fill 2020–21. No legal lateness can be established. For rows 1, 6, 9, 11, 12 and 15 assume April–March grouping by filing date solely for navigation. Sort dates within each group. Same-day director forms do not establish a sequence, a replacement or the full current board. The incorporation filing falls partway through the first FY. Avoid assuming a full 12 months of operations or annualising the result.
4. **Loan chronology unresolved.** Repayment is recorded 204 days before registration. Amount and lender match, but there is no loan identifier. Separate facilities, a date problem or filing delays could explain it. Show both dates and flag the order. Do not change a date, infer a balance, net the amounts or claim a particular loan was cleared.
5. **Coverage.** FY 2020–21 has director filings but no accounts. Leave an explicit gap. The annual returns cover only 2016–17, 2017–18 and 2022–23. The other six years have no supplied counts. Show only the three observations. Do not carry counts forward, link changes to the allotment, imply a failure to file or add an empty FY 2025–26 from a filing date.
6. **Revision.** S1166 filed 27 Oct 2022 says 402.9 revenue and 31.5 profit. S1171 filed 15 Dec 2022 explicitly says “Revised” for the same FY. Treat it as replacing the first (+10 revenue, −1.7 profit), retain both for inspection, never sum or average them. No reason for the change is supplied.
7. **Possible scale error, unresolved.** S1239 explicitly says lakhs. Both measures fall by about 98.6% from FY 2022–23 and then rise more than 100-fold. Crores would imply 891 and 77 lakh, but neighbouring figures cannot verify that hypothesis. Keep 8.91 and 0.77, flag both adjacent changes and avoid a crash or recovery claim. Confirm the unit from original accounts and loan linkage from facility records if they become available.

## Submission checklist for the applicant

Deadline shown on the saved copy is **Sunday 27 December at 11:59 pm India time**. The year 2026 follows from the PDF creation date and weekday. The countdown is a snapshot. Use the original email link and **Send your work**. Treat submission as one time per the applicant's instruction. The PDF does not show the form or the one-time rule.

- [ ] Put the page on a free host and test the live link signed out. Push all source code to a public GitHub repository and check the public link.
- [ ] Include every AI conversation for this task, complete and unedited, including later fixes. The [updated instructions](ai-chats/attachments/prompt-05.png) specify one Markdown file per conversation in `ai-chats/`. For ChatGPT or Claude.ai also provide share links. For Codex or other editors export the actual history. Open each file and check that the full prompts and replies are readable. A rewrite, PDF or collection of screenshots cannot replace the Markdown export. [Read the Codex conversation](ai-chats/FileSure-Codex.md).
- [ ] Make a video of **10 minutes or less** with screen, face and voice. Demonstrate the page, justify one design choice, walk through the code, and show an actual AI mistake and how you caught it.
- [ ] Verify all links and files before the single submission. **No review without both chats and video.** No submission or sharing is part of this local build.

## Original SHA-256 fingerprints

- Project-Brief.pdf `C7653F276E8D2698C1E1621AB97895E4A8D7F34DB38FD88611FA710E446383F9`
- filings.json `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`
