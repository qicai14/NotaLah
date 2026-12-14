# Diagram sources

Mermaid text. `node scripts/render-diagrams.mjs` renders each block to `../png/<same name>.png` and `../svg/` (not
committed) with orthogonal edges; `node scripts/check-diagrams.mjs` then checks the SVGs for overlapped or clipped
labels and text under 8 pt on the report page. Accepted failures are listed with reasons in `../waivers.json`.
The class diagram and ERD are too big to read on A4, so the render also writes `*_partN_*` figures from the groups
in `../parts.json`; a new class or table must be added to a group.

- `00_architecture.md`, `01_use_case.md`, `02_class.md`, `10_erd.md`: structure diagrams.
- `ucNN_act_<slug>.md` and `ucNN_seq_<slug>.md`: one activity and one sequence diagram per use case, drawn from the
  code (supervisor meeting #2, 12 Nov).

## Use cases

UC01 to UC23 were in the use case diagram. UC24 to UC32 were added on 2 Dec for built requirements that the diagram
lacked (FR17, FR20, FR22, FR24 to FR29, FR31). They have no specification table in Section 4.2.2 yet.

The unnumbered include and extend ellipses are drawn inside their base use case: Assign Module and Hashtags (UC05),
Filter by Lecturer or Date Range (UC14), Reply to Comment (UC11) and Send Message Request (UC15). FR21 (Following
tab) and FR32 ("Why this note?") are part of UC09, FR23 (guest browsing) is the Guest links to UC09 and UC14, and
FR30 (AI-assisted label) is part of UC07, UC30 and UC31.

| ID | Use case | Actors | Requirements | Activity | Sequence |
| --- | --- | --- | --- | --- | --- |
| UC01 | Register Account | Guest | FR19 (lecturer starts pending) | [act](uc01_act_register_account.md) | [seq](uc01_seq_register_account.md) |
| UC02 | Log In | Guest | NFR7 | [act](uc02_act_log_in.md) | [seq](uc02_seq_log_in.md) |
| UC03 | Log Out | Student, Lecturer, Administrator | NFR7 | [act](uc03_act_log_out.md) | [seq](uc03_seq_log_out.md) |
| UC04 | Manage Profile | Student, Lecturer | Account profile | [act](uc04_act_manage_profile.md) | [seq](uc04_seq_manage_profile.md) |
| UC05 | Create Slide Note | Student, Lecturer | FR8, FR26 | [act](uc05_act_create_note.md) | [seq](uc05_seq_create_note.md) |
| UC06 | Save Draft | Student, Lecturer | FR10 | [act](uc06_act_save_draft.md) | [seq](uc06_seq_save_draft.md) |
| UC07 | Publish Note | Student, Lecturer | FR9, FR10, FR30 | [act](uc07_act_publish_note.md) | [seq](uc07_seq_publish_note.md) |
| UC08 | Edit or Delete Own Note | Student, Lecturer | FR8 | [act](uc08_act_edit_delete_note.md) | [seq](uc08_seq_edit_delete_note.md) |
| UC09 | Browse Ranked Feed | Guest, Student, Lecturer | FR2, FR3, FR11, FR21, FR23, FR32 | [act](uc09_act_ranked_feed.md) | [seq](uc09_seq_ranked_feed.md) |
| UC10 | Like Note | Student, Lecturer | FR9 | [act](uc10_act_like_note.md) | [seq](uc10_seq_like_note.md) |
| UC11 | Comment on Note | Student, Lecturer | FR16, FR24 | [act](uc11_act_comment_note.md) | [seq](uc11_seq_comment_note.md) |
| UC12 | Report Note | Student, Lecturer | FR33 | [act](uc12_act_report_note.md) | [seq](uc12_seq_report_note.md) |
| UC13 | Bookmark Note | Student, Lecturer | FR14 | [act](uc13_act_bookmark_note.md) | [seq](uc13_seq_bookmark_note.md) |
| UC14 | Search Content | Guest, Student, Lecturer, Administrator | FR4, FR5, FR12, FR15, FR23 | [act](uc14_act_search_content.md) | [seq](uc14_seq_search_content.md) |
| UC15 | Send Post-Anchored Message | Student, Lecturer | FR6, FR7 | [act](uc15_act_send_anchored_message.md) | [seq](uc15_seq_send_anchored_message.md) |
| UC16 | Respond to Message Request | Student, Lecturer | FR6 | [act](uc16_act_respond_message_request.md) | [seq](uc16_seq_respond_message_request.md) |
| UC17 | Chat with Friend | Student, Lecturer | FR9 | [act](uc17_act_chat_with_friend.md) | [seq](uc17_seq_chat_with_friend.md) |
| UC18 | Manage Group Chat | Student, Lecturer | FR13 | [act](uc18_act_manage_group_chat.md) | [seq](uc18_seq_manage_group_chat.md) |
| UC19 | Super Like (Verify) Note | Lecturer | FR1, FR2 | [act](uc19_act_verify_note.md) | [seq](uc19_seq_verify_note.md) |
| UC20 | Review Reported Content | Administrator | FR33 | [act](uc20_act_review_reports.md) | [seq](uc20_seq_review_reports.md) |
| UC21 | Manage User Accounts | Administrator | FR33 | [act](uc21_act_manage_accounts.md) | [seq](uc21_seq_manage_accounts.md) |
| UC22 | Approve Lecturer Account | Administrator | FR19 | [act](uc22_act_approve_lecturer.md) | [seq](uc22_seq_approve_lecturer.md) |
| UC23 | Annotate Note | Student, Lecturer | FR18 | [act](uc23_act_annotate_note.md) | [seq](uc23_seq_annotate_note.md) |
| UC24 | Follow User | Student, Lecturer | FR20 | [act](uc24_act_follow_user.md) | [seq](uc24_seq_follow_user.md) |
| UC25 | Block User | Student, Lecturer | FR25 | [act](uc25_act_block_user.md) | [seq](uc25_seq_block_user.md) |
| UC26 | Share Note and Collaborate | Student, Lecturer | FR22 | [act](uc26_act_share_collaborate.md) | [seq](uc26_seq_share_collaborate.md) |
| UC27 | View Notifications | Student, Lecturer | FR24 | [act](uc27_act_view_notifications.md) | [seq](uc27_seq_view_notifications.md) |
| UC28 | Add Media to Slide | Student, Lecturer | FR26, FR27 | [act](uc28_act_add_media.md) | [seq](uc28_seq_add_media.md) |
| UC29 | Add Background Audio | Student, Lecturer | FR17 | [act](uc29_act_add_audio.md) | [seq](uc29_seq_add_audio.md) |
| UC30 | Draft Deck with AI | Student, Lecturer | FR28, FR30 | [act](uc30_act_ai_draft_deck.md) | [seq](uc30_seq_ai_draft_deck.md) |
| UC31 | Improve Text with AI | Student, Lecturer | FR29, FR30 | [act](uc31_act_ai_improve_text.md) | [seq](uc31_seq_ai_improve_text.md) |
| UC32 | Manage Academic Catalogue | Administrator | FR31 | [act](uc32_act_manage_catalogue.md) | [seq](uc32_seq_manage_catalogue.md) |
