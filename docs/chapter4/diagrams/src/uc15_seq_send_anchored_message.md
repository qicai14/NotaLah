# Sequence diagram: Send Post-Anchored Message (UC15)

```mermaid
sequenceDiagram
  autonumber
  actor U as Sender
  participant C as React Client<br/>(NoteActions, StartChat, Chat)
  participant MW as Express middleware<br/>(requireAuth, requireActive)
  participant API as messaging routes<br/>and repository
  participant DB@{ "type": "database" } as PostgreSQL
  participant IO as Socket.io server
  participant RC as Recipient's<br/>React Client

  U->>C: Select "Message author" on a note
  alt direct chat with the author already in the inbox
    C-->>U: Open that chat with the note attached
    Note over C,API: Send goes to POST /api/conversations/{id}/messages
  else no such chat loaded
    C-->>U: Open first-message screen with the note attached
    Note over C,API: Send goes to POST /api/messages with toUserId
  end
  U->>C: Type a message and send
  C->>MW: POST {body, noteId}<br/>cookie notalah_token, X-Requested-With: notalah
  MW->>API: Header, session and active account checked
  API->>API: Validate body and ids
  API->>DB: SELECT note from "POST_T" if visible to the sender
  alt invalid input or note not visible
    API-->>C: 400
    C-->>U: Show the error and keep the text
  else existing chat (POST /api/conversations/{id}/messages)
    API->>DB: BEGIN, check membership, blocks and other account
    alt not a member, cannot send or bad reply target
      API-->>C: 404, 403 or 400
      C-->>U: Show the error and keep the text
    else allowed
      API->>DB: INSERT "MESSAGE_T" with the note, COMMIT
      API->>IO: Emit message:new, note card checked per member
      IO-->>RC: message:new
      API-->>C: 201 with the message
      C-->>U: Show the sent message in the chat
    end
  else first message (POST /api/messages)
    API->>DB: BEGIN, read recipient, friendship ("FOLLOW_T")<br/>and "CONVERSATION_T" for the pair
    alt recipient unavailable or blocked
      API-->>C: 404
      C-->>U: Show the error and keep the text
    else conversation exists or users are friends
      API->>DB: Find or create "CONVERSATION_T" and "CONV_MEMBER_T"
      API->>DB: INSERT "MESSAGE_T" while no block applies, COMMIT
      API->>IO: Emit message:new, note card checked per member
      IO-->>RC: message:new
      API-->>C: 201 with the message
      C-->>U: Show the sent message in the chat
    else not friends and no conversation
      API->>DB: INSERT "MESSAGE_REQUEST_T" (pending, with note)
      alt a request is already pending between the two
        DB-->>API: Unique index violation, ROLLBACK
        API-->>C: 409
        C-->>U: Show the error and keep the text
      else request stored
        API->>DB: COMMIT
        API->>IO: Emit request:new to the recipient
        IO-->>RC: request:new
        API->>DB: INSERT "NOTIFICATION_T" (message_request)
        API->>IO: Emit notification:new
        IO-->>RC: notification:new
        API-->>C: 202 request pending
        C-->>U: Show "Request sent"
      end
    end
  end
```
