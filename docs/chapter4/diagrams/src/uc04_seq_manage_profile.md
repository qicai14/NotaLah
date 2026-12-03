# Sequence diagram: Manage Profile (UC04)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(Profile, EditProfile)
  participant M as Express middleware<br/>(optionalAuth, requireAuth, requireActive)
  participant R as users routes
  participant UR as users repository
  participant NRP as notes repository
  participant MR as modules routes
  participant DB@{ "type": "database" } as PostgreSQL
  U->>C: Open a profile page
  C->>M: GET /api/users/:id
  M->>R: Forward with viewer id
  R->>UR: findProfile(id, viewer)
  UR->>DB: SELECT from "USER_T", "FOLLOW_T", "BLOCK_T"
  alt Profile not visible to viewer
    R-->>C: 404 User not found
    C-->>U: This profile is not available
  else Profile visible
    R->>NRP: listNotesByAuthor, countLikesReceived
    NRP->>DB: SELECT visible notes and like count from "POST_T", "LIKE_T"
    R-->>C: 200 profile with first notes
    alt Viewer has blocked this profile (UC25)
      C-->>U: Show only the name and Unblock
    else Another user's profile
      C-->>U: Show public details and visible notes
    else Own profile
      C-->>U: Show profile with Edit profile
      U->>C: Select Edit profile
      C->>R: GET /api/users/:id
      R-->>C: Current values
      C->>MR: GET /api/programmes
      MR-->>C: Programme list
      U->>C: Change fields and save
      C->>M: PUT /api/users/me with X-Requested-With and cookie
      alt Session invalid or account not active
        M-->>C: 401 or 403
        C-->>U: Show the error and keep the form
      else Checks pass
        M->>R: Forward request
        R->>DB: Check a sent programme in "MODULE_T" or "USER_T"
        alt Invalid field or unknown programme
          R-->>C: 400 with field errors
          C-->>U: Show the error and keep the form
        else Valid
          R->>UR: updateProfile
          UR->>DB: UPDATE "USER_T"
          R-->>C: 200 user
          C-->>U: Show the updated profile
        end
      end
    end
  end
```
