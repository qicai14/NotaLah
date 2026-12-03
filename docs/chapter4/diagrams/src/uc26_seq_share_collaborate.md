# Sequence diagram: Share Note and Collaborate (UC26)

```mermaid
sequenceDiagram
  autonumber
  actor O as Owner
  actor P as Other user
  participant C as React Client<br/>(ShareDialog, SharedNote, EditorPage)
  participant CR as collaboration routes
  participant NR as notes routes
  participant DB@{ "type": "database" } as PostgreSQL

  Note over C,CR: Writes carry the cookie and header, and need an active signed-in user
  alt owner invites a person
    O->>C: Search a name and pick a role
    C->>CR: PUT /api/notes/{id}/collaborators/{userId} {role}
    CR->>DB: Upsert "COLLABORATOR_T" (404 if user cannot be added)
  else owner shares a link
    O->>C: Create a view or edit link
    C->>CR: POST /api/notes/{id}/links {role}
    CR->>DB: Revoke old link of the role, INSERT token hash in "SHARE_LINK_T"
    CR-->>C: 201 {url}
    P->>C: Open the link
    C->>CR: GET /api/share/{token}
    alt link invalid, revoked or blocked
      CR-->>C: 404
      C-->>P: Show that the link does not work
    else view link
      CR-->>C: 200 {role, note}
      C-->>P: Show the note read only
    else edit link and guest
      CR-->>C: 401
      C-->>P: Ask the user to log in
    else edit link and signed in
      P->>C: Choose Join as editor
      C->>CR: POST /api/share/{token}
      CR->>DB: Upsert "COLLABORATOR_T" with role edit
    end
  else other user requests access
    P->>C: Request to collaborate
    C->>CR: POST /api/notes/{id}/requests
    CR->>DB: INSERT "COLLAB_REQUEST_T" and owner notification
    O->>C: Approve or decline
    C->>CR: POST /api/notes/{id}/requests/{requestId} {decision, role}
    CR->>DB: Mark decided, add collaborator if approved,<br/>notify the requester
  end
  opt user now has the edit role
    P->>C: Open the note in the editor
    C->>CR: POST /api/notes/{id}/lock
    alt another editor holds the lock
      CR-->>C: 423 {lockedBy}
      C-->>P: Stay read only and retry
    else lock taken
      CR->>DB: UPDATE "POST_T" lock holder and expiry
      P->>C: Change the slides
      C->>NR: PUT /api/notes/{id} {slides, baseUpdatedAt}
      NR->>DB: Replace if current, credit the co-author
      NR-->>C: 200, 409 if changed, or 423 if locked
      C-->>P: Show Saved or the conflict
    end
  end
```
