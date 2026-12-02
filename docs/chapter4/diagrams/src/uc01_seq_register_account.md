# Sequence diagram: Register Account (UC01)

```mermaid
sequenceDiagram
  autonumber
  actor G as Guest
  participant C as React Client<br/>(Register, AuthContext)
  participant M as Express middleware<br/>(CSRF check, rate limiters)
  participant A as auth routes
  participant MR as modules repository
  participant UR as users repository
  participant DB@{ "type": "database" } as PostgreSQL
  G->>C: Select Register
  C->>MR: GET /api/programmes (programmes routes)
  MR->>DB: SELECT programmes from "MODULE_T"
  MR-->>C: 200 programme list
  G->>C: Enter details, choose role, submit
  C->>M: POST /api/auth/register with X-Requested-With
  M->>DB: Count hits in "RATE_LIMIT_T"
  alt Header missing or limit reached
    M-->>C: 403 or 429
    C-->>G: Show the request error on the form
  else Request accepted
    M->>A: Forward request
    A->>MR: programmeExists(programme)
    MR->>DB: SELECT from "MODULE_T"
    alt Any field invalid or programme not listed
      A-->>C: 400 with field errors
      C-->>G: Highlight invalid fields, keep entries
    else Fields valid
      A->>UR: findUserByEmail(email)
      UR->>DB: SELECT from "USER_T"
      alt Email already registered
        A-->>C: 409 This email is already registered
        C-->>G: Show message with a Log in link
      else Email is new
        A->>A: Hash password with bcrypt
        alt Lecturer role chosen
          A->>UR: createUser(student role, lecturer status pending, staff ID)
        else Student role chosen
          A->>UR: createUser(student role)
        end
        UR->>DB: INSERT into "USER_T"
        Note over A,DB: A racing duplicate hits the unique constraint and also returns 409
        A-->>C: 201 user, no cookie set
        C-->>G: Open the login form with a success notice
      end
    end
  end
```
