# Sequence diagram: Chat with Friend (UC17)

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant C as React Client<br/>(Messages, Chat)
  participant API as messaging routes<br/>(requireAuth, requireActive to send)
  participant R as messaging repository
  participant DB@{ "type": "database" } as PostgreSQL
  participant IO as Socket.io server
  participant RC as Friend's<br/>React Client

  U->>C: Open Messages and select a chat
  Note over C,IO: One socket per session, handshake uses the notalah_token cookie
  C->>API: GET /api/conversations and /api/conversations/{id}/messages
  API->>R: listConversations, listMessages
  R->>DB: SELECT "CONVERSATION_T", "CONV_MEMBER_T", "MESSAGE_T"
  API-->>C: 200 conversations and recent messages
  opt unread incoming message
    C->>API: POST /api/conversations/{id}/read
    API->>DB: UPDATE "CONV_MEMBER_T" last read message
    API->>IO: Emit conversation:read
    IO-->>RC: conversation:read
  end
  U->>C: Type a message, optionally as a reply, and send
  C-)IO: typing (while writing, relayed, never stored)
  C->>API: POST /api/conversations/{id}/messages<br/>cookie and X-Requested-With: notalah
  API->>API: Validate body, ids and any attached note
  alt invalid input
    API-->>C: 400
    C-->>U: Show the error and keep the text
  else input valid
    API->>R: sendToConversation(id, userId, input)
    R->>DB: BEGIN, check membership, blocks and other account
    alt not a member, cannot send or bad reply target
      API-->>C: 404, 403 or 400
      C-->>U: Show the error and keep the text
    else allowed
      R->>DB: INSERT "MESSAGE_T", COMMIT
      API->>IO: Emit message:new to the conversation
      IO-->>RC: message:new (if connected)
      Note over RC,DB: An offline friend loads it later with an unread count
      API-->>C: 201 with the message
      C-->>U: Add the message to the chat
    end
  end
```
