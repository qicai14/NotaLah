# Sequence diagram: Bookmark Note (UC13)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(NoteActions, SavedNotes)
  participant M as Express middleware<br/>(requireAuth, requireActive)
  participant E as engagement routes
  participant ER as engagement repository
  participant DB@{ "type": "database" } as PostgreSQL
  U->>C: Select Save on a note
  alt Not signed in
    C-->>U: Show the log in or register sheet
  else Signed in
    alt Note already saved
      C->>M: DELETE /api/notes/:id/bookmark with X-Requested-With and cookie
      alt Session invalid
        M-->>C: 401
        C-->>U: Open login with Session expired
      else Session valid
        M->>E: Forward request
        E->>ER: removeBookmark
        ER->>DB: DELETE from "BOOKMARK_T"
        E-->>C: 200 bookmarked false
        C-->>U: Update the Save icon
      end
    else Not yet saved
      C->>M: POST /api/notes/:id/bookmark with X-Requested-With and cookie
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
          E->>ER: addBookmark
          ER->>DB: INSERT "BOOKMARK_T" on conflict do nothing
          E-->>C: 200 bookmarked true
          C-->>U: Update the Save icon
        end
      end
    end
    opt User opens the Saved list after a successful change
      U->>C: Open Saved
      C->>M: GET /api/bookmarks
      M->>E: Forward after requireAuth
      E->>ER: listBookmarks
      ER->>DB: SELECT "BOOKMARK_T" joined to visible published "POST_T"
      E-->>C: 200 notes and next cursor
      C-->>U: Show saved notes, newest first
    end
  end
```
