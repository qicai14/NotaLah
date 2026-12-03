# Sequence diagram: Block User (UC25)

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant C as React Client<br/>(BlockDialog, Profile, BlockedAccounts)
  participant API as users routes<br/>(requireAuth)
  participant R as users repository
  participant DB@{ "type": "database" } as PostgreSQL

  Note over C,API: Writes carry the cookie and X-Requested-With: notalah. Restricted accounts may also block
  alt block
    U->>C: Choose Block on a profile and confirm
    C->>API: POST /api/users/{id}/block
    alt target is self
      API-->>C: 400
      C-->>U: Show the error
    else another user
      API->>R: block(userId, targetId)
      R->>DB: BEGIN, lock both "USER_T" rows
      alt target exists and is not an administrator
        R->>DB: INSERT "BLOCK_T" ON CONFLICT DO NOTHING
        R->>DB: DELETE "FOLLOW_T" both ways and follow "NOTIFICATION_T"
        R->>DB: DELETE pending "COLLAB_REQUEST_T" between them
        R->>DB: Clear edit locks in "POST_T", COMMIT
        API-->>C: 201, or 200 if already blocked
        C-->>U: Show the blocked view
      else missing or administrator
        API-->>C: 404 or 403
        C-->>U: Show the error
      end
    end
  else unblock
    U->>C: Choose Unblock on the profile or in Edit profile
    opt Unblock chosen in Edit profile
      C->>API: GET /api/users/me/blocks
      API-->>C: 200 blocked users and next cursor
    end
    C->>API: DELETE /api/users/{id}/block
    API->>R: unblock(userId, targetId)
    R->>DB: DELETE "BLOCK_T"
    API-->>C: 200 {blockedByMe false}
    C-->>U: Remove the block from the screen
  end
```
