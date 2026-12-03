# Sequence diagram: Comment on Note (UC11)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(CommentPanel)
  participant E as engagement routes<br/>(with auth middleware)
  participant ER as engagement repository
  participant UR as users routes
  participant N as notifications service
  participant IO as Socket.io server
  participant DB@{ "type": "database" } as PostgreSQL
  U->>C: Open the comments of a note
  C->>E: GET /api/notes/:id/comments
  E->>ER: getTarget, listComments
  ER->>DB: Check the note, SELECT "COMMENT_T", "COMMENT_LIKE_T", "USER_T"
  alt Note not visible
    E-->>C: 404 Note not found
    C-->>U: Show the error message
  else Note visible
    E-->>C: 200 comments, lecturer comments pinned first
    alt Not signed in
      C-->>U: Offer log in
    else Signed in
      U->>C: Write text, optionally pick a slide or Reply
      opt User types @
        C->>UR: GET /api/users/:id/following
        UR-->>C: Followed users (friends are offered)
        U->>C: Pick a friend, the author or a thread member
      end
      alt Text empty or over 1,000 characters
        C-->>U: Show the length error
      else Text length accepted
        C->>E: POST /api/notes/:id/comments with X-Requested-With and cookie
        alt Header or limit refused, session invalid, account not active or note not visible
          E-->>C: 401, 403, 404 or 429
          C-->>U: Show the error message
        else Invalid body, slide, parent or mention list
          E-->>C: 400 (replies are limited to one level)
          C-->>U: Show the error message
        else Valid
          E->>ER: addComment
          ER->>DB: INSERT "COMMENT_T", and "INTERACTION_T" unless own note
          E->>N: notifyMentions
          N->>DB: Check named users, thread, friendship and visibility
          opt Some mentioned users may be notified
            N->>DB: INSERT "NOTIFICATION_T"
            N->>IO: Emit notification:new to each recipient's room
          end
          E-->>C: 201 comment
          C->>E: GET /api/notes/:id/comments
          C-->>U: Show the comment in its ordered place
        end
      end
    end
  end
```
