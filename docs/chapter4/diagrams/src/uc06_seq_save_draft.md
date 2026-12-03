# Sequence diagram: Save Draft (UC06)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(EditorPage, saveNote)
  participant MW as Express middleware<br/>(CSRF, limiter, requireAuth)
  participant NR as notes routes
  participant RP as notes repository
  participant DB@{ "type": "database" } as PostgreSQL

  U->>C: Edit a draft or choose Save draft
  C->>MW: POST /api/notes or PUT /api/notes/{id}<br/>{status: draft, slides, baseUpdatedAt}
  MW->>NR: Check header, cookie and active account
  NR->>DB: Check access, module and referenced media
  alt header, limit, session, access or fields invalid
    NR-->>C: 400, 401, 403, 404 or 429
    C-->>U: Show Not saved and keep the content
  else valid
    alt new note (POST)
      NR->>RP: createNote(author, draft)
      RP->>DB: INSERT "POST_T", slides and hashtags in a transaction
      NR-->>C: 201 {note}
      C-->>U: Show Saved
    else existing note (PUT)
      NR->>RP: replaceNote(id, draft, editor, baseUpdatedAt)
      RP->>DB: BEGIN, SELECT "POST_T" FOR UPDATE
      alt another editor holds the lock
        NR-->>C: 423 locked
        C-->>U: Stop autosave and keep a copy on this device
      else changed since loaded
        NR-->>C: 409 changed
        C-->>U: Stop autosave and offer Reload or Keep mine
      else free and current
        RP->>DB: UPDATE "POST_T", rewrite slides and hashtags, COMMIT
        NR-->>C: 200 {note}
        C-->>U: Show Saved
      end
    end
  end
  opt resume later after a successful save
    U->>C: Open Drafts
    C->>NR: GET /api/notes/drafts
    NR->>RP: listDrafts(author)
    RP->>DB: SELECT own "POST_T" rows with status draft
    NR-->>C: Draft list
    U->>C: Select a draft
    C->>NR: GET /api/notes/{id}
    NR-->>C: 200 {note}
    C-->>U: Reopen it in the editor
  end
```
