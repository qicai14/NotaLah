# Sequence diagram: Browse Ranked Feed (UC09)

```mermaid
sequenceDiagram
  autonumber
  actor U as Guest / Student / Lecturer
  participant C as React Client<br/>(Feed, NoteCard, WhyThisNote)
  participant M as Express middleware<br/>(optionalAuth, requireAuth)
  participant F as feed routes and service
  participant K as ranking service
  participant E as engagement routes
  participant DB@{ "type": "database" } as PostgreSQL
  U->>C: Open the Feed
  loop First page, then while near the end and more pages exist
    C->>M: GET /api/feed with page or tab=following, plus asOf after page 1
    M->>F: Forward as user or guest
    alt Following tab (signed in only)
      F->>DB: SELECT followed authors' notes using "POST_T", "FOLLOW_T", "COLLABORATOR_T"
    else Ranked Feed tab
      alt No stored ranking for this asOf
        F->>DB: SELECT candidates from "POST_T" and viewer history from "INTERACTION_T"
        F->>K: Build interest vector, score E, R, V, M
        K-->>F: Score and parts per note
        F->>DB: Sorted by S, INSERT "FEED_SNAPSHOT_T" (guest ranking stays in memory)
      else Ranking stored
        F->>DB: Read slice of "FEED_SNAPSHOT_T" (guest from memory)
      end
      F->>DB: SELECT notes of the page from "POST_T"
    end
    F-->>C: 200 items, next page or cursor, asOf (ranked adds weights)
    alt Request fails
      C-->>U: Show the error with Try again
    else No notes
      C-->>U: Show the empty feed message
    else Notes returned
      C-->>U: Show full-height note cards
      opt Why this note selected on a ranked card
        C-->>U: Show each score times its weight, no new request
      end
      opt Signed in and card half visible for 1 second
        C->>M: POST /api/notes/:id/view with X-Requested-With and cookie
        M->>E: Forward after requireAuth
        E->>DB: Check the note is published and visible
        opt Visible, not own note, no view in 30 minutes
          E->>DB: INSERT "INTERACTION_T" view
        end
        E-->>C: 204, or 404 if not visible
      end
    end
  end
```
