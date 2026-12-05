# 0121 - Editor hashtag suggestions, music browsing, no code language picker (#210, 6 Dec 2026)

- **Context:** before UAT the owner found that hashtags had to be typed from memory, music search needed a track name,
  and the code block's language dropdown changed nothing visible (there is no syntax highlighting).
- **Decision:** `GET /api/search/hashtags` suggests up to 8 existing hashtags by prefix, most used first, counting only
  published notes the viewer can see. The music panel opens on this month's popular Jamendo tracks and offers fixed
  genre and mood chips (Jamendo `fuzzytags`), cached for an hour. The user agreed to remove the language dropdown; the
  deck schema keeps `language`, so there is no schema change and old notes load.
- **Alternatives:** reusing the hashtag search tab (it matches anywhere in the name and does not order by use); adding
  a highlighter library so the dropdown does something (new dependency during UAT).
- **Reversibility:** High; revert the PR.
- **Tests:** SRCH-TC24, SRCH-TC25, MUS-TC22, MUS-TC23, CLI-TC122 to CLI-TC124.
