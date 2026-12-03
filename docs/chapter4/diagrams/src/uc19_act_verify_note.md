# Activity diagram: Super Like (Verify) Note (UC19)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Lecturer"]
    start((Start))
    a1["Open a note and review it"]
    d1{"Verify or remove<br/>the Super Like?"}
    a2["Confirm with an optional remark"]
  end
  subgraph C["Client"]
    a3["Show the verified state"]
    a4["Show the error"]
  end
  subgraph S["Server"]
    d2{"Approved lecturer, active,<br/>note visible, not own or co-edited?"}
    d3{"Super Like by this<br/>lecturer exists?"}
    a5["Store the verification<br/>and notify the author"]
    d4{"Older than the last<br/>content edit?"}
    a6["Re-confirm: move its time to now"]
    a7["Return it unchanged"]
    d5{"Approved lecturer?"}
    a8["Delete own verification and return<br/>whether others still verify"]
    a9["Refuse with 400, 401, 403, 404 or 409"]
  end
  e1(((End)))

  start --> a1 --> d1
  d1 -- verify --> a2 --> d2
  d2 -- no --> a9
  d2 -- yes --> d3
  d3 -- no --> a5 --> a3
  d3 -- yes --> d4
  d4 -- yes --> a6 --> a3
  d4 -- no --> a7 --> a3
  d1 -- remove --> d5
  d5 -- yes --> a8 --> a3
  d5 -- no --> a9
  a9 --> a4 --> e1
  a3 --> e1
```
