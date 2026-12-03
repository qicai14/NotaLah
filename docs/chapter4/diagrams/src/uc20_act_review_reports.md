# Activity diagram: Review Reported Content (UC20)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Administrator"]
    start((Start))
    a1["Open Reports and review a note"]
    d1{"Report on the note<br/>or on an annotation?"}
    a2["Choose Dismiss or Hide<br/>and enter a remark"]
    a3["Choose Dismiss or Hide annotation<br/>and enter a remark"]
  end
  subgraph C["Client"]
    a4["List open report groups, oldest first"]
    a5["Update the queue and show the result"]
    a6["Show the error"]
  end
  subgraph S["Server"]
    d2{"Outcome valid and<br/>remark given?"}
    d4{"Reports still open?"}
    a7["Resolve all open reports of that target<br/>as dismissed or upheld"]
    d3{"Outcome is hide?"}
    a8["Hide the note or annotation<br/>and notify its author"]
    a9["Content stays visible"]
    a10["Refuse with 400 or 404"]
  end
  e1(((End)))

  start --> a4 --> a1 --> d1
  d1 -- note --> a2 --> d2
  d1 -- annotation --> a3 --> d2
  d2 -- no --> a10 --> a6 --> e1
  d2 -- yes --> d4
  d4 -- no --> a10
  d4 -- yes --> a7 --> d3
  d3 -- yes --> a8 --> a5
  d3 -- no --> a9 --> a5
  a5 --> e1
```
