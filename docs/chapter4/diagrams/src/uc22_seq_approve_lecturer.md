# Sequence diagram: Approve Lecturer Account (UC22)

```mermaid
sequenceDiagram
  autonumber
  actor A as Administrator
  participant C as React Client<br/>(AdminLecturers)
  participant API as moderation routes<br/>(requireAuth, requireRole admin)
  participant R as users repository
  participant DB@{ "type": "database" } as PostgreSQL
  participant N as notifications service

  A->>C: Open Lecturer applications
  C->>API: GET /api/admin/lecturer-applications
  API->>R: listPendingLecturers
  R->>DB: SELECT pending applicants from "USER_T"
  API-->>C: 200 applications
  C-->>A: Show name, email, staff ID and programme
  alt approve
    A->>C: Select Approve
    C->>API: POST /api/admin/lecturer-applications/{userId}/approve
  else reject
    A->>C: Enter a reason and confirm Reject
    C->>API: POST /api/admin/lecturer-applications/{userId}/reject
  end
  Note over C,API: Both writes carry the cookie and X-Requested-With: notalah
  alt reason missing on reject or too long
    API-->>C: 400
    C-->>A: Show the error
  else reason valid
    API->>R: decideLecturer
    R->>DB: BEGIN, UPDATE "USER_T" only while pending and active
    alt no pending application
      API-->>C: 404
      C-->>A: Show the error
    else updated
      alt decision is approve
        Note over R,DB: Role lecturer, lecturer status approved
      else decision is reject
        Note over R,DB: Role student, lecturer status rejected
      end
      R->>DB: INSERT "ACCOUNT_ACTION_T", COMMIT
      API->>N: notify the applicant
      N->>DB: INSERT "NOTIFICATION_T"
      API-->>C: 200 updated user
      C-->>A: Remove the application and show the result
    end
  end
```
