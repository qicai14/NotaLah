# Sequence diagram: Follow User (UC24)

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant C as React Client<br/>(Profile)
  participant API as users routes<br/>(requireAuth)
  participant R as users repository
  participant DB@{ "type": "database" } as PostgreSQL
  participant N as notifications service

  U->>C: Press the follow button on a profile
  Note over C,API: Writes carry the cookie and X-Requested-With: notalah
  alt not yet following
    C->>API: POST /api/users/{id}/follow
    alt account restricted or target is self
      API-->>C: 403 or 400
      C-->>U: Show the error
    else checks pass
      API->>R: follow(userId, targetId)
      R->>DB: BEGIN, lock target in "USER_T", check visible and no "BLOCK_T"
      alt hidden or blocked
        API-->>C: 404
        C-->>U: Show the error
      else allowed
        R->>DB: INSERT "FOLLOW_T" ON CONFLICT DO NOTHING, COMMIT
        alt new follow
          API->>N: notify the target (follow)
          N->>DB: INSERT "NOTIFICATION_T"
          API-->>C: 201 follow state
        else already followed
          API-->>C: 200 follow state
        end
        C-->>U: Show the new follow state
      end
    end
  else already following
    C->>API: DELETE /api/users/{id}/follow
    API->>R: unfollow(userId, targetId)
    R->>DB: DELETE "FOLLOW_T"
    API->>R: getFollowState
    R->>DB: SELECT counts and follow flags
    API-->>C: 200 follow state, or for a hidden target 204 if a follow was removed and 404 if none existed
    C-->>U: Show the new follow state
  end
```
