# Activity diagram: Send Post-Anchored Message (UC15)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Sender"]
    start((Start))
    a1["Select #quot;Message author#quot; on a note"]
    a2["Type a message and send"]
  end
  subgraph C["Client"]
    d1{"Direct chat with the author<br/>already in the inbox?"}
    a3["Open that chat with the note attached"]
    a4["Open a first-message screen with the note attached"]
    a5["Show the sent message in the chat"]
    a6["Show #quot;Request sent#quot;"]
    a7["Show the error and keep the text"]
  end
  subgraph S["Server"]
    d2{"Input valid, note visible and<br/>sender may reach the recipient?"}
    d3{"Conversation exists<br/>or users are friends?"}
    a8["Insert message with note reference,<br/>blocks checked inside the insert"]
    a9["After commit, emit message:new<br/>with a note card checked per reader"]
    d4{"Request already pending<br/>between the two?"}
    a10["Store pending message request"]
    a11["Emit request:new and notify the recipient"]
    a12["Refuse with 400, 403, 404 or 409"]
  end
  e1(((End)))

  start --> a1 --> d1
  d1 -- yes --> a3 --> a2
  d1 -- no --> a4 --> a2
  a2 --> d2
  d2 -- no --> a12
  d2 -- yes --> d3
  d3 -- yes --> a8 --> a9 --> a5 --> e1
  d3 -- no --> d4
  d4 -- yes --> a12
  d4 -- no --> a10 --> a11 --> a6 --> e1
  a12 --> a7 --> e1
```
