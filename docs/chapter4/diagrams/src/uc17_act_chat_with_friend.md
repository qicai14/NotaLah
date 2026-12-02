# Activity diagram: Chat with Friend (UC17)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["User"]
    start((Start))
    a1["Open Messages and select a chat"]
    a2["Type a message, optionally as a reply, and send"]
  end
  subgraph C["Client"]
    a3["Show conversations and recent history"]
    d1{"Unread incoming<br/>message?"}
    a4["Send the read receipt"]
    a5["Add the message to the chat"]
    a6["Show the error and keep the text"]
  end
  subgraph S["Server"]
    d2{"Member, may still send<br/>and input valid?"}
    a7["Insert the message and commit"]
    d3{"Other user<br/>connected?"}
    a8["Deliver message:new over the socket"]
    a9["Message waits and is counted unread<br/>at the next load"]
    a10["Refuse with 400, 403 or 404"]
  end
  e1(((End)))

  start --> a1 --> a3 --> d1
  d1 -- yes --> a4 --> a2
  d1 -- no --> a2
  a2 --> d2
  d2 -- no --> a10 --> a6 --> e1
  d2 -- yes --> a7 --> d3
  d3 -- yes --> a8 --> a5
  d3 -- no --> a9 --> a5
  a5 --> e1
```
