# Sequence diagram: Report Note (UC12)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(NoteActions, ReportDialog)
  participant M as Express middleware<br/>(requireAuth, requireActive)
  participant E as engagement routes
  participant ER as engagement repository
  participant DB@{ "type": "database" } as PostgreSQL
  U->>C: Select Report in the More menu
  alt Not signed in
    C-->>U: Show the log in or register sheet
  else Signed in
    alt Approved lecturer
      C-->>U: Offer four common reasons plus plagiarism and copyright
    else Other users
      C-->>U: Offer four common reasons
    end
    U->>C: Choose a reason, add details, send
    alt No reason or details over 500 characters
      C-->>U: Show the form error
    else Form complete
      C->>M: POST /api/notes/:id/report with X-Requested-With and cookie
      alt Session invalid or account not active
        M-->>C: 401 or 403
        C-->>U: Show the error or open login
      else Checks pass
        M->>E: Forward request
        E->>ER: getTarget ignoring blocks
        ER->>DB: SELECT from "POST_T"
        alt Note not found or not visible
          E-->>C: 404 Note not found
          C-->>U: Show the error message
        else Invalid input or own note
          E-->>C: 400
          C-->>U: Show the error message
        else Lecturer reason from a non-approved lecturer
          E-->>C: 403
          C-->>U: Show the error message
        else Allowed
          E->>ER: addReport
          ER->>DB: INSERT into "REPORT_T"
          alt Unique index finds an open report
            E-->>C: 409 You have already reported this note
            C-->>U: Show the error message
          else Stored
            E-->>C: 201 reported
            C-->>U: Confirm the report was sent
          end
        end
      end
    end
  end
```
