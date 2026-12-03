# Submission packaging

Paths are relative to the FYP workspace (`FYP/`). `Pack` = `FYP_Resources/FYP_Pack`. Status as of 4 Dec 2026. Deadline: 16 Dec 2026, 11:59 pm (`docs/PLAN.md:101`).

| Deliverable | Required file name | Format | Source in workspace | Status | Rule source |
|---|---|---|---|---|---|
| Report | `MR_LIM_QI_CAI_TP072229_APU3F2605SE_SE_FYP_DOC` | .docx draft; PDF for Moodle | `FYP_Submissions/MR_LIM_QI_CAI_TP072229_APU3F2605SE_SE_FYP_DOC.docx` | not yet (docx pass 11-13 Dec) | name: `FYP_Submissions/NAMING_OF_YOUR_IR_FYP_DOC.txt:4`; PDF: `Pack/11.0 PPT SLIDES/SEM_2_SESSION_1_TO_2_FYP_DOCUMENT_PREPARATION.md:1186` |
| Source code | `MR_LIM_QI_CAI_TP072229_APU3F2605SE_SE_FYP_SOURCE_CODE` | .zip (extension from the skill only); complete source, no node_modules or .env | `FYP_Project/`, archived from the tagged commit | not yet (see code-freeze-checklist.md) | name: `NAMING_OF_YOUR_IR_FYP_DOC.txt:5`; content: `SEM_2_...PREPARATION.md:1188`; exclusions: `docs/PLAN.md:99` |
| Video | `MR_LIM_QI_CAI_TP072229_APU3F2605SE_SE_FYP_VIDEO` | .mp4 (extension from the skill only) | not recorded | owner | name: `NAMING_OF_YOUR_IR_FYP_DOC.txt:6`. Length conflict: slides say 5-7 minutes (`SEM_2_...PREPARATION.md:1190`), the `fyp-standards` skill says 3 minutes, and no resource file says 3. Confirm with the supervisor |
| Poster | not specified | not specified | not made | owner (confirm required) | listed for the CD at `Pack/1.0 DOCUMENT_STANDARDS/INSTRUCTIONS FOR STUDENTS.md:25`; `docs/PLAN.md:100` says "only if still required" |
| Turnitin report | not specified | complete softcopy | not generated | owner | `INSTRUCTIONS FOR STUDENTS.md:27` |
| Supervisor log book (6 meetings incl. 3 from IR) | not specified | log sheets, submitted with the report and uploaded to the Moodle link | `Pack/Personal/Supervisor/` | owner | `Pack/3.0_TEMPLATES_FOR_FINAL_DOCUMENTATION/New FYP Structure Guidelines - Copy (2).md:624,626` |
| Provisional FYP result sheet | not specified | 2 printed copies after the soft-bound report | form in `FYP_Resources` | owner | `INSTRUCTIONS FOR STUDENTS.md:3` |
| Library forms | not specified | LIBRARY FORMS folder on each CD | `Pack/5.0_LIBRARY_FORMS/` | owner | `INSTRUCTIONS FOR STUDENTS.md:29` |
| Soft-bound report plus 2 CDs | not specified | CD 1 "FYP Department copy", CD 2 "Library copy", same contents, labelled with full name, TP number and intake; folders FINAL DOCUMENT, FINAL SYSTEM (system, source, database), FYP IN VIDEO FORM, FYP POSTER, TURITIN REPORT, LIBRARY FORMS | assembled from the rows above | owner; due on the due date | `INSTRUCTIONS FOR STUDENTS.md:5-29`; `Pack/1.0 DOCUMENT_STANDARDS/FINAL DOCUMENT STANDARDS.md:21` |
| Hard-bound report (dark blue cover, no CD) | not specified | printed | from the final PDF | owner; due up to a week after the due date | `FINAL DOCUMENT STANDARDS.md:21` |

Notes
- The Moodle upload order (report, source, video) and the .zip and .mp4 extensions come from the `fyp-standards` skill (`FYP_Project/.claude/skills/fyp-standards/SKILL.md:32-36`), not from a resource file. The naming file lists base names only.
- The two resource sets differ: the slides list what goes to Moodle, the Instructions for Students list what goes on the CDs. The table keeps both.
