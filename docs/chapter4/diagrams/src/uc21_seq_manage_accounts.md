# Sequence diagram: Manage User Accounts (UC21)

```mermaid
sequenceDiagram
  autonumber
  actor A as Administrator
  participant C as React Client<br/>(AdminUsers)
  participant API as moderation routes<br/>(requireAuth, requireRole admin)
  participant R as moderation repository
  participant DB@{ "type": "database" } as PostgreSQL
  participant IO as Socket.io server

  A->>C: Search by name or email
  C->>API: GET /api/admin/users?q=text
  API->>R: searchUsers
  R->>DB: SELECT "USER_T" with upheld report count
  API-->>C: 200 matching accounts
  C-->>A: List role, status and upheld reports
  A->>C: Choose an action, enter a reason and confirm
  C->>API: POST /api/admin/users/{userId}/{action}<br/>cookie and X-Requested-With: notalah
  alt unknown action, or reason missing or over 300 characters
    API-->>C: 404 or 400
    C-->>A: Show the error
  else action known and reason given
    API->>R: applyAccountAction
    R->>DB: BEGIN, SELECT "USER_T" FOR UPDATE
    alt unknown, administrator or deleted target
      API-->>C: 404, 403 or 409
      C-->>A: Show the error
    else allowed
      alt action is delete
        R->>DB: Anonymise "USER_T", hide "POST_T", delete "FOLLOW_T"
      else restrict, suspend or reinstate
        R->>DB: UPDATE "USER_T" status
      end
      R->>DB: INSERT "ACCOUNT_ACTION_T", COMMIT
      opt suspend or delete
        API->>IO: disconnectUser(userId)
      end
      API-->>C: 200 updated user
      C-->>A: Show the new status
    end
  end
```
