# Activity diagram: Respond to Message Request (UC16)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Recipient"]
    start((Start))
    a1["Open the Requests tab"]
    d1{"Accept the request?"}
  end
  subgraph C["Client"]
    a2["List pending requests with first message<br/>and note card"]
    a3["Remove the request and open the chat"]
    a4["Remove the request"]
    a5["Show the error"]
  end
  subgraph S["Server"]
    d2{"Still pending and sender<br/>reachable, no block?"}
    a6["Open the direct conversation,<br/>no follow is created"]
    a7["Insert the held message and<br/>mark the request accepted"]
    a8["After commit, emit request:accepted<br/>to the sender"]
    d3{"Pending request of<br/>this recipient?"}
    a9["Mark the request declined,<br/>sender not told"]
    a10["Answer 404 Request not found"]
  end
  e1(((End)))

  start --> a1 --> a2 --> d1
  d1 -- yes --> d2
  d2 -- yes --> a6 --> a7 --> a8 --> a3 --> e1
  d2 -- no --> a10
  d1 -- no --> d3
  d3 -- yes --> a9 --> a4 --> e1
  d3 -- no --> a10
  a10 --> a5 --> e1
```
