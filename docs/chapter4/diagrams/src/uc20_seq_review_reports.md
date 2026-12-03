# Sequence diagram: Review Reported Content (UC20)

```mermaid
sequenceDiagram
  autonumber
  actor A as Administrator
  participant C as React Client<br/>(AdminReports)
  participant API as moderation routes<br/>(requireAuth, requireRole admin)
  participant R as moderation repository
  participant DB@{ "type": "database" } as PostgreSQL
  participant N as notifications service

  A->>C: Open Reports
  C->>API: GET /api/admin/reports
  API->>R: listOpenReports
  R->>DB: SELECT open "REPORT_T" grouped by "POST_T", oldest first
  API-->>C: 200 report groups
  A->>C: Review a note
  C->>API: GET /api/admin/reports/{noteId}
  API-->>C: 200 note with its open reports, or 404 once they are resolved
  alt report on the note
    A->>C: Dismiss or Hide note, with a remark
    C->>API: POST /api/admin/reports/{noteId}/resolve
    API->>R: resolveReports
  else report on an annotation
    A->>C: Dismiss or Hide annotation, with a remark
    C->>API: POST /api/admin/reports/annotations/{annId}/resolve
    API->>R: resolveAnnotationReports
  end
  Note over C,API: Both writes carry the cookie and X-Requested-With: notalah. A caller who is not an administrator is refused with 401 or 403
  alt outcome is not dismiss or hide, or remark missing or over 300 characters
    API-->>C: 400
    C-->>A: Show the error
  else remark given
    R->>DB: BEGIN, UPDATE open "REPORT_T" rows with status, resolver, remark
    alt no open reports left
      API-->>C: 404
      C-->>A: Show the error
    else reports resolved
      alt outcome is hide
        R->>DB: Hide in "POST_T" or "ANNOTATION_T", COMMIT
        API->>N: notify the author if newly hidden
        N->>DB: INSERT "NOTIFICATION_T"
      else outcome is dismiss
        R->>DB: COMMIT, content stays visible
      end
      API-->>C: 200 {outcome, resolved}
      C-->>A: Update the queue and show the result
    end
  end
```
