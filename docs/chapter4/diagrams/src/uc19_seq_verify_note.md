# Sequence diagram: Super Like (Verify) Note (UC19)

```mermaid
sequenceDiagram
  autonumber
  actor L as Lecturer
  participant C as React Client<br/>(NoteActions, SuperLikeDialog)
  participant API as verification routes<br/>(requireAuth, lecturer checks)
  participant R as verification repository
  participant DB@{ "type": "database" } as PostgreSQL
  participant N as notifications service

  L->>C: Open a note and review it
  alt verify
    L->>C: Select Super Like, confirm with optional remark
    C->>API: POST /api/notes/{id}/verify<br/>cookie and X-Requested-With: notalah
    API->>DB: Check role and approval, read the visible note in "POST_T"
    alt refused (no session, not approved or restricted, hidden, own or co-edited, long remark)
      API-->>C: 400, 401, 403, 404 or 409
      C-->>L: Show the error
    else allowed
      API->>R: addVerification
      R->>DB: INSERT "VERIFICATION_T" ON CONFLICT DO NOTHING
      alt new verification
        API->>N: notify the author (super_like)
        N->>DB: INSERT "NOTIFICATION_T"
        API-->>C: 201 with verifier and time
      else already exists
        opt older than the last content edit
          R->>DB: UPDATE "VERIFICATION_T" time to now (re-confirm)
        end
        API-->>C: 200 with the stored verification
      end
      C-->>L: Show the verified state
    end
  else remove the Super Like
    L->>C: Select remove Super Like
    C->>API: DELETE /api/notes/{id}/verify
    alt approved lecturer
      API->>R: removeVerification
      R->>DB: DELETE own "VERIFICATION_T" row, read remaining state
      API-->>C: 200 {verified, verifiedBy}
      C-->>L: Show the verified state
    else not an approved lecturer
      API-->>C: 403
      C-->>L: Show the error
    end
  end
```
