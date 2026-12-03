# Sequence diagram: Edit or Delete Own Note (UC08)

```mermaid
sequenceDiagram
  autonumber
  actor U as Author or edit co-author
  participant C as React Client<br/>(EditorPage, Drafts)
  participant NR as notes routes
  participant RP as notes repository
  participant NS as notifications service
  participant DB@{ "type": "database" } as PostgreSQL

  alt edit a published note
    U->>C: Open Edit on the note
    C->>NR: GET /api/notes/{id}
    NR-->>C: 200 {note}
    U->>C: Change content, choose Update and visibility
    C->>NR: PUT /api/notes/{id} {slides, status: published,<br/>baseUpdatedAt} with cookie and header
    NR->>NR: requireAuth, requireActive, validate body
    NR->>DB: Check access, module and referenced media
    alt header, limit, session, access or fields invalid
      NR-->>C: 400, 401, 403, 404 or 429
      C-->>U: Show the error
    else valid
      NR->>RP: replaceNote(id, note, editor, baseUpdatedAt)
      RP->>DB: BEGIN, SELECT "POST_T" FOR UPDATE
      alt locked, changed elsewhere, or owner changed visibility or module
        NR-->>C: 423 or 409
        C-->>U: Show the lock or conflict message
      else free and current
        RP->>DB: UPDATE "POST_T", rewrite slides and hashtags, COMMIT
        opt a lecturer's Super Like is now older than the last content edit
          NR->>NS: notifyVoidedVerifiers(id, editor)
          NS->>DB: INSERT "NOTIFICATION_T" for those lecturers
        end
        NR-->>C: 200 {note}
        C-->>U: Open the updated note
      end
    end
  else delete a draft
    U->>C: Author chooses Delete in Drafts
    opt confirmed
      C->>NR: DELETE /api/notes/{id}
      NR->>DB: SELECT ownership from "POST_T"
      alt not signed in or not the owner
        NR-->>C: 401, 403 or 404
        C-->>U: Show the error
      else owner
        NR->>RP: softDeleteNote(id)
        RP->>DB: UPDATE "POST_T" SET pst_status = 'deleted'
        NR-->>C: 204
        C-->>U: Remove the draft from the list
      end
    end
  end
```
