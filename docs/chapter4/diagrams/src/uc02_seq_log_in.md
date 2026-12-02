# Sequence diagram: Log In (UC02)

```mermaid
sequenceDiagram
  autonumber
  actor G as Guest
  participant C as React Client<br/>(Login, AuthContext)
  participant M as Express middleware<br/>(CSRF check, rate limiters)
  participant A as auth routes
  participant P as Passport<br/>local strategy
  participant DB@{ "type": "database" } as PostgreSQL
  participant IO as Socket.io server
  G->>C: Enter email and password, submit
  alt A field is empty
    C-->>G: Email and password are required
  else Both fields filled
    C->>M: POST /api/auth/login with X-Requested-With
    M->>DB: Count hits in "RATE_LIMIT_T"
    alt Header missing or limit reached
      M-->>C: 403 or 429
      C-->>G: Show the error message
    else Request accepted
      M->>A: Forward request
      A->>P: Authenticate email and password
      P->>DB: SELECT from "USER_T" by email
      P->>P: bcrypt compare (dummy hash if unknown)
      alt Unknown, deleted or wrong password
        A-->>C: 401 Invalid email or password
        C-->>G: Show the error message
      else Account suspended
        A-->>C: 403 This account is suspended
        C-->>G: Show the error message
      else Credentials accepted
        A-->>C: 200 user, Set-Cookie notalah_token (HTTP-only JWT)
        C->>IO: Open WebSocket with the cookie
        IO->>DB: Reload user from "USER_T"
        alt A saved page exists
          C-->>G: Return to the saved page
        else User is an administrator
          C-->>G: Open the lecturer approval console
        else Other users
          C-->>G: Open the ranked feed
        end
      end
    end
  end
```
