# Sequence diagram: View Notifications (UC27)

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant C as React Client<br/>(Notifications, NotificationsContext)
  participant API as notifications routes<br/>(requireAuth)
  participant R as notifications repository
  participant DB@{ "type": "database" } as PostgreSQL
  participant IO as Socket.io server
  participant N as notifications service

  C->>API: GET /api/notifications/unread-count
  API-->>C: 200 {unreadCount}, the badge starts from it
  U->>C: Open Notifications, optionally pick a filter
  C->>API: GET /api/notifications (optional type list)
  API->>R: listNotifications
  R->>DB: SELECT "NOTIFICATION_T", hiding blocked or suspended actors
  API-->>C: 200 notifications and next cursor
  C-->>U: Show rows grouped by day
  opt new notification while connected
    N->>DB: INSERT "NOTIFICATION_T" after the triggering write
    N->>IO: Emit notification:new with the unread count
    IO-->>C: notification:new
    C-->>U: Add the row and update the badge
  end
  opt user opens an unread row or marks all read
    U->>C: Open a row or select Mark all read
    C->>API: POST /api/notifications/read<br/>cookie and X-Requested-With: notalah
    alt ids invalid or no session
      API-->>C: 400 or 401
      C->>C: Ignore the failure, the badge stays as it was
    else ids valid
    API->>R: markRead(userId, ids or all)
    R->>DB: UPDATE "NOTIFICATION_T" read time
    API->>N: pushUnreadCount
    N->>DB: COUNT unread notifications
    N->>IO: Emit notification:count
    IO-->>C: notification:count
    API-->>C: 200 {unreadCount}
    C-->>U: Update the badge and open the target page
    end
  end
```
