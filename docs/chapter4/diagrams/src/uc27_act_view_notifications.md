# Activity diagram: View Notifications (UC27)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["User"]
    start((Start))
    a1["Open Notifications,<br/>optionally pick a filter"]
    d1{"Open an unread row<br/>or mark all read?"}
  end
  subgraph C["Client"]
    a2["Show rows grouped by day"]
    a3["Send the chosen id or all"]
    a4["Open the target page if the row has one"]
    a5["Update the unread badge"]
  end
  subgraph S["Server"]
    a6["Return one page of notifications<br/>the user may still see"]
    d2{"New notification<br/>while connected?"}
    a7["Push it with the new unread count"]
    a8["Mark as read"]
    a9["Push the new count to open tabs"]
  end
  e1(((End)))

  start --> a1 --> a6 --> a2 --> d2
  d2 -- yes --> a7 --> d1
  d2 -- no --> d1
  d1 -- yes --> a3 --> a8 --> a9 --> a5 --> a4 --> e1
  d1 -- no --> e1
```
