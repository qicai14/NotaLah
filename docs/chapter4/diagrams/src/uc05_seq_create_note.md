# Sequence diagram: Create Slide Note (UC05)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(EditorPage)
  participant MW as Express middleware<br/>(CSRF, limiter, requireAuth)
  participant MR as modules routes
  participant NR as notes routes
  participant RP as notes repository
  participant DB@{ "type": "database" } as PostgreSQL

  U->>C: Choose Create Note
  C->>MR: GET /api/modules
  MR-->>C: Module list
  C-->>U: Editor with one blank slide
  U->>C: Enter title, pick theme, edit slides, optionally choose module
  Note over U,C: Autosave runs 2 s after any change to a draft,<br/>so module and hashtags may still be missing
  loop each hashtag typed
    U->>C: Type a hashtag
    alt invalid characters or more than 5
      C-->>U: Show why it was refused
    else accepted
      C-->>U: Add the hashtag
    end
  end
  C->>MW: Autosave POST /api/notes {title, theme, aspect,<br/>slides, moduleId, hashtags, status: draft}
  MW->>MW: Check header, write limit, cookie, role and status
  alt header missing, write limit reached, session invalid or account not active
    MW-->>C: 401, 403 or 429
    C-->>U: End the session or show Not saved
  else allowed
    MW->>NR: Forward with the user
    NR->>NR: parseNoteBody validates and sanitises
    NR->>DB: Check "MODULE_T" and any referenced "ASSET_T" rows
    alt fields, module, media or music track invalid
      NR-->>C: 400 {errors}
      C-->>U: Show Not saved and the errors
    else valid
      NR->>RP: createNote(author, note)
      RP->>DB: BEGIN, INSERT INTO "POST_T" RETURNING pst_id
      RP->>DB: INSERT "SLIDE_T", "HASHTAG_T", "POST_HASHTAG_T"
      RP->>DB: UPDATE search document, COMMIT
      NR->>RP: getVisibleNote(id)
      RP->>DB: SELECT the stored note
      NR-->>C: 201 {note}
      C-->>U: Move to /notes/{id}/edit and show Saved
    end
  end
```
