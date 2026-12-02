# Sequence diagram: Like Note (UC10)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(NoteActions)
  participant M as Express middleware<br/>(requireAuth, requireActive)
  participant E as engagement routes
  participant ER as engagement repository
  participant DB@{ "type": "database" } as PostgreSQL
  U->>C: Select the Like icon
  alt Not signed in
    C-->>U: Show the log in or register sheet
  else Signed in
    alt Note already liked
      C->>M: DELETE /api/notes/:id/like with X-Requested-With and cookie
      alt Session invalid
        M-->>C: 401
        C-->>U: Open login with Session expired
      else Session valid
        M->>E: Forward request
        E->>ER: unlikeNote
        ER->>DB: DELETE from "LIKE_T", count likes
        E-->>C: 200 liked false and count
        C-->>U: Update the icon and count
      end
    else Not yet liked
      C->>M: POST /api/notes/:id/like with X-Requested-With and cookie
      alt Session invalid or account not active
        M-->>C: 401 or 403
        C-->>U: Show the error or open login
      else Checks pass
        M->>E: Forward request
        E->>ER: getTarget
        ER->>DB: SELECT from "POST_T" with visibility rules
        alt Note not published or not visible
          E-->>C: 404 Note not found
          C-->>U: Show the error message
        else Note visible
          E->>ER: likeNote
          ER->>DB: INSERT "LIKE_T" on conflict do nothing
          opt New like by someone other than author or co-editor
            ER->>DB: INSERT "INTERACTION_T" like
          end
          ER->>DB: Count likes in "LIKE_T"
          E-->>C: 201 new or 200 existing, with count
          C-->>U: Update the icon and count
        end
      end
    end
  end
```
