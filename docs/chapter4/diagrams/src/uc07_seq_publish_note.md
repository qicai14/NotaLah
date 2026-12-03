# Sequence diagram: Publish Note (UC07)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(EditorPage, PublishDialog)
  participant MW as Express middleware<br/>(CSRF, limiter, requireAuth)
  participant NR as notes routes
  participant RP as notes repository
  participant DB@{ "type": "database" } as PostgreSQL

  U->>C: Choose Publish on a draft
  C-->>U: Public, Friends only, Keep as private draft
  U->>C: Choose an option and confirm
  alt keep as private draft
    C->>NR: Save with status draft (UC06)
  else Public or Friends only
    alt co-author holds the edit lock
      C->>MW: POST /api/notes/{id}/publish {visibility}
    else editor is free
      C->>MW: POST /api/notes or PUT /api/notes/{id}<br/>{status: published, visibility, slides, aiToken}
    end
    MW->>NR: Check header, cookie and active account
    NR->>DB: Check access to "POST_T"
    alt header or limit refused, session invalid, account not active or not allowed
      NR-->>C: 401, 403, 404 or 429
      C-->>U: Show the refusal
    else allowed
      NR->>NR: Check title, slide content, module,<br/>hashtag and visibility
      alt incomplete or invalid
        NR-->>C: 400 {errors}
        C-->>U: Show what is missing
      else complete
        NR->>RP: publishNote, replaceNote or createNote
        RP->>DB: Write "POST_T" status, visibility, publish time<br/>and slides in a transaction
        alt locked or changed meanwhile
          NR-->>C: 409 or 423
          C-->>U: Show the conflict or lock message
        else stored
          NR-->>C: 200 or 201 {note}
          C-->>U: Open the published note
        end
      end
    end
  end
```
