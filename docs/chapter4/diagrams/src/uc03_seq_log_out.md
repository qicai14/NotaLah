# Sequence diagram: Log Out (UC03)

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant C as React Client<br/>(MoreMenu, AuthContext, MessagingContext)
  participant M as Express middleware<br/>(CSRF check, requireAuth)
  participant A as auth routes
  participant IO as Socket.io server
  participant DB@{ "type": "database" } as PostgreSQL
  alt Manual log out
    U->>C: Select Log out
    C->>M: POST /api/auth/logout with X-Requested-With
    alt Request fails
      M-->>C: Error status or no response
      C-->>U: Could not log out, still signed in
    else Request succeeds
      M->>A: Forward (requireAuth not applied)
      A-->>C: 204, clear cookie notalah_token and browser cache
      C->>C: Remove draft backups, set user to none
      C->>IO: Close the socket
      C-->>U: Open the login form
    end
  else Tab left idle
    IO->>C: Disconnect 10 minutes before the token expires
    alt Input in the last 50 minutes
      C->>M: GET /api/auth/me
      M->>DB: Reload user from "USER_T"
      M-->>C: 200 with a renewed cookie
      C->>IO: Reconnect
    else Idle for 50 minutes or more
      C->>C: Leave socket closed, pause edit lock renewals
      alt Input again before the cookie expires
        U->>C: Key press or pointer input
        C->>M: GET /api/auth/me
        M-->>C: 200 with a renewed cookie
        C->>IO: Reconnect
      else Cookie expires
        U->>C: Next action that calls the API
        C->>M: API request without a valid cookie
        M-->>C: 401, or a guest answer on public reads
        C-->>U: Open login with Session expired
      end
    end
  end
  Note over C,M: By default a cookie is renewed only within 12 hours of login
```
