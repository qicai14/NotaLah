# Sequence diagram: Manage Group Chat (UC18)

```mermaid
sequenceDiagram
  autonumber
  actor U as Member or Owner
  participant C as React Client<br/>(NewGroup, GroupDetails)
  participant API as messaging routes<br/>(requireAuth)
  participant R as messaging repository
  participant DB@{ "type": "database" } as PostgreSQL
  participant IO as Socket.io server

  U->>C: Create a group or change one
  Note over C,API: Writes carry the cookie and X-Requested-With: notalah. Create, rename and add also need an active account
  alt create a group (name and at least two friends)
    C->>API: POST /api/conversations {name, memberIds}
    API->>R: createGroup
    R->>DB: BEGIN, count friends, check "BLOCK_T" among members
    alt all friends and no block
      R->>DB: INSERT "CONVERSATION_T" and "CONV_MEMBER_T", COMMIT
      API->>IO: Join members to the room, emit conversation:updated
      API-->>C: 201 with the group
    else refused
      API-->>C: 400
    end
  else rename or add a member
    C->>API: PATCH /api/conversations/{id}<br/>or POST /api/conversations/{id}/members
    API->>R: renameGroup or addMember
    R->>DB: BEGIN, lock the group row FOR UPDATE
    alt allowed (owner renames, member adds own friend)
      R->>DB: UPDATE "CONVERSATION_T" or INSERT "CONV_MEMBER_T", COMMIT
      API->>IO: Join any new member, emit conversation:updated
      API-->>C: 200 or 201 with the group
    else refused
      API-->>C: Rename 400, 403 or 404, add 400, 404 or 409
    end
  else remove a member or leave
    C->>API: DELETE /api/conversations/{id}/members/{userId}
    API->>R: removeMember
    R->>DB: BEGIN, lock the group row FOR UPDATE
    alt leaving, or owner removing a member
      R->>DB: DELETE "CONV_MEMBER_T", pass ownership or delete empty group
      R->>DB: COMMIT
      API->>IO: Leave the room, emit conversation:removed, and conversation:updated if the group still exists
      API-->>C: 200 {ownerId}
    else refused
      API-->>C: 403 or 404
    end
  end
  C-->>U: Show the group, or the error
```
