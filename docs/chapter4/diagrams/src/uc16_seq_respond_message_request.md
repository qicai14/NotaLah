# Sequence diagram: Respond to Message Request (UC16)

```mermaid
sequenceDiagram
  autonumber
  actor U as Recipient
  participant C as React Client<br/>(ConversationList)
  participant API as messaging routes<br/>(requireAuth)
  participant R as messaging repository
  participant DB@{ "type": "database" } as PostgreSQL
  participant IO as Socket.io server
  participant SC as Sender's<br/>React Client

  U->>C: Open the Requests tab
  C->>API: GET /api/message-requests
  API->>R: listRequests(userId)
  R->>DB: SELECT pending "MESSAGE_REQUEST_T" from reachable senders
  API-->>C: 200 requests with note cards
  alt recipient selects Accept
    C->>API: POST /api/message-requests/{requestId}/accept<br/>cookie and X-Requested-With: notalah
    API->>R: acceptRequest(requestId, userId)
    R->>DB: BEGIN, SELECT the pending request FOR UPDATE
    alt still pending and sender reachable
      R->>DB: Find or create "CONVERSATION_T" and "CONV_MEMBER_T"
      R->>DB: UPDATE "MESSAGE_REQUEST_T" to accepted
      R->>DB: INSERT held "MESSAGE_T" while no block applies
      R->>DB: Mark it read for the recipient, COMMIT
      API->>IO: Join both users to the room, emit request:accepted
      IO-->>SC: request:accepted
      API-->>C: 200 {conversationId}
      C-->>U: Remove the request and open the chat
    else not available or insert refused
      R->>DB: End the transaction without changes
      API-->>C: 404 Request not found
      C-->>U: Show the error
    end
  else recipient selects Decline
    C->>API: POST /api/message-requests/{requestId}/decline
    API->>R: declineRequest(requestId, userId)
    R->>DB: UPDATE "MESSAGE_REQUEST_T" to declined if pending
    alt a pending request was updated
      API-->>C: 204
      C-->>U: Remove the request
    else no pending request
      API-->>C: 404 Request not found
      C-->>U: Show the error
    end
  end
```
